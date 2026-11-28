import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100vh-81px)] max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-[1.15fr_0.85fr] md:px-12 lg:px-20">
        <section className="max-w-3xl">
          <p className="mb-6 text-xs font-semibold tracking-[0.24em] text-[var(--accent)] uppercase">
            Your personal wardrobe
          </p>
          <h1 className="display-font text-6xl leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-8xl">
            I have
            <br />
            nothing<span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="mt-8 max-w-lg text-lg leading-8 text-[var(--muted)] sm:text-xl">
            Your wardrobe says otherwise. Keep the clothes you own in view and
            make getting dressed feel a little easier.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              className="focus-ring inline-flex min-h-12 items-center justify-center bg-[var(--foreground)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--accent)]"
              href="/signup"
            >
              Create an account
            </Link>
            <Link
              className="focus-ring inline-flex min-h-12 items-center justify-center px-4 text-sm font-medium underline decoration-[var(--line)] underline-offset-4 transition-colors hover:decoration-[var(--foreground)]"
              href="/login"
            >
              Sign in
            </Link>
          </div>
        </section>

        <aside
          aria-label="Product introduction"
          className="relative flex min-h-80 items-end overflow-hidden border border-[var(--line)] bg-[#eeece3] p-8 sm:min-h-[26rem] sm:p-10"
        >
          <div
            aria-hidden="true"
            className="absolute -top-20 right-[-3rem] h-72 w-72 rounded-full border border-[#d1cec2] sm:h-96 sm:w-96"
          />
          <div
            aria-hidden="true"
            className="absolute top-12 right-10 h-48 w-36 rotate-[-12deg] border border-[#c7c4b8] bg-[#e6e3d9] sm:right-20 sm:h-64 sm:w-48"
          />
          <div className="relative max-w-xs">
            <p className="display-font text-3xl leading-tight sm:text-4xl">
              Stop staring.
              <br />
              Start wearing.
            </p>
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
              A considered space for the clothes you already love.
            </p>
          </div>
        </aside>
      </main>
      <footer className="border-t border-[var(--line)] px-6 py-5 text-center text-xs tracking-wide text-[var(--muted)]">
        A personal wardrobe, made simple.
      </footer>
    </div>
  );
}
