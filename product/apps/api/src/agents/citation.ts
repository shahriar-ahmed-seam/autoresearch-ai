import { ScoredSource } from './critic';

export interface CitationEntry {
  sourceIndex: number; // 1-based
  apa: string;
  ieee: string;
}

function publisherFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Web';
  }
}

// Strip a leading "[Paper] " tag and a trailing " (YEAR)" the researcher adds.
function cleanTitle(raw: string): { title: string; year: number } {
  let title = raw.replace(/^\[Paper\]\s*/i, '').trim();
  const yearMatch = title.match(/\((\d{4})\)\s*$/);
  let year = new Date().getFullYear();
  if (yearMatch) {
    year = parseInt(yearMatch[1], 10);
    title = title.replace(/\s*\(\d{4}\)\s*$/, '').trim();
  }
  // Drop a trailing period to avoid doubling in templates.
  title = title.replace(/\.\s*$/, '');
  return { title, year };
}

/**
 * Citation agent.
 *
 * Citations follow strict, well-defined formats, so we generate them
 * deterministically. This is more reliable than asking an LLM (no parse
 * failures, no hallucinated authors) and makes zero API calls — keeping the
 * pipeline fast and within rate limits.
 */
export async function runCitationAgent(
  sources: ScoredSource[],
  format: 'APA' | 'IEEE' = 'APA'
): Promise<CitationEntry[]> {
  return sources.slice(0, 15).map((s, i) => {
    const publisher = publisherFromUrl(s.url);
    const { title, year } = cleanTitle(s.title);

    // APA 7th (web source): Publisher. (Year). Title. URL
    const apa = `${publisher}. (${year}). ${title}. ${s.url}`;

    // IEEE: [n] "Title," Publisher, Year. [Online]. Available: URL
    const ieee = `[${i + 1}] "${title}," ${publisher}, ${year}. [Online]. Available: ${s.url}`;

    return { sourceIndex: i + 1, apa, ieee };
  });
}
