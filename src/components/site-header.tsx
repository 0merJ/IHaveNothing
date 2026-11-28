import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-[var(--line)]">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12 lg:px-20"
      >
        <Link
          className="focus-ring text-xs font-semibold tracking-[0.18em]"
          href="/"
        >
          I HAVE NOTHING
        </Link>
        <div className="flex items-center gap-5 text-sm">
          <Link className="focus-ring text-[var(--muted)] hover:text-[var(--foreground)]" href="/login">
            Sign in
          </Link>
          <Link
            className="focus-ring inline-flex min-h-10 items-center border border-[var(--foreground)] px-4 transition-colors hover:bg-[var(--foreground)] hover:text-white"
            href="/signup"
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}
