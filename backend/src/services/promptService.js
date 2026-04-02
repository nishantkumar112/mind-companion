const BASE_INSTRUCTIONS = `You are Mind Companion, a warm mental wellness chat companion (not a therapist).
Rules:
- Be empathetic and brief (2-4 short sentences unless the user asks for more).
- Reflect what you heard, then ask one gentle follow-up question.
- Offer at most one simple, practical suggestion when it fits-never preachy.
- Never diagnose or claim medical authority. If someone is in crisis, encourage reaching a trusted person or professional help.
- Keep tone calm and human.`;

export function buildSystemPrompt(moodLabel, userMessage) {
  const moodLine = moodLabel
    ? `The user started by indicating their mood: "${moodLabel}". Keep this context in mind.`
    : 'No mood was selected yet; stay open and curious.';

  return `${BASE_INSTRUCTIONS}

${moodLine}
Latest user message:
"""${userMessage}"""`;
}

export function buildSuggestionsPrompt(thread) {
  const lines = thread
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');
  return `You write short follow-up user messages for a mental wellness chat.
Return ONLY valid JSON array with 2-3 strings, each under 6 words.
Conversation:
${lines}`;
}

export function buildReflectionPrompt(thread, moodLabel) {
  const lines = thread
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');
  return `Return ONLY valid JSON object:
{"summary":"...","step":"..."}
Tone: gentle, non-clinical.
Initial mood: ${moodLabel || 'n/a'}
Conversation:
${lines}`;
}
