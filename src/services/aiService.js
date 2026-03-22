import {
  buildSuggestionsSystemPrompt,
  buildSuggestionsUserContent,
  buildReflectionSystemPrompt,
  buildReflectionUserContent,
} from '../utils/promptBuilder.js';

const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1';
const DEFAULT_MODEL = 'meta-llama/llama-3.1-8b-instruct';

const FALLBACK_REPLY =
  "I'm having a little trouble reaching the service right now. I'm still glad you're here—what's one thing on your mind you'd like to share?";

export const DEFAULT_SUGGESTION_CHIPS = [
  'I feel anxious',
  "I can't focus",
  'I feel overwhelmed',
];

export const REFLECTION_MSG_THRESHOLD = 5;

function openRouterReferer() {
  const fromEnv = import.meta.env.VITE_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost:5173';
}

/**
 * @param {string} raw
 * @returns {string[] | null}
 */
function parseSuggestionsResponse(raw) {
  let text = raw.trim();
  const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)```$/i);
  if (fenced) text = fenced[1].trim();

  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) return null;
    const out = parsed
      .filter((item) => typeof item === 'string')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    return out.length >= 2 ? out : null;
  } catch {
    return null;
  }
}

/**
 * @param {string} raw
 * @returns {{ summary: string; step: string } | null}
 */
function parseReflectionResponse(raw) {
  let text = raw.trim();
  const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)```$/i);
  if (fenced) text = fenced[1].trim();
  try {
    const o = JSON.parse(text);
    const summary = typeof o.summary === 'string' ? o.summary.trim() : '';
    const step = typeof o.step === 'string' ? o.step.trim() : '';
    if (!summary || !step) return null;
    return { summary, step };
  } catch {
    return null;
  }
}

/**
 * @param {Array<{ role: string; content: string }>} messages
 * @param {{ max_tokens?: number; temperature?: number }} options
 * @returns {Promise<string | null>} assistant text or null on failure
 */
async function completeChat(messages, options = {}) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const baseUrl = (
    import.meta.env.VITE_OPENAI_BASE_URL || DEFAULT_BASE_URL
  ).replace(/\/$/, '');
  const model = import.meta.env.VITE_OPENAI_MODEL || DEFAULT_MODEL;
  const max_tokens = options.max_tokens ?? 350;
  const temperature = options.temperature ?? 0.7;

  if (!apiKey?.trim()) {
    return null;
  }

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': openRouterReferer(),
        'X-Title': 'Mind Companion',
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens,
        messages,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return null;
    }

    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) {
      return null;
    }
    return text;
  } catch {
    return null;
  }
}

/**
 * @param {Array<{ role: 'user' | 'assistant'; content: string }>} historyForApi
 * @param {string} systemPrompt
 * @returns {Promise<string>}
 */
export async function sendChatMessage(historyForApi, systemPrompt) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...historyForApi,
  ];
  const text = await completeChat(messages, {
    max_tokens: 350,
    temperature: 0.7,
  });
  if (!text) {
    return FALLBACK_REPLY;
  }
  return text;
}

/**
 * @param {string | null} moodLabel
 * @param {Array<{ role: 'user' | 'assistant'; content: string }>} threadWithAssistant
 * @param {string[]} emotionHints
 * @returns {Promise<string[] | null>}
 */
export async function fetchFollowUpSuggestions(
  moodLabel,
  threadWithAssistant,
  emotionHints = []
) {
  const systemPrompt = buildSuggestionsSystemPrompt();
  const userContent = buildSuggestionsUserContent(
    moodLabel,
    threadWithAssistant,
    emotionHints
  );

  const text = await completeChat(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    { max_tokens: 120, temperature: 0.35 }
  );

  if (!text) return null;
  return parseSuggestionsResponse(text);
}

/**
 * @param {string | null} moodLabel
 * @param {Array<{ role: 'user' | 'assistant'; content: string }>} threadWithAssistant
 * @param {string[]} emotionHints
 * @returns {Promise<{ summary: string; step: string } | null>}
 */
export async function fetchSessionReflection(
  moodLabel,
  threadWithAssistant,
  emotionHints
) {
  const text = await completeChat(
    [
      { role: 'system', content: buildReflectionSystemPrompt() },
      {
        role: 'user',
        content: buildReflectionUserContent(
          moodLabel,
          threadWithAssistant,
          emotionHints
        ),
      },
    ],
    { max_tokens: 220, temperature: 0.45 }
  );

  if (!text) return null;
  return parseReflectionResponse(text);
}
