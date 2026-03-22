const MOODS = [
  {
    id: 'stressed',
    label: 'Stressed',
    hint: 'Overwhelmed, tight, or on edge',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
      />
    ),
  },
  {
    id: 'okay',
    label: 'Okay',
    hint: 'Steady—not great, not awful',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9 9h.01M15 9h.01"
      />
    ),
  },
  {
    id: 'good',
    label: 'Good',
    hint: 'Light, open, or hopeful',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
      />
    ),
  },
  {
    id: 'talk',
    label: 'Just want to talk',
    hint: 'No mood label—just company',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    ),
  },
];

export default function WelcomeScreen({ onSelectMood }) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#f5f3ff] via-[#eef2ff] to-[#e0f2fe] px-4 py-10 sm:py-14">
      <div
        className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-violet-200/35 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-24 h-64 w-64 rounded-full bg-sky-200/30 blur-3xl"
        aria-hidden
      />

      <main className="relative z-[1] w-full max-w-md motion-safe:animate-fade-in motion-reduce:opacity-100">
        <div className="rounded-[1.75rem] border border-white/80 bg-white/55 p-6 shadow-[0_28px_64px_-20px_rgba(91,33,182,0.2)] ring-1 ring-violet-100/50 backdrop-blur-xl sm:p-8">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-violet-500/90">
            Welcome
          </p>
          <h1 className="mt-2 text-center text-[1.65rem] font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
            Mind Companion
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-center text-[15px] leading-relaxed text-slate-600 sm:text-base">
            A space where you can talk freely
          </p>

          <div className="mt-6 rounded-2xl border border-violet-100/80 bg-gradient-to-br from-violet-50/90 to-indigo-50/50 px-4 py-3.5 text-center shadow-inner shadow-violet-100/30">
            <p className="text-sm font-medium leading-snug text-violet-950/90 sm:text-[15px]">
              You don&apos;t have to go through it alone.
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-violet-900/65 sm:text-sm">
              Whatever you carry today, you can set it down here—no performance,
              no judgment.
            </p>
          </div>

          <p className="mt-8 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            How are you arriving?
          </p>
          <p className="mt-1 text-center text-sm text-slate-500">
            Tap what fits. You can always say more in your own words.
          </p>

          <ul className="mt-5 flex flex-col gap-2.5 sm:gap-3">
            {MOODS.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => onSelectMood(m.label)}
                  className="group flex w-full items-center gap-3.5 rounded-2xl border border-violet-100/70 bg-white/75 p-3.5 text-left shadow-sm shadow-violet-100/30 ring-1 ring-white/50 backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-violet-200/90 hover:bg-white hover:shadow-md hover:shadow-violet-200/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 active:scale-[0.995] sm:gap-4 sm:p-4"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700 transition duration-200 group-hover:from-violet-200 group-hover:to-indigo-200 sm:h-12 sm:w-12">
                    <svg
                      className="h-5 w-5 sm:h-6 sm:w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden
                    >
                      {m.icon}
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-slate-800 sm:text-base">
                      {m.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-sm">
                      {m.hint}
                    </span>
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-400 transition duration-200 group-hover:bg-violet-100 group-hover:text-violet-600">
                    <svg
                      className="h-4 w-4 -translate-x-px"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
