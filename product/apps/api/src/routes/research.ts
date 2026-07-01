import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../lib/prisma';
import { orchestrateResearch } from '../agents/orchestrator';
import { jobStreams } from '../lib/jobStreams';
import { z } from 'zod';

const startSchema = z.object({
  query: z.string().min(3).max(500),
  citationFormat: z.enum(['APA', 'IEEE']).default('APA'),
});

export async function researchRoutes(fastify: FastifyInstance) {
  // POST /api/research/start
  fastify.post('/start', { preHandler: [fastify.authenticate] }, async (req: FastifyRequest, reply: FastifyReply) => {
    const { userId } = req.user as { userId: string };
    const body = startSchema.safeParse(req.body);
    if (!body.success) {
      return reply.status(400).send({ error: 'Invalid input', details: body.error.flatten() });
    }

    // Check credits
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.credits < 1) {
      return reply.status(402).send({ error: 'Insufficient credits' });
    }

    // Create job
    const job = await prisma.researchJob.create({
      data: { userId, query: body.data.query, status: 'pending' },
    });

    // Deduct 1 credit
    await prisma.user.update({ where: { id: userId }, data: { credits: { decrement: 1 } } });

    // Start research in background (non-blocking) with a small delay
    // to allow the frontend enough time to route to the page and connect via SSE.
    setTimeout(() => {
      orchestrateResearch(job.id, body.data.query, body.data.citationFormat).catch(async (err) => {
        console.error('Research failed:', err);
        await prisma.researchJob.update({
          where: { id: job.id },
          data: { status: 'failed', error: err.message },
        });
      });
    }, 1500);

    return reply.send({ jobId: job.id, status: 'pending' });
  });

  // GET /api/research/:id — job status
  fastify.get<{ Params: { id: string } }>('/:id', { preHandler: [fastify.authenticate] }, async (req, reply) => {
    const { userId } = req.user as { userId: string };
    const job = await prisma.researchJob.findFirst({
      where: { id: req.params.id, userId },
      include: { report: { include: { citations: { include: { source: true } } } }, sources: true },
    });
    if (!job) return reply.status(404).send({ error: 'Job not found' });
    return reply.send({ job });
  });

  // GET /api/research — list all user jobs
  fastify.get('/', { preHandler: [fastify.authenticate] }, async (req: FastifyRequest, reply: FastifyReply) => {
    const { userId } = req.user as { userId: string };
    const jobs = await prisma.researchJob.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { report: { select: { title: true } } },
    });
    return reply.send({ jobs });
  });

  // DELETE /api/research/:id — delete a job and its report/sources/citations
  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    { preHandler: [fastify.authenticate] },
    async (req, reply) => {
      const { userId } = req.user as { userId: string };
      const job = await prisma.researchJob.findFirst({ where: { id: req.params.id, userId } });
      if (!job) return reply.status(404).send({ error: 'Job not found' });

      // Cascade deletes (configured in schema) clean up report/sources/citations.
      await prisma.researchJob.delete({ where: { id: job.id } });
      return reply.send({ success: true });
    }
  );

  // GET /api/research/:id/stream — SSE live progress
  fastify.get<{ Params: { id: string }; Querystring: { token?: string } }>('/:id/stream', async (req, reply) => {
    // Manual JWT verification since EventSource can't send headers easily
    let token = req.query.token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) return reply.status(401).send({ error: 'Unauthorized' });

    let userId: string;
    try {
      const decoded = fastify.jwt.verify<{ userId: string }>(token);
      userId = decoded.userId;
    } catch (err) {
      return reply.status(401).send({ error: 'Invalid token' });
    }

    const job = await prisma.researchJob.findFirst({ where: { id: req.params.id, userId } });
    if (!job) return reply.status(404).send({ error: 'Job not found' });

    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache');
    reply.raw.setHeader('Connection', 'keep-alive');
    reply.raw.setHeader('Access-Control-Allow-Origin', '*'); // explicitly allow for SSE
    reply.raw.flushHeaders();

    const jobId = req.params.id;

    // Register client
    if (!jobStreams.has(jobId)) jobStreams.set(jobId, []);
    jobStreams.get(jobId)!.push(reply.raw);

    // Send initial ping
    reply.raw.write(`data: ${JSON.stringify({ type: 'connected', jobId })}\n\n`);

    req.raw.on('close', () => {
      const clients = jobStreams.get(jobId) || [];
      jobStreams.set(jobId, clients.filter((c) => c !== reply.raw));
    });

    // Keep open - do NOT call reply.send()
  });
}
