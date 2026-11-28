import Link from "next/link";

export function OutfitSetupState({ message }: { message: string }) {
  return (
    <section className="border border-[var(--line)] bg-white/40 px-6 py-12 sm:px-10">
      <p className="mb-2 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
        Setup required
      </p>
      <h1 className="display-font text-4xl tracking-[-0.04em]">
        Connect Supabase to manage outfits.
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
        {message}
      </p>
      <Link
        className="focus-ring mt-6 inline-flex min-h-11 items-center border border-[var(--line)] bg-white/60 px-4 text-sm hover:border-[var(--foreground)]"
        href="/app"
      >
        Back to dashboard
      </Link>
    </section>
  );
}
