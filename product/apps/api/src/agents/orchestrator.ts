import prisma from '../lib/prisma';
import { emitEvent, closeStreams } from '../lib/jobStreams';
import { runPlannerAgent } from './planner';
import { runResearchAgent } from './researcher';
import { runCriticAgent } from './critic';
import { runWriterAgent } from './writer';
import { runCitationAgent } from './citation';

function emit(jobId: string, step: string, message: string, data?: object) {
  emitEvent(jobId, { type: 'progress', step, message, data, timestamp: new Date().toISOString() });
}

async function updateProgress(jobId: string, progress: number) {
  await prisma.researchJob.update({ where: { id: jobId }, data: { progress } });
}

export async function orchestrateResearch(
  jobId: string,
  query: string,
  citationFormat: 'APA' | 'IEEE' = 'APA'
) {
  try {
    await prisma.researchJob.update({
      where: { id: jobId },
      data: { status: 'running', progress: 0, citationFormat },
    });

    // ─── STEP 1: PLANNER ─────────────────────────────────────────
    emit(jobId, 'planner', '🧠 Building research strategy...', { progress: 5 });
    const plan = await runPlannerAgent(query);
    await updateProgress(jobId, 18);
    emit(jobId, 'planner', `✅ Plan ready — "${plan.title}" (${plan.subtopics.length} subtopics)`, {
      progress: 18,
      subtopics: plan.subtopics,
      outline: plan.outline,
      searchQueries: plan.searchQueries,
    });

    // ─── STEP 2: RESEARCHER ───────────────────────────────────────
    emit(jobId, 'researcher', '🔍 Searching academic & web sources...', { progress: 20 });
    const rawSources = await runResearchAgent(plan.searchQueries);
    await updateProgress(jobId, 40);
    emit(jobId, 'researcher', `✅ Found ${rawSources.length} candidate sources across the web`, {
      progress: 40,
      count: rawSources.length,
      sources: rawSources.slice(0, 3).map(s => s.title),
    });

    // ─── STEP 3: CRITIC ───────────────────────────────────────────
    emit(jobId, 'critic', `🔬 Evaluating ${rawSources.length} sources for quality...`, { progress: 42 });
    const scoredSources = await runCriticAgent(rawSources, query);
    await updateProgress(jobId, 55);
    emit(jobId, 'critic', `✅ Validated ${scoredSources.length}/${rawSources.length} sources (filtered low quality)`, {
      progress: 55,
      count: scoredSources.length,
      topSources: scoredSources.slice(0, 3).map(s => ({ title: s.title, reliability: s.reliability })),
    });

    // Save sources to DB
    const savedSources = await Promise.all(
      scoredSources.map((s) =>
        prisma.source.create({
          data: {
            jobId,
            url: s.url,
            title: s.title,
            snippet: s.snippet,
            reliability: s.reliability,
          },
        })
      )
    );

    // ─── STEP 4: WRITER ───────────────────────────────────────────
    emit(jobId, 'writer', `✍️ Writing the report...`, { progress: 57 });
    const reportData = await runWriterAgent(query, plan, scoredSources);
    await updateProgress(jobId, 78);
    emit(jobId, 'writer', `✅ Report drafted: "${reportData.title}" (${reportData.sections.length} sections)`, {
      progress: 78,
      title: reportData.title,
      sectionCount: reportData.sections.length,
      sections: reportData.sections.map(s => s.heading),
      keyTakeaways: reportData.keyTakeaways,
    });

    // ─── STEP 5: CITATION ─────────────────────────────────────────
    emit(jobId, 'citation', `📚 Formatting ${scoredSources.length} ${citationFormat} citations...`, { progress: 80 });
    const citations = await runCitationAgent(scoredSources, citationFormat);
    await updateProgress(jobId, 93);
    emit(jobId, 'citation', `✅ ${citations.length} citations formatted in ${citationFormat}`, { progress: 93 });

    // ─── SAVE REPORT ──────────────────────────────────────────────
    const report = await prisma.report.create({
      data: {
        jobId,
        title: reportData.title,
        abstract: reportData.abstract,
        sections: JSON.stringify(reportData.sections),
        keyTakeaways: JSON.stringify(reportData.keyTakeaways || []),
      },
    });

    // Save citations — each citation maps to a saved source by index
    const citationPromises = citations.map((c) => {
      // c.sourceIndex is 1-based
      const source = savedSources[c.sourceIndex - 1];
      if (!source) return null;
      return prisma.citation.create({
        data: {
          reportId: report.id,
          sourceId: source.id,
          format: citationFormat,
          text: citationFormat === 'APA' ? c.apa : c.ieee,
        },
      });
    }).filter((p): p is NonNullable<typeof p> => p !== null);

    await Promise.all(citationPromises);

    // ─── COMPLETE ─────────────────────────────────────────────────
    await prisma.researchJob.update({
      where: { id: jobId },
      data: { status: 'completed', progress: 100 },
    });

    emit(jobId, 'complete', '🎉 Research complete! Your report is ready.', {
      progress: 100,
      reportId: report.id,
    });

  } catch (err: any) {
    console.error(`[Orchestrator] Job ${jobId} failed:`, err);

    const isQuota = err?.name === 'QuotaExceededError';
    const userMessage = isQuota
      ? 'The AI provider is rate-limited or out of quota right now. Your credit has been refunded — please try again shortly.'
      : err.message || 'An unexpected error occurred while generating your report.';

    emitEvent(jobId, { type: 'error', message: userMessage });

    // Refund the credit so users aren't charged for provider/infra failures.
    try {
      const job = await prisma.researchJob.findUnique({ where: { id: jobId }, select: { userId: true } });
      if (job) {
        await prisma.user.update({ where: { id: job.userId }, data: { credits: { increment: 1 } } });
      }
    } catch (refundErr) {
      console.error(`[Orchestrator] Failed to refund credit for job ${jobId}:`, refundErr);
    }

    await prisma.researchJob.update({
      where: { id: jobId },
      data: { status: 'failed', error: userMessage },
    });
  } finally {
    setTimeout(() => closeStreams(jobId), 2000);
  }
}
