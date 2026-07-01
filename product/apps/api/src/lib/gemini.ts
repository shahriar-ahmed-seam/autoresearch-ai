import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Model is configurable so operators can point at whatever they've provisioned.
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite';

export const geminiModel = genAI.getGenerativeModel({
  model: MODEL_NAME,
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 8192,
  },
});

export class QuotaExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuotaExceededError';
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isRateLimit(err: any): boolean {
  const msg = String(err?.message || err || '');
  return msg.includes('429') || msg.includes('Too Many Requests') || msg.toLowerCase().includes('quota');
}

// Pull Google's suggested retry delay out of the error message if present.
function parseRetryDelayMs(err: any): number | null {
  const msg = String(err?.message || '');
  const m = msg.match(/retry in (\d+(?:\.\d+)?)s/i) || msg.match(/retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (m) return Math.ceil(parseFloat(m[1]) * 1000);
  return null;
}

/**
 * Generate text with bounded exponential backoff on transient/rate-limit errors.
 * Throws QuotaExceededError after exhausting retries so callers can fall back
 * gracefully instead of producing a broken report.
 */
export async function generateText(prompt: string, opts?: { retries?: number }): Promise<string> {
  const maxRetries = opts?.retries ?? 3;
  let lastErr: any;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await geminiModel.generateContent(prompt);
      return result.response.text();
    } catch (err: any) {
      lastErr = err;
      if (isRateLimit(err) && attempt < maxRetries) {
        const suggested = parseRetryDelayMs(err);
        const backoff = suggested ?? Math.min(1500 * Math.pow(2, attempt), 12000);
        // Cap the wait so a single report can't hang indefinitely.
        await sleep(Math.min(backoff, 12000));
        continue;
      }
      break;
    }
  }

  if (isRateLimit(lastErr)) {
    throw new QuotaExceededError(
      'AI provider quota exceeded. Check your GEMINI_API_KEY plan and rate limits.'
    );
  }
  throw new Error(`AI generation failed: ${lastErr?.message || 'unknown error'}`);
}

export async function generateJSON<T>(prompt: string, fallback: T): Promise<T> {
  try {
    const text = await generateText(prompt + '\n\nRespond ONLY with valid JSON. No markdown, no code blocks, just JSON.');
    const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(clean) as T;
  } catch (err) {
    console.error('JSON parse error, using fallback:', err);
    return fallback;
  }
}
