import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-12">
      <div className="h-px w-full bg-[linear-gradient(90deg,rgba(var(--ui-b)/0.32),rgba(var(--ui-c)/0.36),rgba(var(--ui-a)/0.32))]" />
      <div className="border-t border-black/10 bg-[var(--card2)] py-10 backdrop-blur dark:border-white/10">
        <div className="mx-auto w-full max-w-5xl px-4">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid gap-1">
              <p className="text-sm font-semibold tracking-tight">
                <span className="gradient-text">takumi</span>
              </p>
              <p className="text-xs muted">
                © {new Date().getFullYear()} · Portfolio
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Link
                className="rounded-full border border-black/15 bg-white/50 px-3 py-1.5 text-black/80 backdrop-blur transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(var(--ui-c)/0.24)] dark:border-white/20 dark:bg-black/30 dark:text-white/80 dark:hover:bg-black"
                href="/privacy"
              >
                Privacy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

