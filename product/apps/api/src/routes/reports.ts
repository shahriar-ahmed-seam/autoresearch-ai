import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../lib/prisma';

// Manual JWT helper — reads token from Authorization header OR ?token= query param
// (needed for links opened directly in a browser tab, e.g. exports).
async function resolveUser(
  fastify: FastifyInstance,
  req: FastifyRequest<{ Querystring: { token?: string } }>,
  reply: FastifyReply
): Promise<string | null> {
  let token = req.query.token;
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    reply.status(401).send({ error: 'Unauthorized' });
    return null;
  }
  try {
    const decoded = fastify.jwt.verify<{ userId: string }>(token);
    return decoded.userId;
  } catch {
    reply.status(401).send({ error: 'Invalid token' });
    return null;
  }
}

interface Section {
  heading: string;
  content: string;
}

function parseSections(raw: string): Section[] {
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function parseTakeaways(raw: string | null): string[] {
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Minimal markdown → HTML for the print/PDF export (bold, bullets, paragraphs).
function mdToHtml(md: string): string {
  const lines = md.split('\n');
  let html = '';
  let inList = false;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      continue;
    }
    const inline = escapeHtml(line).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    if (/^[-*]\s+/.test(line)) {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += `<li>${inline.replace(/^[-*]\s+/, '')}</li>`;
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      html += `<p>${inline}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
}

export async function reportRoutes(fastify: FastifyInstance) {
  // GET /api/reports/:id — full report JSON
  fastify.get<{ Params: { id: string }; Querystring: { token?: string } }>('/:id', async (req, reply) => {
    const userId = await resolveUser(fastify, req, reply);
    if (!userId) return;

    const report = await prisma.report.findFirst({
      where: { id: req.params.id, job: { userId } },
      include: {
        citations: { include: { source: true } },
        job: { select: { query: true, createdAt: true, citationFormat: true } },
      },
    });
    if (!report) return reply.status(404).send({ error: 'Report not found' });

    return reply.send({
      report: {
        ...report,
        sections: parseSections(report.sections),
        keyTakeaways: parseTakeaways(report.keyTakeaways),
      },
    });
  });

  // GET /api/reports/:id/export?format=md|html — download
  fastify.get<{ Params: { id: string }; Querystring: { token?: string; format?: string } }>(
    '/:id/export',
    async (req, reply) => {
      const userId = await resolveUser(fastify, req, reply);
      if (!userId) return;

      const report = await prisma.report.findFirst({
        where: { id: req.params.id, job: { userId } },
        include: {
          citations: { include: { source: true } },
          job: { select: { query: true, createdAt: true } },
        },
      });
      if (!report) return reply.status(404).send({ error: 'Report not found' });

      const sections = parseSections(report.sections);
      const takeaways = parseTakeaways(report.keyTakeaways);
      const fileBase = `research-${report.id.slice(0, 8)}`;
      const format = (req.query.format || 'md').toLowerCase();

      // ── HTML export (print-to-PDF friendly) ──────────────────────────────
      if (format === 'html' || format === 'pdf') {
        const sectionsHtml = sections
          .map(
            (s, i) =>
              `<section><h2><span class="num">${String(i + 1).padStart(2, '0')}</span> ${escapeHtml(
                s.heading
              )}</h2>${mdToHtml(s.content)}</section>`
          )
          .join('\n');

        const takeawaysHtml = takeaways.length
          ? `<section class="takeaways"><h2>Key Takeaways</h2><ul>${takeaways
              .map((t) => `<li>${escapeHtml(t)}</li>`)
              .join('')}</ul></section>`
          : '';

        const citationsHtml = report.citations.length
          ? `<section><h2>References</h2><ol>${report.citations
              .map(
                (c: any) =>
                  `<li>${escapeHtml(c.text)}${
                    c.source?.url
                      ? ` <a href="${escapeHtml(c.source.url)}">${escapeHtml(c.source.url)}</a>`
                      : ''
                  }</li>`
              )
              .join('')}</ol></section>`
          : '';

        const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" />
<title>${escapeHtml(report.title)}</title>
<style>
  @media print { .actions { display: none !important; } }
  * { box-sizing: border-box; }
  body { font-family: Georgia, 'Times New Roman', serif; max-width: 780px; margin: 0 auto; padding: 56px 32px; color: #1a1f2e; line-height: 1.7; }
  .actions { position: sticky; top: 0; background: #fff; padding: 12px 0; margin-bottom: 24px; border-bottom: 1px solid #e5e7eb; text-align: right; }
  .actions button { font-family: -apple-system, system-ui, sans-serif; background: #4d6ef5; color: #fff; border: 0; padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
  h1 { font-size: 30px; line-height: 1.25; margin: 0 0 8px; }
  .meta { font-family: -apple-system, system-ui, sans-serif; color: #6b7280; font-size: 13px; margin-bottom: 32px; }
  h2 { font-size: 20px; margin: 36px 0 12px; padding-bottom: 6px; border-bottom: 2px solid #eef0f5; }
  h2 .num { color: #9aa6c4; font-family: 'Fira Code', monospace; font-size: 15px; }
  .abstract { background: #f6f8ff; border-left: 3px solid #4d6ef5; padding: 16px 20px; border-radius: 6px; font-style: italic; }
  .takeaways { background: #f9fafb; border: 1px solid #eef0f5; border-radius: 10px; padding: 8px 24px; }
  a { color: #4d6ef5; word-break: break-all; }
  ol li, ul li { margin-bottom: 8px; }
  footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-family: -apple-system, system-ui, sans-serif; color: #9ca3af; font-size: 12px; }
</style></head>
<body>
  <div class="actions"><button onclick="window.print()">Save as PDF / Print</button></div>
  <h1>${escapeHtml(report.title)}</h1>
  <div class="meta">Research query: ${escapeHtml(report.job.query)} &middot; Generated ${new Date(
          report.createdAt
        ).toLocaleDateString()} &middot; AutoResearch AI</div>
  <h2>Abstract</h2>
  <p class="abstract">${escapeHtml(report.abstract)}</p>
  ${takeawaysHtml}
  ${sectionsHtml}
  ${citationsHtml}
  <footer>Generated by AutoResearch AI — multi-agent research reports.</footer>
</body></html>`;

        reply.header('Content-Type', 'text/html; charset=utf-8');
        // Inline so it opens in the browser tab; user clicks "Save as PDF".
        return reply.send(html);
      }

      // ── Markdown export (default) ────────────────────────────────────────
      let md = `# ${report.title}\n\n`;
      md += `**Research Query:** ${report.job.query}  \n`;
      md += `**Generated:** ${new Date(report.createdAt).toLocaleDateString()}\n\n`;
      md += `---\n\n## Abstract\n\n${report.abstract}\n\n`;

      if (takeaways.length) {
        md += `## Key Takeaways\n\n`;
        takeaways.forEach((t) => (md += `- ${t}\n`));
        md += `\n`;
      }

      for (const s of sections) {
        md += `## ${s.heading}\n\n${s.content}\n\n`;
      }

      if (report.citations.length > 0) {
        md += `## References\n\n`;
        report.citations.forEach((c: any, i: number) => {
          md += `${i + 1}. ${c.text}`;
          if (c.source?.url) md += `  \n   <${c.source.url}>`;
          md += '\n';
        });
      }

      reply.header('Content-Type', 'text/markdown; charset=utf-8');
      reply.header('Content-Disposition', `attachment; filename="${fileBase}.md"`);
      return reply.send(md);
    }
  );
}
