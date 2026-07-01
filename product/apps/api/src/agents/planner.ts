import { generateText, QuotaExceededError } from '../lib/gemini';

export interface ResearchPlan {
  title: string;
  subtopics: string[];
  searchQueries: string[];
  outline: string[];
}

export async function runPlannerAgent(query: string): Promise<ResearchPlan> {
  const prompt = `You are a research planning expert. A user wants to research: "${query}"

Generate a research plan. Respond with EXACTLY this format, one item per line:

TITLE: [A concise research report title]
SUBTOPIC: [first subtopic]
SUBTOPIC: [second subtopic]
SUBTOPIC: [third subtopic]
SUBTOPIC: [fourth subtopic]
SEARCH: [specific search query 1]
SEARCH: [specific search query 2]
SEARCH: [specific search query 3]
SEARCH: [specific search query 4]
SEARCH: [specific search query 5]
SECTION: Introduction
SECTION: Background and Context
SECTION: [relevant third section]
SECTION: [relevant fourth section]
SECTION: Key Findings and Analysis
SECTION: Conclusion and Future Directions`;

  const fallback: ResearchPlan = {
    title: `Research Report: ${query}`,
    subtopics: [`${query} overview`, `${query} challenges`, `${query} applications`, `${query} future`],
    searchQueries: [query, `${query} 2024 2025`, `${query} research`, `${query} analysis`, `${query} trends`],
    outline: ['Introduction', 'Background and Context', 'Key Concepts', 'Analysis and Findings', 'Conclusion'],
  };

  try {
    const text = await generateText(prompt);
    const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);

    let title = fallback.title;
    const subtopics: string[] = [];
    const searchQueries: string[] = [];
    const outline: string[] = [];

    for (const line of lines) {
      if (line.startsWith('TITLE:')) title = line.replace('TITLE:', '').trim();
      else if (line.startsWith('SUBTOPIC:')) subtopics.push(line.replace('SUBTOPIC:', '').trim());
      else if (line.startsWith('SEARCH:')) searchQueries.push(line.replace('SEARCH:', '').trim());
      else if (line.startsWith('SECTION:')) outline.push(line.replace('SECTION:', '').trim());
    }

    return {
      title: title || fallback.title,
      subtopics: subtopics.length >= 2 ? subtopics : fallback.subtopics,
      searchQueries: searchQueries.length >= 3 ? searchQueries : fallback.searchQueries,
      outline: outline.length >= 3 ? outline : fallback.outline,
    };
  } catch (err) {
    // If the provider is out of quota, fail fast so the orchestrator can refund
    // the credit instead of producing a generic, low-value templated report.
    if (err instanceof QuotaExceededError) throw err;
    return fallback;
  }
}
