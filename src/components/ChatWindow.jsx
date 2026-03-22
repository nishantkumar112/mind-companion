import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble.jsx';
import Loader from './Loader.jsx';
import ChatInput from './ChatInput.jsx';

const GUIDED_STARTERS = [
  "I'm not sure where to begin",
  "Something's been on my mind",
  'I just need to get it out',
];

export default function ChatWindow({
  messages,
  loading,
  error,
  onSend,
  onDismissError,
  suggestions,
  suggestionsLoading,
  arrivalMood,
  assistantTyping,
  reflection,
  reflectionLoading,
  onDismissReflection,
}) {
  const bottomRef = useRef(null);
  const showEmpty = messages.length === 0 && !loading;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [
    messages,
    loading,
    error,
    suggestionsLoading,
    suggestions,
    reflection,
    reflectionLoading,
    assistantTyping,
  ]);

  const lastIdx = messages.length - 1;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-gradient-to-br from-[#ede9fe] via-[#eef2ff] to-[#e0f2fe] px-3 py-3 sm:px-4 sm:py-5">
      <div className="mx-auto flex min-h-0 w-full max-w-[700px] flex-1 flex-col overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/50 shadow-[0_28px_64px_-18px_rgba(91,33,182,0.22)] ring-1 ring-violet-100/40 backdrop-blur-xl sm:min-h-[calc(100dvh-2.5rem)] sm:max-h-[calc(100dvh-2.5rem)]">
        <header className="shrink-0 border-b border-violet-100/55 bg-gradient-to-r from-white/92 to-violet-50/35 px-4 py-3.5 backdrop-blur-md sm:px-5 sm:py-4">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Mind Companion
          </h1>
          <p className="mt-0.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            A space where you can talk freely
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-white/25 via-violet-50/15 to-sky-50/10 px-3 py-4 sm:px-5 sm:py-5">
          <div className="mx-auto flex w-full max-w-[36rem] flex-col gap-5 sm:gap-6">
            {showEmpty && (
              <div className="flex flex-col gap-5">
                <div
                  className="motion-safe:animate-fade-in rounded-2xl border border-violet-100/70 bg-white/75 px-4 py-6 text-center shadow-md shadow-violet-200/20 backdrop-blur-sm motion-reduce:opacity-100 sm:px-6 sm:py-7"
                  role="status"
                >
                  <p className="text-lg font-semibold leading-snug text-slate-800 sm:text-xl">
                    You don&apos;t have to go through it alone.
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-slate-600">
                    {arrivalMood ? (
                      <>
                        You arrived feeling{' '}
                        <span className="font-medium text-violet-800/90">
                          {arrivalMood.toLowerCase()}
                        </span>
                        —that&apos;s valid. There&apos;s no rush to explain
                        everything.
                      </>
                    ) : (
                      <>
                        This is a quiet corner to put words to what you feel—at
                        your pace.
                      </>
                    )}
                  </p>
                  <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
                    Pick a gentle starter below or type your own line—the
                    conversation stays private to this session.
                  </p>
                </div>

                <div className="motion-safe:animate-fade-in rounded-2xl border border-dashed border-violet-200/60 bg-violet-50/25 px-4 py-4 motion-reduce:opacity-100 sm:px-5">
                  <p className="text-center text-xs font-semibold uppercase tracking-wider text-violet-600/80">
                    Guided starts
                  </p>
                  <p className="mt-1 text-center text-sm text-slate-600">
                    If a blank box feels heavy, try one of these—they count.
                  </p>
                  <ul className="mt-3 flex flex-col gap-2">
                    {GUIDED_STARTERS.map((line) => (
                      <li key={line}>
                        <button
                          type="button"
                          disabled={loading || assistantTyping}
                          onClick={() => onSend(line)}
                          className="w-full rounded-xl border border-violet-100/80 bg-white/85 px-3 py-2.5 text-left text-[15px] text-slate-700 shadow-sm transition duration-200 hover:scale-[1.01] hover:border-violet-200 hover:bg-white hover:shadow-md hover:shadow-violet-100/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                        >
                          <span className="text-violet-400/80">→</span>{' '}
                          {line}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <MessageBubble
                key={i}
                role={m.role}
                content={m.content}
                index={i}
                showTypingCaret={
                  assistantTyping &&
                  m.role === 'assistant' &&
                  i === lastIdx
                }
              />
            ))}

            {(reflectionLoading || reflection) && (
              <div
                className="motion-safe:animate-slide-in-up rounded-2xl border border-indigo-100/90 bg-gradient-to-br from-indigo-50/95 via-white/90 to-violet-50/80 p-4 shadow-lg shadow-indigo-100/40 ring-1 ring-indigo-100/50 backdrop-blur-sm motion-reduce:opacity-100 sm:p-5"
                role="region"
                aria-label="Session reflection"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-500/90">
                    Gentle check-in
                  </p>
                  {reflection && !reflectionLoading ? (
                    <button
                      type="button"
                      onClick={onDismissReflection}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-white/80 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
                    >
                      Dismiss
                    </button>
                  ) : null}
                </div>
                {reflectionLoading ? (
                  <div className="mt-3 space-y-2">
                    <div className="h-4 w-full max-w-md animate-pulse rounded-md bg-indigo-100/60 motion-reduce:animate-none" />
                    <div className="h-4 w-full max-w-sm animate-pulse rounded-md bg-violet-100/50 motion-reduce:animate-none" />
                  </div>
                ) : reflection ? (
                  <div className="mt-3 space-y-3">
                    <p className="text-[15px] leading-relaxed text-slate-800">
                      {reflection.summary}
                    </p>
                    <div className="rounded-xl border border-violet-100/80 bg-white/70 px-3 py-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-violet-600/80">
                        One small step
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        {reflection.step}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <Loader />
              </div>
            )}

            {error && (
              <div
                className="motion-safe:animate-fade-in rounded-2xl border border-rose-100/80 bg-white/92 px-4 py-4 text-[15px] leading-relaxed text-slate-700 shadow-lg shadow-rose-100/30 backdrop-blur-sm motion-reduce:opacity-100"
                role="alert"
              >
                <p className="font-semibold text-slate-800">
                  Let&apos;s pause for a moment
                </p>
                <p className="mt-2 text-slate-600">
                  We couldn&apos;t quite finish that message. It&apos;s not your
                  fault—connections slip sometimes. You&apos;re still welcome
                  here whenever you&apos;re ready to try again.
                </p>
                <button
                  type="button"
                  onClick={onDismissError}
                  className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/20 transition duration-200 hover:scale-[1.02] hover:from-violet-500 hover:to-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 active:scale-[0.98] sm:w-auto"
                >
                  Try again
                </button>
                <details className="mt-4 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 text-left text-xs text-slate-500">
                  <summary className="cursor-pointer select-none font-medium text-slate-600 outline-none focus-visible:ring-2 focus-visible:ring-violet-200">
                    Technical details
                  </summary>
                  <p className="mt-2 font-mono text-[11px] leading-relaxed text-slate-500">
                    {error}
                  </p>
                </details>
              </div>
            )}

            <div ref={bottomRef} className="h-px w-full shrink-0" aria-hidden />
          </div>
        </div>

        <ChatInput
          onSend={onSend}
          disabled={loading || assistantTyping}
          suggestions={suggestions}
          suggestionsLoading={suggestionsLoading}
          hasConversation={messages.length > 0}
        />
      </div>
    </div>
  );
}
