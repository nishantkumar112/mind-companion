import {Router} from 'express';
import {z} from 'zod';
import {pool} from '../db.js';
import {
  generateReflection,
  generateReply,
  generateSuggestions,
} from '../services/llmService.js';
import {
  buildReflectionPrompt,
  buildSuggestionsPrompt,
  buildSystemPrompt,
} from '../services/promptService.js';

const router = Router();

const sendSchema = z.object({
  sessionId: z.string().uuid().optional(),
  moodLabel: z.string().max(60).optional(),
  message: z.string().min(1).max(2000),
});

router.post('/message', async (req, res, next) => {
  try {
    const parsed = sendSchema.parse(req.body);

    let sessionId = parsed.sessionId;
    if (!sessionId) {
      const created = await pool.query(
        'INSERT INTO chat_sessions (mood_label) VALUES ($1) RETURNING id',
        [parsed.moodLabel || null],
      );
      sessionId = created.rows[0].id;
    }

    const sessionResult = await pool.query(
      'SELECT id, mood_label FROM chat_sessions WHERE id = $1',
      [sessionId],
    );
    if (sessionResult.rowCount === 0) {
      return res.status(404).json({error: 'Session not found'});
    }
    const sessionMood = sessionResult.rows[0].mood_label;

    await pool.query(
      'INSERT INTO messages (session_id, role, content) VALUES ($1, $2, $3)',
      [sessionId, 'user', parsed.message.trim()],
    );

    const historyResult = await pool.query(
      'SELECT role, content FROM messages WHERE session_id = $1 ORDER BY created_at ASC',
      [sessionId],
    );
    const history = historyResult.rows;

    const systemPrompt = buildSystemPrompt(sessionMood, parsed.message.trim());
    const reply = await generateReply(systemPrompt, history);

    await pool.query(
      'INSERT INTO messages (session_id, role, content) VALUES ($1, $2, $3)',
      [sessionId, 'assistant', reply],
    );

    const updatedHistory = [...history, {role: 'assistant', content: reply}];

    const [suggestions, maybeReflection] = await Promise.all([
      generateSuggestions(buildSuggestionsPrompt(updatedHistory)),
      updatedHistory.length >= 6
        ? generateReflection(buildReflectionPrompt(updatedHistory, sessionMood))
        : Promise.resolve(null),
    ]);

    if (maybeReflection) {
      await pool.query(
        'INSERT INTO reflections (session_id, summary, step) VALUES ($1, $2, $3)',
        [sessionId, maybeReflection.summary, maybeReflection.step],
      );
    }

    return res.json({
      sessionId,
      reply,
      suggestions,
      reflection: maybeReflection,
    });
  } catch (e) {
    return next(e);
  }
});

router.get('/sessions/:sessionId/messages', async (req, res, next) => {
  try {
    const schema = z.object({sessionId: z.string().uuid()});
    const {sessionId} = schema.parse(req.params);
    const result = await pool.query(
      'SELECT id, role, content, created_at FROM messages WHERE session_id = $1 ORDER BY created_at ASC',
      [sessionId],
    );
    res.json({sessionId, messages: result.rows});
  } catch (e) {
    next(e);
  }
});

router.get('/sessions/:sessionId/reflection/latest', async (req, res, next) => {
  try {
    const schema = z.object({sessionId: z.string().uuid()});
    const {sessionId} = schema.parse(req.params);
    const result = await pool.query(
      'SELECT summary, step, created_at FROM reflections WHERE session_id = $1 ORDER BY created_at DESC LIMIT 1',
      [sessionId],
    );
    res.json({reflection: result.rows[0] || null});
  } catch (e) {
    next(e);
  }
});

export default router;
