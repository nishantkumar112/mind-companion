export default function MessageBubble({
  role,
  content,
  index,
  showTypingCaret,
}) {
  const isUser = role === 'user';

  return (
    <div
      className={`flex w-full motion-safe:animate-fade-in motion-reduce:opacity-100 ${isUser ? 'justify-end' : 'justify-start'}`}
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="max-w-[min(100%,26rem)] sm:max-w-[min(100%,24rem)]">
        {!isUser && (
          <p className="mb-1.5 pl-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-400/90">
            Mind Companion
          </p>
        )}
        <div
          className={`rounded-2xl px-4 py-3 text-[15px] leading-[1.6] motion-safe:transition motion-safe:duration-200 ${
            isUser
              ? 'rounded-br-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-md shadow-violet-500/20'
              : 'rounded-bl-lg border border-violet-100/70 bg-white/90 text-slate-700 shadow-md shadow-violet-200/15 backdrop-blur-sm'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">
            {content}
            {showTypingCaret ? (
              <span
                className="ml-0.5 inline-block h-[1.05em] w-0.5 translate-y-px animate-pulse rounded-sm bg-violet-400 align-text-bottom motion-reduce:animate-none"
                aria-hidden
              />
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}
