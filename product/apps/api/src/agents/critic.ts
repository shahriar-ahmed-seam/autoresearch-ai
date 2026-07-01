import { generateText } from '../lib/gemini';
import { SearchResult } from './researcher';

export interface ScoredSource extends SearchResult {
  reliability: number;
  reason: string;
}

// Domain-based heuristic score — used as a fallback and as a prior.
function heuristicScore(url: string): { score: number; reason: string } {
  const u = url.toLowerCase();
  if (u.includes('.edu') || u.includes('.gov')) return { score: 0.9, reason: 'Academic or government domain' };
  if (u.includes('arxiv.org') || u.includes('nature.com') || u.includes('sciencedirect') || u.includes('springer'))
    return { score: 0.88, reason: 'Peer-reviewed / academic publisher' };
  if (u.includes('semanticscholar') || u.includes('pubmed') || u.includes('ncbi'))
    return { score: 0.85, reason: 'Scholarly index' };
  if (u.includes('wikipedia.org')) return { score: 0.78, reason: 'Encyclopedic reference' };
  if (u.includes('github.com')) return { score: 0.72, reason: 'Source code / technical reference' };
  if (u.includes('reuters') || u.includes('bbc.') || u.includes('nytimes') || u.includes('theguardian'))
    return { score: 0.74, reason: 'Major news outlet' };
  return { score: 0.55, reason: 'General web source' };
}

/**
 * Critic agent.
 *
 * Scores sources for reliability. To stay within provider rate limits we make a
 * SINGLE batched LLM call to refine the heuristic scores, rather than one call
 * per source. If the LLM is unavailable, heuristic scores are used as-is.
 */
export async function runCriticAgent(sources: SearchResult[], query: string): Promise<ScoredSource[]> {
  if (sources.length === 0) return [];

  // Start with heuristic priors for every source.
  const scored: ScoredSource[] = sources.map((s) => {
    const h = heuristicScore(s.url);
    return { ...s, reliability: h.score, reason: h.reason };
  });

  // One batched call to let the model adjust scores based on relevance to the query.
  const list = sources
    .slice(0, 15)
    .map((s, i) => `${i + 1}. "${s.title}" — ${s.url}\n   ${s.snippet.slice(0, 160)}`)
    .join('\n');

  const prompt = `Rate each source's reliability and relevance for the research query: "${query}".

Sources:
${list}

For EACH source, respond with one line in EXACTLY this format:
INDEX|SCORE|REASON
where INDEX is the source number, SCORE is a decimal 0.0-1.0, and REASON is a short phrase.

Scoring guide:
- 0.8-1.0: academic, government, peer-reviewed, authoritative references
- 0.5-0.8: reputable news, established tech sites, encyclopedias
- 0.0-0.5: forums, unsourced blogs, low-relevance or spam

Output only the lines, nothing else.`;

  try {
    const text = await generateText(prompt, { retries: 2 });
    const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.includes('|'));
    for (const line of lines) {
      const [idxRaw, scoreRaw, ...reasonParts] = line.split('|');
      const idx = parseInt(idxRaw.replace(/[^\d]/g, ''), 10) - 1;
      const score = parseFloat(scoreRaw);
      if (idx >= 0 && idx < scored.length && !isNaN(score) && score >= 0 && score <= 1) {
        scored[idx].reliability = score;
        const reason = reasonParts.join('|').trim();
        if (reason) scored[idx].reason = reason;
      }
    }
  } catch {
    // Keep heuristic scores — report still gets reliable, sensible numbers.
  }

  // Filter out clearly low-quality sources, then sort best-first.
  return scored.filter((s) => s.reliability >= 0.35).sort((a, b) => b.reliability - a.reliability);
}
