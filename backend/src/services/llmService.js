import { config } from '../config.js';

async function complete(messages, { max_tokens = 350, temperature = 0.7 } = {}) {
  const base = config.openRouterBaseUrl.replace(/\/$/, '');
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.openRouterApiKey}`,
      'X-Title': 'Mind Companion Backend',
    },
    body: JSON.stringify({
      model: config.openRouterModel,
      messages,
      max_tokens,
      temperature,
    }),
  });

  if (!res.ok) {
    throw new Error(`LLM provider failed with status ${res.status}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

export async function withRetry(fn, retries = 2) {
  let lastError;
  for (let i = 0; i <= retries; i += 1) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 300 * (i + 1)));
      }
    }
  }
  throw lastError;
}

export async function generateReply(systemPrompt, history) {
  const messages = [{ role: 'system', content: systemPrompt }, ...history];
  const out = await withRetry(() => complete(messages), 2);
  return (
    out ||
    "I'm having a little trouble reaching the service right now. I'm still glad you're here-what's one thing on your mind you'd like to share?"
  );
}

export async function generateSuggestions(thread) {
  const out = await withRetry(
    () =>
      complete(
        [
          {
            role: 'system',
            content:
              'Return only valid JSON array of 2-3 short user follow-up messages.',
          },
          { role: 'user', content: thread },
        ],
        { max_tokens: 120, temperature: 0.35 }
      ),
    1
  ).catch(() => null);
  if (!out) return null;
  try {
    const parsed = JSON.parse(out.replace(/^```(?:json)?\s*|\s*```$/g, ''));
    if (!Array.isArray(parsed)) return null;
    const list = parsed
      .filter((x) => typeof x === 'string')
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 3);
    return list.length >= 2 ? list : null;
  } catch {
    return null;
  }
}

export async function generateReflection(thread) {
  const out = await withRetry(
    () =>
      complete(
        [
          {
            role: 'system',
            content:
              'Return only valid JSON object with keys summary and step.',
          },
          { role: 'user', content: thread },
        ],
        { max_tokens: 220, temperature: 0.45 }
      ),
    1
  ).catch(() => null);
  if (!out) return null;
  try {
    const parsed = JSON.parse(out.replace(/^```(?:json)?\s*|\s*```$/g, ''));
    const summary = typeof parsed?.summary === 'string' ? parsed.summary : '';
    const step = typeof parsed?.step === 'string' ? parsed.step : '';
    if (!summary.trim() || !step.trim()) return null;
    return { summary: summary.trim(), step: step.trim() };
  } catch {
    return null;
  }
}
