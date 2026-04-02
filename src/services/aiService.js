const DEFAULT_API_BASE_URL = 'http://localhost:8080/api/v1';

export const DEFAULT_SUGGESTION_CHIPS = [
  'I feel anxious',
  "I can't focus",
  'I feel overwhelmed',
];

export const REFLECTION_MSG_THRESHOLD = 5;

/**
 * Utility to remove null/undefined values from payload
 */
function removeNullish(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([_, v]) => v != null));
}

/**
 * @param {{ sessionId?: string | null; moodLabel?: string | null; message: string }} payload
 * @returns {Promise<{ sessionId: string; reply: string; suggestions: string[] | null; reflection: {summary:string; step:string} | null }>}
 */
export async function sendChatMessage(payload) {
  const baseUrl = (
    import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
  ).replace(/\/$/, '');

  // ✅ Clean payload before sending
  const cleanPayload = removeNullish({
    sessionId: payload.sessionId,
    moodLabel: payload.moodLabel,
    message: payload.message,
  });

  const res = await fetch(`${baseUrl}/chat/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cleanPayload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error || 'Failed to send message');
  }

  return {
    sessionId: data.sessionId,
    reply: data.reply,
    suggestions: Array.isArray(data.suggestions) ? data.suggestions : null,
    reflection: data.reflection || null,
  };
}
