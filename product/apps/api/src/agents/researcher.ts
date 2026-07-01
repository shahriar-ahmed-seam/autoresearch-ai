import * as https from 'https';

export interface SearchResult {
  url: string;
  title: string;
  snippet: string;
}

// Generic HTTPS JSON fetcher
function fetchJSON(url: string): Promise<any> {
  return new Promise((resolve) => {
    const req = https.request(url, {
      headers: {
        'User-Agent': 'AutoResearchAI/1.0 (educational research tool)',
        'Accept': 'application/json',
      },
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch { resolve(null); }
      });
    });
    req.on('error', () => resolve(null));
    req.setTimeout(10000, () => { req.destroy(); resolve(null); });
    req.end();
  });
}

// ─── Wikipedia OpenSearch (autocomplete style, simpler API) ───────────────
async function wikiOpenSearch(query: string): Promise<SearchResult[]> {
  try {
    const encoded = encodeURIComponent(query);
    const data = await fetchJSON(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encoded}&limit=5&format=json&redirects=resolve`);
    // Returns: [query, [titles], [descriptions], [urls]]
    if (!Array.isArray(data) || data.length < 4) return [];
    const titles: string[] = data[1] || [];
    const descs: string[] = data[2] || [];
    const urls: string[] = data[3] || [];
    return titles.slice(0, 5).map((title: string, i: number) => ({
      title,
      url: urls[i] || `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
      snippet: descs[i] || `Wikipedia article about ${title}`,
    })).filter(r => r.snippet.length > 10);
  } catch { return []; }
}

// ─── Wikipedia Summary API (reliable, single topic) ───────────────────────
async function wikiSummaryForTopics(queries: string[]): Promise<SearchResult[]> {
  const results: SearchResult[] = [];
  for (const q of queries.slice(0, 4)) {
    try {
      const slug = encodeURIComponent(q.replace(/ /g, '_'));
      const data = await fetchJSON(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`);
      if (data?.extract && data.extract.length > 50) {
        results.push({
          url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${slug}`,
          title: data.title || q,
          snippet: data.extract.slice(0, 500),
        });
      }
    } catch { /* skip */ }
    await new Promise(r => setTimeout(r, 200));
  }
  return results;
}

// ─── DuckDuckGo Instant Answer API ────────────────────────────────────────
async function duckDuckGoInstant(query: string): Promise<SearchResult[]> {
  try {
    const encoded = encodeURIComponent(query);
    const data = await fetchJSON(`https://api.duckduckgo.com/?q=${encoded}&format=json&no_html=1&skip_disambig=1&no_redirect=1`);
    if (!data) return [];

    const results: SearchResult[] = [];

    if (data.AbstractText?.length > 50 && data.AbstractURL) {
      results.push({
        url: data.AbstractURL,
        title: data.Heading || data.AbstractSource || query,
        snippet: data.AbstractText.slice(0, 500),
      });
    }

    if (Array.isArray(data.RelatedTopics)) {
      for (const topic of data.RelatedTopics) {
        if (topic.FirstURL && topic.Text?.length > 30) {
          results.push({
            url: topic.FirstURL,
            title: topic.Text.split(' - ')[0]?.slice(0, 80) || 'Related',
            snippet: topic.Text.slice(0, 300),
          });
          if (results.length >= 6) break;
        }
        // Handle subgroups
        if (Array.isArray(topic.Topics)) {
          for (const sub of topic.Topics) {
            if (sub.FirstURL && sub.Text?.length > 30) {
              results.push({
                url: sub.FirstURL,
                title: sub.Text.split(' - ')[0]?.slice(0, 80) || 'Related',
                snippet: sub.Text.slice(0, 300),
              });
              if (results.length >= 6) break;
            }
          }
        }
      }
    }

    return results;
  } catch { return []; }
}

// ─── Semantic Scholar ─────────────────────────────────────────────────────
async function semanticScholar(query: string): Promise<SearchResult[]> {
  try {
    const encoded = encodeURIComponent(query);
    const data = await fetchJSON(`https://api.semanticscholar.org/graph/v1/paper/search?query=${encoded}&limit=4&fields=title,abstract,url,year`);
    if (!data?.data?.length) return [];
    return data.data
      .filter((p: any) => p.title && p.abstract && p.abstract.length > 50)
      .slice(0, 4)
      .map((p: any) => ({
        url: p.url || `https://www.semanticscholar.org`,
        title: `[Paper] ${p.title}${p.year ? ' (' + p.year + ')' : ''}`,
        snippet: p.abstract.slice(0, 400),
      }));
  } catch { return []; }
}

// ─── Main researcher ──────────────────────────────────────────────────────
export async function runResearchAgent(queries: string[]): Promise<SearchResult[]> {
  const results: SearchResult[] = [];
  const seen = new Set<string>();
  const mainQuery = queries[0] || '';

  console.log(`[Researcher] Starting search for: "${mainQuery}" with ${queries.length} queries`);

  // Run all strategies in parallel for the main query
  const [ddg, wikiOpen, wikiSum, scholar] = await Promise.allSettled([
    duckDuckGoInstant(mainQuery),
    wikiOpenSearch(mainQuery),
    wikiSummaryForTopics(queries.slice(0, 3)),
    semanticScholar(mainQuery),
  ]);

  const allResults = [
    ...(ddg.status === 'fulfilled' ? ddg.value : []),
    ...(wikiOpen.status === 'fulfilled' ? wikiOpen.value : []),
    ...(wikiSum.status === 'fulfilled' ? wikiSum.value : []),
    ...(scholar.status === 'fulfilled' ? scholar.value : []),
  ];

  console.log(`[Researcher] Raw results breakdown — DDG: ${ddg.status === 'fulfilled' ? ddg.value.length : 0}, WikiOpen: ${wikiOpen.status === 'fulfilled' ? wikiOpen.value.length : 0}, WikiSum: ${wikiSum.status === 'fulfilled' ? wikiSum.value.length : 0}, Scholar: ${scholar.status === 'fulfilled' ? scholar.value.length : 0}`);

  for (const r of allResults) {
    if (r.url && !seen.has(r.url) && r.snippet?.length > 20) {
      seen.add(r.url);
      results.push(r);
    }
  }

  // Additional Wikipedia OpenSearch for sub-queries
  for (const q of queries.slice(1, 4)) {
    try {
      const sub = await wikiOpenSearch(q);
      await new Promise(res => setTimeout(res, 200));
      for (const r of sub) {
        if (!seen.has(r.url) && r.snippet?.length > 20) {
          seen.add(r.url);
          results.push(r);
        }
      }
    } catch { /* skip */ }
  }

  console.log(`[Researcher] Total unique sources found: ${results.length}`);
  return results;
}
