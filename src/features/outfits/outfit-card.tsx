import Link from "next/link";
import { Icon, ImageFrame, TagChip } from "@/components/wardrobe-ui";
import type { OutfitSummary } from "@/lib/outfits/types";

export function OutfitCard({
  outfit,
  priority = false,
}: {
  outfit: OutfitSummary;
  priority?: boolean;
}) {
  return (
    <Link
      className="group focus-ring block"
      href={`/app/outfits/${outfit.id}`}
      prefetch={false}
    >
      <div className="grid aspect-[4/3] grid-cols-3 gap-px overflow-hidden bg-[var(--line)]">
        {outfit.items.length ? (
          outfit.items.map((item, index) => (
            <ImageFrame
              alt={`${item.name} in ${outfit.name}`}
              className="h-full min-h-0"
              key={item.id}
              priority={priority && index === 0}
              sizes="(max-width: 640px) 33vw, 18vw"
              src={item.image}
            />
          ))
        ) : (
          <div className="col-span-3 flex items-center justify-center bg-[#eeece5] text-[var(--muted)]">
            <Icon name="outfit" size={30} />
          </div>
        )}
      </div>
      <div className="flex items-start justify-between gap-3 pt-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-medium">{outfit.name}</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {outfit.item_count} {outfit.item_count === 1 ? "piece" : "pieces"}
            {outfit.is_incomplete ? " · no pieces yet" : ""}
          </p>
        </div>
        <span className="pt-0.5 text-xs text-[var(--muted)]" aria-hidden="true">
          ↗
        </span>
      </div>
      {outfit.tags.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {outfit.tags.slice(0, 3).map((tag) => (
            <TagChip key={tag.id}>{tag.name}</TagChip>
          ))}
          {outfit.tags.length > 3 ? (
            <span className="self-center text-xs text-[var(--muted)]">
              +{outfit.tags.length - 3}
            </span>
          ) : null}
        </div>
      ) : null}
    </Link>
  );
}
