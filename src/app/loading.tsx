export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading"
      className="mx-auto flex min-h-screen max-w-3xl items-center px-6 py-16"
    >
      <p className="text-sm text-[var(--muted)]">Loading…</p>
    </main>
  );
}
