"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import type { Outfit } from "@/lib/mock-wardrobe";
import { getClothingItem, previewReferenceTime } from "@/lib/mock-wardrobe";
import { useMockPreview } from "@/features/mock-preview-context";
import type { ClothingCardItem } from "@/lib/wardrobe/types";

export type IconName =
  | "home"
  | "hanger"
  | "outfit"
  | "heart"
  | "spark"
  | "search"
  | "plus"
  | "shuffle"
  | "arrow-right"
  | "arrow-left"
  | "clock"
  | "close"
  | "check"
  | "edit"
  | "trash"
  | "menu";

const iconPaths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9M9 20v-6h6v6" />
    </>
  ),
  hanger: (
    <>
      <path d="M12 5a2.5 2.5 0 0 0-5 0c0 1.5 2.5 1.5 2.5 3" />
      <path d="m3 13 9-5 9 5-9 5-9-5Z" />
      <path d="M3 13v5l9 5 9-5v-5" />
    </>
  ),
  outfit: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1" />
      <rect x="13" y="4" width="7" height="7" rx="1" />
      <rect x="4" y="13" width="7" height="7" rx="1" />
      <rect x="13" y="13" width="7" height="7" rx="1" />
    </>
  ),
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
  spark: (
    <>
      <path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6L12 3Z" />
      <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  shuffle: (
    <>
      <path d="m18 14 3 3-3 3" />
      <path d="M3 7h2c5 0 9 10 14 10h2" />
      <path d="m18 4 3 3-3 3" />
      <path d="M3 17h2c1.7 0 3.2-1.5 4.7-3.5M14 8.5c1.6-1.1 3.1-1.5 5-1.5h2" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </>
  ),
  "arrow-left": (
    <>
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  close: (
    <>
      <path d="m18 6-12 12M6 6l12 12" />
    </>
  ),
  check: (
    <>
      <path d="m5 12 4 4L19 6" />
    </>
  ),
  edit: (
    <>
      <path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>
  ),
};

export function Icon({
  name,
  size = 18,
  filled = false,
  className = "",
}: {
  name: IconName;
  size?: number;
  filled?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill={filled ? "currentColor" : "none"}
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
      width={size}
    >
      {iconPaths[name]}
    </svg>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-2 text-[0.68rem] font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="display-font text-4xl leading-[1.04] tracking-[-0.045em] sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)] sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap gap-3">{action}</div> : null}
    </div>
  );
}

export function ActionLink({
  href,
  children,
  icon,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  icon?: IconName;
  variant?: "primary" | "secondary" | "quiet";
  className?: string;
}) {
  const variants = {
    primary:
      "bg-[var(--foreground)] text-white hover:bg-[var(--accent)] border border-[var(--foreground)]",
    secondary:
      "border border-[var(--line)] bg-white/60 text-[var(--foreground)] hover:border-[var(--foreground)]",
    quiet: "text-[var(--muted)] hover:text-[var(--foreground)]",
  };

  return (
    <Link
      className={`focus-ring inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-medium transition-colors ${variants[variant]} ${className}`}
      href={href}
    >
      {icon ? <Icon name={icon} size={17} /> : null}
      {children}
    </Link>
  );
}

export function ActionButton({
  onClick,
  children,
  icon,
  variant = "primary",
  className = "",
  disabled = false,
  type = "button",
}: {
  onClick?: () => void;
  children: ReactNode;
  icon?: IconName;
  variant?: "primary" | "secondary" | "quiet";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const variants = {
    primary:
      "bg-[var(--foreground)] text-white hover:bg-[var(--accent)] border border-[var(--foreground)]",
    secondary:
      "border border-[var(--line)] bg-white/60 text-[var(--foreground)] hover:border-[var(--foreground)]",
    quiet: "text-[var(--muted)] hover:text-[var(--foreground)]",
  };

  return (
    <button
      className={`focus-ring inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {icon ? <Icon name={icon} size={17} /> : null}
      {children}
    </button>
  );
}

export function TagChip({
  children,
  selected = false,
  onClick,
  ariaLabel,
}: {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const className = `inline-flex min-h-7 items-center border px-2.5 text-[0.68rem] tracking-wide transition-colors ${
    selected
      ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
      : "border-[var(--line)] bg-white/50 text-[var(--muted)]"
  } ${onClick ? "hover:border-[var(--foreground)] hover:text-[var(--foreground)]" : ""}`;

  if (onClick) {
    return (
      <button
        aria-pressed={selected}
        aria-label={ariaLabel}
        className={`focus-ring ${className}`}
        onClick={onClick}
        type="button"
      >
        {children}
      </button>
    );
  }
  return <span className={className}>{children}</span>;
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search your wardrobe",
  label = "Search",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <label className="relative block w-full sm:max-w-sm">
      <span className="sr-only">{label}</span>
      <Icon
        className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted)]"
        name="search"
        size={17}
      />
      <input
        className="focus-ring min-h-11 w-full border border-[var(--line)] bg-white/60 pr-4 pl-10 text-sm outline-none placeholder:text-[#99958c] focus:border-[var(--accent)]"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={value}
      />
    </label>
  );
}

export function ImageFrame({
  src,
  alt,
  className = "",
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-[#eeece5] ${className}`}>
      <Image
        alt={alt}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
        fill
        loading={priority ? "eager" : "lazy"}
        priority={priority}
        sizes={sizes}
        src={src}
      />
    </div>
  );
}

export function ClothingCard({
  item,
  priority = false,
}: {
  item: ClothingCardItem;
  priority?: boolean;
}) {
  const name = item.name?.trim() || `${item.category} item`;
  const colour = item.colour?.trim();

  return (
    <Link
      className="group focus-ring block"
      href={`/app/wardrobe/${item.id}`}
      prefetch={false}
    >
      <ImageFrame
        alt={`${colour ? `${colour} ` : ""}${item.subcategory?.toLowerCase() ?? item.category.toLowerCase()}`}
        className="aspect-[4/5]"
        priority={priority}
        src={item.image}
      />
      <div className="flex items-start justify-between gap-2 pt-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium">{name}</h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {colour ? `${colour} · ` : ""}{item.category}
          </p>
        </div>
        {item.subcategory ? (
          <span className="mt-1 text-[0.65rem] tracking-wide text-[var(--muted)]">
            {item.subcategory}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export function OutfitComposition({
  itemIds,
  className = "",
  aspectClass = "aspect-[1.2/1]",
  priority = false,
}: {
  itemIds: string[];
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}) {
  const items = itemIds.map(getClothingItem).filter((item) => item !== undefined);
  const visibleItems = items.slice(0, 3);
  const layout =
    visibleItems.length === 1
      ? "grid-cols-1"
      : visibleItems.length === 2
        ? "grid-cols-2"
        : "grid-cols-[1.2fr_0.8fr]";

  return (
    <div className={`relative grid ${aspectClass} gap-1 overflow-hidden bg-[#eae8e0] ${layout} ${className}`}>
      {visibleItems.length === 3 ? (
        <div className="relative min-h-0 overflow-hidden">
          <Image
            alt={visibleItems[0].name}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
            fill
            loading={priority ? "eager" : "lazy"}
            priority={priority}
            sizes="(max-width: 768px) 48vw, 26vw"
            src={visibleItems[0].image}
          />
        </div>
      ) : null}
      <div
        className={`grid min-h-0 gap-1 ${
          visibleItems.length === 3 ? "grid-rows-2" : "contents"
        }`}
      >
        {visibleItems
          .slice(visibleItems.length === 3 ? 1 : 0)
          .map((item, index) => (
          <div className="relative min-h-0 overflow-hidden" key={item.id}>
            <Image
              alt={item.name}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
              fill
              loading={
                priority && visibleItems.length !== 3 && index === 0
                  ? "eager"
                  : "lazy"
              }
              priority={priority && visibleItems.length !== 3 && index === 0}
              sizes="(max-width: 768px) 48vw, 26vw"
              src={item.image}
            />
          </div>
          ))}
      </div>
      {items.length > 3 ? (
        <span className="absolute right-2 bottom-2 bg-[var(--foreground)]/85 px-2 py-1 text-[0.65rem] text-white">
          +{items.length - 3} pieces
        </span>
      ) : null}
    </div>
  );
}

export function FavouriteButton({
  outfit,
  className = "",
}: {
  outfit: Outfit;
  className?: string;
}) {
  const { isFavourite, toggleFavourite } = useMockPreview();
  const favourite = isFavourite(outfit.id);

  return (
    <button
      aria-label={`${favourite ? "Remove" : "Add"} ${outfit.name} ${
        favourite ? "from" : "to"
      } favourites`}
      aria-pressed={favourite}
      className={`focus-ring inline-flex h-10 w-10 items-center justify-center border border-[var(--line)] bg-[var(--background)]/95 transition-colors hover:border-[var(--foreground)] ${
        favourite ? "text-[#8b5548]" : "text-[var(--muted)]"
      } ${className}`}
      onClick={() => toggleFavourite(outfit.id)}
      type="button"
    >
      <Icon filled={favourite} name="heart" size={18} />
    </button>
  );
}

export function OutfitCard({
  outfit,
  priority = false,
}: {
  outfit: Outfit;
  priority?: boolean;
}) {
  const { isFavourite } = useMockPreview();

  return (
    <article className="group relative">
      <Link
        aria-label={`View outfit ${outfit.name}`}
        className="focus-ring block"
        href={`/app/outfits/${outfit.id}`}
        prefetch={false}
      >
        <OutfitComposition itemIds={outfit.itemIds} priority={priority} />
        <div className="pt-3 pr-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-medium">{outfit.name}</h3>
            {isFavourite(outfit.id) ? (
              <span className="sr-only">Favourite</span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {outfit.wears === 0
              ? "Never worn"
              : (
                  <>
                    {outfit.wears} {outfit.wears === 1 ? "wear" : "wears"} ·{" "}
                    <LastWornLabel value={outfit.lastWorn} />
                  </>
                )}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {outfit.tags.slice(0, 2).map((tag) => (
              <TagChip key={tag}>{tag}</TagChip>
            ))}
          </div>
        </div>
      </Link>
      <FavouriteButton
        className="absolute top-2 right-2"
        outfit={outfit}
      />
    </article>
  );
}

export function EmptyState({
  eyebrow = "Nothing here yet",
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center border border-dashed border-[var(--line)] bg-white/30 px-6 py-12 text-center">
      <div className="mb-5 flex h-12 w-12 items-center justify-center border border-[var(--line)] text-[var(--accent)]">
        <Icon name="hanger" size={22} />
      </div>
      <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
        {eyebrow}
      </p>
      <h2 className="display-font mt-2 text-3xl tracking-[-0.025em]">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-6 text-[var(--muted)]">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function Modal({
  eyebrow = "Preview",
  title,
  description,
  onClose,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#211f1a]/45 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onClose();
        }
      }}
      role="presentation"
    >
      <section
        aria-describedby={description ? "modal-description" : undefined}
        aria-labelledby="modal-title"
        aria-modal="true"
        className="relative w-full max-w-lg border border-[var(--line)] bg-[var(--background)] p-6 shadow-2xl sm:p-8"
        role="dialog"
      >
        <button
          aria-label="Close dialog"
          className="focus-ring absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)]"
          onClick={onClose}
          type="button"
        >
          <Icon name="close" />
        </button>
        <p className="mb-2 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
          {eyebrow}
        </p>
        <h2 className="display-font pr-8 text-3xl tracking-[-0.03em]" id="modal-title">
          {title}
        </h2>
        {description ? (
          <p
            className="mt-3 text-sm leading-6 text-[var(--muted)]"
            id="modal-description"
          >
            {description}
          </p>
        ) : null}
        <div className="mt-6">{children}</div>
      </section>
    </div>
  );
}

export function formatLastWorn(
  value: string | null,
  {
    locale = "en-GB",
    timeZone = "UTC",
  }: { locale?: string; timeZone?: string } = {},
) {
  if (!value) {
    return "Not worn yet";
  }
  const date = new Date(value);
  const dateInTimeZone = (current: Date) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "numeric",
      timeZone,
      year: "numeric",
    }).formatToParts(current);
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((value) => value.type === type)?.value);
    return Date.UTC(part("year"), part("month") - 1, part("day"));
  };
  const days = Math.floor(
    (dateInTimeZone(new Date(previewReferenceTime)) - dateInTimeZone(date)) /
      86_400_000,
  );
  if (days < 1) {
    return "Today";
  }
  if (days === 1) {
    return "Yesterday";
  }
  if (days < 7) {
    return `${days} days ago`;
  }
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone,
  }).format(date);
}

export function LastWornLabel({ value }: { value: string | null }) {
  const format = useSyncExternalStore(
    () => () => {},
    getBrowserDateFormat,
    getServerDateFormat,
  );
  return formatLastWorn(value, format);
}

const serverDateFormat = { locale: "en-GB", timeZone: "UTC" };
let browserDateFormat: typeof serverDateFormat | undefined;

function getServerDateFormat() {
  return serverDateFormat;
}

function getBrowserDateFormat() {
  browserDateFormat ??= {
    locale: navigator.language || "en-GB",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
  return browserDateFormat;
}
