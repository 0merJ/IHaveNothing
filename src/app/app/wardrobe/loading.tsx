export default function WardrobeLoading() {
  return (
    <div aria-busy="true" aria-label="Loading wardrobe" className="animate-pulse">
      <div className="mb-3 h-3 w-36 bg-[var(--line)]" />
      <div className="mb-8 h-12 w-64 bg-[var(--line)]" />
      <div className="mb-8 h-24 border-y border-[var(--line)]" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div className="aspect-[4/5] bg-[var(--line)]" key={index} />
        ))}
      </div>
    </div>
  );
}
