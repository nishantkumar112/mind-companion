import { useCallback, useEffect, useRef, useState } from 'react';
import {
  sendChatMessage,
  DEFAULT_SUGGESTION_CHIPS,
} from '../services/aiService.js';
import { mergeSessionEmotionHints } from '../utils/promptBuilder.js';

const TYPING_MS = 30;
const TYPING_CHARS = 2;

/**
 * @param {string | null} moodLabel
 */
export function useChat(moodLabel) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTION_CHIPS);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [sessionEmotions, setSessionEmotions] = useState([]);
  const [assistantTyping, setAssistantTyping] = useState(false);
  const [reflection, setReflection] = useState(null);
  const [reflectionLoading, setReflectionLoading] = useState(false);

  const moodRef = useRef(moodLabel);
  const messagesRef = useRef(messages);
  const sessionEmotionsRef = useRef([]);
  const typingGenRef = useRef(0);
  const typingTimerRef = useRef(null);
  const sessionIdRef = useRef(null);

  messagesRef.current = messages;
  moodRef.current = moodLabel;

  const clearTypingTimer = useCallback(() => {
    if (typingTimerRef.current != null) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      typingGenRef.current += 1;
      clearTypingTimer();
    };
  }, [clearTypingTimer]);

  const runTypingReveal = useCallback(
    (fullText, baseThread) => {
      return new Promise((resolve) => {
        const gen = ++typingGenRef.current;
        if (!fullText) {
          setMessages([...baseThread, { role: 'assistant', content: '' }]);
          setAssistantTyping(false);
          resolve(true);
          return;
        }

        setAssistantTyping(true);
        setMessages([...baseThread, { role: 'assistant', content: '' }]);

        let i = 0;
        const tick = () => {
          if (gen !== typingGenRef.current) {
            clearTypingTimer();
            resolve(false);
            return;
          }
          i = Math.min(fullText.length, i + TYPING_CHARS);
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (!last || last.role !== 'assistant') return prev;
            next[next.length - 1] = {
              role: 'assistant',
              content: fullText.slice(0, i),
            };
            return next;
          });
          if (i < fullText.length) {
            typingTimerRef.current = setTimeout(tick, TYPING_MS);
          } else {
            typingTimerRef.current = null;
            setAssistantTyping(false);
            resolve(true);
          }
        };
        tick();
      });
    },
    [clearTypingTimer]
  );

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || loading || assistantTyping) return;

      setError(null);
      typingGenRef.current += 1;
      clearTypingTimer();
      setAssistantTyping(false);
      setSuggestionsLoading(true);
      setReflectionLoading(true);
      setSuggestions(DEFAULT_SUGGESTION_CHIPS);

      const merged = mergeSessionEmotionHints(sessionEmotionsRef.current, trimmed);
      sessionEmotionsRef.current = merged;
      setSessionEmotions(merged);

      const userMsg = { role: 'user', content: trimmed };
      const thread = [...messagesRef.current, userMsg];

      setMessages(thread);
      setLoading(true);

      try {
        const result = await sendChatMessage({
          sessionId: sessionIdRef.current,
          moodLabel: moodRef.current,
          message: trimmed,
        });
        sessionIdRef.current = result.sessionId;
        const reply = result.reply;

        setLoading(false);
        await runTypingReveal(reply, thread);
        const nextSuggestions =
          result.suggestions?.filter(Boolean).slice(0, 3) ||
          DEFAULT_SUGGESTION_CHIPS;
        setSuggestions(
          nextSuggestions.length >= 2 ? nextSuggestions : DEFAULT_SUGGESTION_CHIPS
        );
        setSuggestionsLoading(false);
        if (result.reflection) {
          setReflection(result.reflection);
        }
        setReflectionLoading(false);
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Something went wrong.';
        setError(message);
        setLoading(false);
        setAssistantTyping(false);
        clearTypingTimer();
        setSuggestionsLoading(false);
      }
    },
    [
      assistantTyping,
      clearTypingTimer,
      loading,
      runTypingReveal,
    ]
  );

  const clearError = useCallback(() => setError(null), []);

  const dismissReflection = useCallback(() => setReflection(null), []);

  return {
    messages,
    loading,
    error,
    sendMessage,
    clearError,
    suggestions,
    suggestionsLoading,
    sessionEmotions,
    assistantTyping,
    reflection,
    reflectionLoading,
    dismissReflection,
  };
}
