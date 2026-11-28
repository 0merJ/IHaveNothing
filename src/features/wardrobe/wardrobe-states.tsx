import { ActionLink } from "@/components/wardrobe-ui";

export function WardrobeSetupState({ message }: { message: string }) {
  return (
    <section className="border border-[var(--line)] bg-white/40 px-6 py-12 sm:px-10">
      <p className="mb-2 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
        Setup required
      </p>
      <h1 className="display-font text-4xl tracking-[-0.04em]">
        Connect wardrobe storage.
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
        {message}
      </p>
      <div className="mt-6">
        <ActionLink href="/app">Back to dashboard</ActionLink>
      </div>
    </section>
  );
}

export function WardrobeLoadError() {
  return (
    <section
      aria-labelledby="wardrobe-load-error"
      className="border border-[var(--line)] bg-white/40 px-6 py-12 sm:px-10"
    >
      <p className="mb-2 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
        Wardrobe unavailable
      </p>
      <h1
        className="display-font text-4xl tracking-[-0.04em]"
        id="wardrobe-load-error"
      >
        We couldn’t load your clothing.
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
        Your items have not been changed. Check your connection and try again.
      </p>
      <div className="mt-6">
        <ActionLink href="/app/wardrobe" variant="secondary">
          Try again
        </ActionLink>
      </div>
    </section>
  );
}

export function WardrobeItemNotFound() {
  return (
    <section className="border border-[var(--line)] bg-white/40 px-6 py-12 text-center sm:px-10">
      <p className="mb-2 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
        Not in this wardrobe
      </p>
      <h1 className="display-font text-4xl tracking-[-0.04em]">
        We couldn’t find that piece.
      </h1>
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
        It may have been deleted, or the link may be incorrect.
      </p>
      <div className="mt-6">
        <ActionLink href="/app/wardrobe">Back to wardrobe</ActionLink>
      </div>
    </section>
  );
}
