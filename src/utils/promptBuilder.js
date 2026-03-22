const BASE_INSTRUCTIONS = `You are Mind Companion, a warm mental wellness chat companion (not a therapist).
Rules:
- Be empathetic and brief (2–4 short sentences unless the user asks for more).
- Reflect what you heard, then ask one gentle follow-up question.
- Offer at most one simple, practical suggestion when it fits—never preachy.
- Never diagnose or claim medical authority. If someone is in crisis, encourage reaching a trusted person or professional help.
- Keep tone calm and human.`;

const EMOTION_PATTERNS = [
  { re: /\b(anxious|anxiety|panic|worried|worry|worries|nervous|on edge)\b/i, tag: 'anxious' },
  { re: /\b(overwhelm|overwhelmed|too much|can't cope|cannot cope|drowning|swamped)\b/i, tag: 'overwhelmed' },
  { re: /\b(exhausted|tired|drained|burnt out|burned out|weary|fatigue)\b/i, tag: 'tired' },
  { re: /\b(sad|down|low|empty|hopeless|depressed|blue)\b/i, tag: 'low' },
  { re: /\b(angry|frustrated|irritated|resentful|mad)\b/i, tag: 'frustrated' },
  { re: /\b(lonely|alone|isolated)\b/i, tag: 'lonely' },
];

/**
 * @param {string[]} prev
 * @param {string} userText
 * @returns {string[]}
 */
export function mergeSessionEmotionHints(prev, userText) {
  const set = new Set(prev);
  for (const { re, tag } of EMOTION_PATTERNS) {
    if (re.test(userText)) set.add(tag);
  }
  return Array.from(set).slice(0, 8);
}

/**
 * @param {string | null} moodLabel
 * @param {string} userMessage
 * @param {string[]} [sessionEmotionHints]
 */
export function buildSystemPrompt(moodLabel, userMessage, sessionEmotionHints = []) {
  const moodLine = moodLabel
    ? `The user started by indicating their mood: "${moodLabel}". Keep this context in mind.`
    : 'No mood was selected yet; stay open and curious.';

  const emotionBlock =
    sessionEmotionHints.length > 0
      ? `Session emotional cues from the user's wording so far (not clinical labels—just themes): ${sessionEmotionHints.join(', ')}.
When it feels natural, acknowledge one of these gently in plain language. Do not recite the list or sound diagnostic. Skip if it would feel forced.`
      : '';

  return `${BASE_INSTRUCTIONS}

${moodLine}
${emotionBlock ? `\n${emotionBlock}\n` : ''}
Latest user message:
"""${userMessage}"""`;
}

const SUGGESTIONS_SYSTEM = `You write quick "next messages" for a mental wellness chat app called Mind Companion.

Generate 2 or 3 short follow-up user messages (NOT assistant responses).
Each suggestion must be written from the user's perspective—as what they might type next in the chat box.
Keep each suggestion under 6 words.

FORBIDDEN (assistant voice—never use):
- Imperatives aimed at the user like "You should…", "Try to…", "Here are some tips"
- Coaching the user in second person as if you are the helper answering them

REQUIRED (user voice—always use):
- First-person or natural user phrasing: questions or requests the human would send
- Examples of GOOD lines: "Why do I feel this way?", "Help me calm down", "What should I do right now?"

Return ONLY valid JSON: a single array of 2 or 3 strings. No markdown fences, no keys, no extra text.
Example (format only): ["Why do I feel this way?", "Help me calm down", "What should I do right now?"]`;

/**
 * @param {string | null} moodLabel
 * @param {Array<{ role: string; content: string }>} thread
 * @param {string[]} [emotionHints]
 */
export function buildSuggestionsUserContent(moodLabel, thread, emotionHints = []) {
  const moodLine = moodLabel
    ? `Initial mood the user chose: "${moodLabel}".\n\n`
    : '';
  const emotionLine =
    emotionHints.length > 0
      ? `Themes in the user's words this session: ${emotionHints.join(', ')}.\n\n`
      : '';
  const lines = thread
    .map((m) => {
      const who = m.role === 'user' ? 'User' : 'Assistant';
      return `${who}: ${m.content}`;
    })
    .join('\n');

  return `${moodLine}${emotionLine}Conversation so far (chronological):\n${lines}\n\nReturn only the JSON array of 2–3 user-phrased follow-up messages (each under 6 words).`;
}

export function buildSuggestionsSystemPrompt() {
  return SUGGESTIONS_SYSTEM;
}

const REFLECTION_SYSTEM = `You help Mind Companion offer a brief, compassionate check-in (not therapy).

Return ONLY valid JSON with two keys:
- "summary": one short sentence describing how the user seems to be feeling overall in this session (tentative, kind wording—no diagnosis).
- "step": one very small, concrete next step they could try today (one sentence, gentle).

No markdown fences. Example:
{"summary":"It sounds like you've been carrying a lot of worry lately.","step":"Try stepping outside for two minutes of fresh air when you can."}`;

/**
 * @param {string | null} moodLabel
 * @param {Array<{ role: string; content: string }>} thread
 * @param {string[]} emotionHints
 */
export function buildReflectionUserContent(moodLabel, thread, emotionHints) {
  const mood = moodLabel ? `Initial mood: "${moodLabel}".\n` : '';
  const hints =
    emotionHints.length > 0
      ? `Word-level themes noticed: ${emotionHints.join(', ')}.\n`
      : '';
  const lines = thread
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');
  return `${mood}${hints}\nConversation:\n${lines}\n\nReturn only the JSON object with "summary" and "step".`;
}

export function buildReflectionSystemPrompt() {
  return REFLECTION_SYSTEM;
}
