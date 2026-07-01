import { generateText } from '../lib/gemini';
import { ScoredSource } from './critic';

export interface ReportSection {
  heading: string;
  content: string;
}

export interface GeneratedReport {
  title: string;
  abstract: string;
  sections: ReportSection[];
  keyTakeaways: string[];
}

/**
 * Writer agent.
 *
 * Generates the report piece by piece (abstract → sections → takeaways) as
 * markdown text. Generating each part independently keeps prompts focused and
 * avoids brittle whole-document JSON parsing.
 */
export async function runWriterAgent(
  query: string,
  plan: { title: string; outline: string[]; subtopics: string[] },
  sources: ScoredSource[]
): Promise<GeneratedReport> {
  const sourceSummary = sources
    .slice(0, 12)
    .map((s, i) => `[${i + 1}] "${s.title}" — ${s.snippet} (${s.url})`)
    .join('\n');

  const baseContext = `Topic: "${query}"\n\nAvailable Sources:\n${sourceSummary || 'General knowledge'}`;

  // ── Abstract ────────────────────────────────────────────────────────────
  const abstractPrompt = `You are an expert research writer. Write a clear, informative 150-200 word abstract for a research report on: "${query}".

${baseContext}

Write ONLY the abstract paragraph in plain prose. Be specific, data-driven, and academic in tone. Do not include a heading or markdown formatting.`;

  let abstract = '';
  try {
    abstract = (await generateText(abstractPrompt)).trim();
  } catch {
    abstract = `This report examines ${query}, synthesizing findings from multiple sources to explore current trends, key challenges, and future implications.`;
  }

  // ── Sections ────────────────────────────────────────────────────────────
  const sections: ReportSection[] = [];
  for (const heading of plan.outline) {
    const sectionPrompt = `You are an expert research writer. Write the "${heading}" section for a research report on: "${query}".

${baseContext}

Guidelines:
- 250-400 words of substantive, informative analysis.
- Use markdown formatting: **bold** for key terms, and bullet lists ("- ") where it improves clarity.
- Reference specific facts, statistics, or findings. Use inline citations like [1], [2] that map to the numbered sources above.
- Academic but readable tone.
- Do NOT repeat the section heading. Write ONLY the section body.`;

    let content = '';
    try {
      content = (await generateText(sectionPrompt)).trim();
    } catch {
      content = `This section examines ${heading.toLowerCase()} in the context of ${query}. Analysis of the available sources reveals key patterns and trends relevant to this area.`;
    }
    sections.push({ heading, content });
  }

  // ── Key takeaways ───────────────────────────────────────────────────────
  let keyTakeaways: string[] = [];
  const takeawaysPrompt = `Based on a research report about "${query}", list 4-5 concise key takeaways.

${baseContext}

Respond with ONE takeaway per line, each starting with "- ". No preamble, no numbering, no extra text.`;
  try {
    const text = await generateText(takeawaysPrompt);
    keyTakeaways = text
      .split('\n')
      .map((l) => l.replace(/^[-*•\d.\s]+/, '').trim())
      .filter((l) => l.length > 10)
      .slice(0, 5);
  } catch {
    keyTakeaways = [];
  }

  return {
    title: plan.title,
    abstract,
    sections,
    keyTakeaways,
  };
}
