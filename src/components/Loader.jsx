export default function Loader() {
  return (
    <div
      className="motion-safe:animate-fade-in flex max-w-[min(100%,16rem)] items-center gap-3 rounded-2xl rounded-bl-lg border border-violet-100/80 bg-white/95 px-4 py-3.5 text-sm text-slate-600 shadow-lg shadow-violet-200/20 backdrop-blur-sm motion-reduce:opacity-100"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Mind Companion is listening</span>
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50"
        aria-hidden
      >
        <span className="absolute inset-0 rounded-xl bg-violet-200/40 motion-safe:animate-pulse motion-reduce:animate-none" />
        <span className="relative flex items-end gap-0.5 pb-0.5">
          <span className="h-2 w-2 rounded-full bg-violet-400 motion-safe:animate-dot-bounce" />
          <span className="h-2 w-2 rounded-full bg-indigo-400 motion-safe:animate-dot-bounce [animation-delay:150ms]" />
          <span className="h-2 w-2 rounded-full bg-sky-400 motion-safe:animate-dot-bounce [animation-delay:300ms]" />
        </span>
      </span>
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-slate-700">Listening</p>
        <p className="text-xs text-slate-500">Take your time—there&apos;s no rush</p>
      </div>
    </div>
  );
}
