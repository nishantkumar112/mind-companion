import { useCallback, useState } from 'react';

function SendIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M22 2L11 13" />
      <path d="M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

export default function ChatInput({
  onSend,
  disabled,
  suggestions,
  suggestionsLoading,
  hasConversation,
}) {
  const [value, setValue] = useState('');

  const chips = suggestions.slice(0, 3);
  const chipsKey = chips.join('|');

  const submit = useCallback(() => {
    if (disabled || !value.trim()) return;
    onSend(value);
    setValue('');
  }, [disabled, onSend, value]);

  const sendPrompt = useCallback(
    (text) => {
      if (disabled) return;
      onSend(text);
    },
    [disabled, onSend]
  );

  const chipSectionTitle = hasConversation
    ? 'You might say next'
    : 'Or try a quick line like';

  return (
    <div className="shrink-0 border-t border-violet-100/65 bg-gradient-to-t from-white/92 via-white/82 to-violet-50/25 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_40px_-16px_rgba(91,33,182,0.1)] backdrop-blur-lg sm:pt-4">
      <div className="mx-auto w-full max-w-xl px-3 sm:px-5">
        <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          {chipSectionTitle}
        </p>
        <div
          key={chipsKey}
          className={`mb-3 flex flex-wrap justify-center gap-2 sm:justify-start transition-opacity duration-300 motion-safe:animate-slide-in-up motion-reduce:opacity-100 ${
            suggestionsLoading ? 'opacity-55' : 'opacity-100'
          }`}
          role="group"
          aria-label="Suggested follow-ups"
          aria-busy={suggestionsLoading}
        >
          {chips.map((text, i) => (
            <button
              key={`${i}-${text}`}
              type="button"
              disabled={disabled}
              onClick={() => sendPrompt(text)}
              className="rounded-full border border-violet-200/65 bg-white/85 px-3.5 py-2 text-left text-sm font-medium text-violet-900/88 shadow-sm shadow-violet-200/25 transition duration-200 ease-out hover:scale-[1.03] hover:border-violet-300 hover:bg-violet-50/95 hover:shadow-md active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              {text}
            </button>
          ))}
        </div>

        <div className="flex items-end gap-2 sm:gap-3">
          <label htmlFor="chat-input" className="sr-only">
            Message
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={value}
            disabled={disabled}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Share what's on your mind…"
            className="min-h-[48px] flex-1 resize-none rounded-2xl border border-violet-100/90 bg-white/95 px-4 py-3 text-[15px] leading-snug text-slate-800 shadow-inner shadow-violet-100/35 outline-none transition duration-200 placeholder:text-slate-400 focus:border-violet-300 focus:shadow-[0_0_0_4px_rgba(196,181,253,0.4),0_10px_28px_-10px_rgba(109,40,217,0.18)] focus:ring-0 disabled:cursor-not-allowed disabled:opacity-55"
          />
          <button
            type="button"
            onClick={submit}
            disabled={disabled || !value.trim()}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/28 transition duration-200 hover:scale-[1.05] hover:from-violet-500 hover:to-indigo-500 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 active:scale-[0.96] disabled:scale-100 disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none"
            aria-label="Send message"
          >
            <SendIcon className="h-5 w-5 -translate-x-px translate-y-px" />
          </button>
        </div>
      </div>
    </div>
  );
}
