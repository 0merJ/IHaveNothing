"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "@/app/actions/auth";
import { Icon, type IconName } from "@/components/wardrobe-ui";

const primaryNavigation: {
  label: string;
  href: string;
  icon: IconName;
}[] = [
  { label: "Dashboard", href: "/app", icon: "home" },
  { label: "My Wardrobe", href: "/app/wardrobe", icon: "hanger" },
  { label: "My Outfits", href: "/app/outfits", icon: "outfit" },
  { label: "Favourites", href: "/app/favourites", icon: "heart" },
];

const mobileNavigation = [
  ...primaryNavigation,
  { label: "Find", href: "/app/discover", icon: "spark" as const },
];

function isActive(pathname: string, href: string) {
  if (href === "/app") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLink({
  href,
  label,
  icon,
  active,
  compact = false,
}: {
  href: string;
  label: string;
  icon: IconName;
  active: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={`focus-ring flex items-center transition-colors ${
        compact
          ? "min-w-0 flex-col gap-1 px-1 py-2 text-[0.62rem]"
          : "gap-3 px-3 py-3 text-sm"
      } ${
        active
          ? compact
            ? "text-[var(--foreground)]"
            : "bg-[#e9e7de] text-[var(--foreground)]"
          : "text-[var(--muted)] hover:bg-white/50 hover:text-[var(--foreground)]"
      }`}
      href={href}
      prefetch={false}
    >
      <Icon name={icon} size={compact ? 19 : 18} />
      <span className={compact ? "truncate" : ""}>{label}</span>
    </Link>
  );
}

export function AppShell({
  children,
  email,
  previewMode,
}: {
  children: ReactNode;
  email: string | null;
  previewMode: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-[var(--line)] bg-[#f0eee7] px-5 py-7 lg:flex">
        <Link
          className="focus-ring mb-12 inline-flex items-center gap-3 text-[0.67rem] font-semibold tracking-[0.16em]"
          href="/app"
          prefetch={false}
        >
          <span className="display-font flex h-9 w-9 items-center justify-center border border-[var(--foreground)] text-base font-normal tracking-normal">
            IH
          </span>
          I HAVE NOTHING
        </Link>

        <p className="mb-3 px-3 text-[0.62rem] font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Your space
        </p>
        <nav aria-label="Primary navigation" className="grid gap-1">
          {primaryNavigation.map((item) => (
            <NavigationLink
              active={isActive(pathname, item.href)}
              href={item.href}
              icon={item.icon}
              key={item.href}
              label={item.label}
            />
          ))}
        </nav>

        <div className="mt-8 border-t border-[var(--line)] pt-6">
          <p className="px-3 text-[0.62rem] font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
            A little inspiration
          </p>
          <Link
            className="focus-ring mt-3 flex min-h-12 items-center justify-center gap-2 bg-[var(--foreground)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent)]"
            href="/app/discover"
            prefetch={false}
          >
            <Icon name="spark" size={17} />
            Find an Outfit
          </Link>
        </div>

        <div className="mt-auto border-t border-[var(--line)] pt-5">
          <p className="truncate px-3 text-xs text-[var(--muted)]">
            {email ?? "Preview account"}
          </p>
          {email ? (
            <form action={signOut} className="mt-2">
              <button className="focus-ring px-3 py-2 text-xs text-[var(--foreground)] underline underline-offset-4">
                Sign out
              </button>
            </form>
          ) : (
            <Link
              className="focus-ring mt-2 inline-block px-3 py-2 text-xs text-[var(--foreground)] underline underline-offset-4"
              href="/"
            >
              Exit preview
            </Link>
          )}
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--background)]/95 px-5 backdrop-blur lg:hidden">
        <Link
          className="focus-ring text-[0.66rem] font-semibold tracking-[0.16em]"
          href="/app"
          prefetch={false}
        >
          I HAVE NOTHING
        </Link>
        <Link
          className="focus-ring inline-flex min-h-9 items-center gap-2 border border-[var(--foreground)] px-3 text-xs font-medium"
          href="/app/discover"
          prefetch={false}
        >
          <Icon name="spark" size={15} />
          Find an Outfit
        </Link>
      </header>

      <div className="lg:pl-[248px]">
        <main className="mx-auto min-h-screen max-w-[1600px] px-5 pt-5 pb-28 sm:px-8 sm:pt-8 lg:px-12 lg:pb-16 xl:px-16">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3 text-[0.65rem] tracking-wide text-[var(--muted)]">
            <span>
              {previewMode
                ? "Local preview · changes are not saved"
                : "Sample data · changes are not saved"}
            </span>
            <span className="hidden sm:inline">Your wardrobe, ready to go.</span>
          </div>
          {children}
          <footer className="mt-16 border-t border-[var(--line)] pt-5 text-xs text-[var(--muted)]">
            I Have Nothing <span className="px-1">·</span> Your wardrobe says otherwise.
          </footer>
        </main>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--line)] bg-[var(--background)]/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {mobileNavigation.map((item) => (
          <NavigationLink
            active={isActive(pathname, item.href)}
            compact
            href={item.href}
            icon={item.icon}
            key={item.href}
            label={item.label}
          />
        ))}
      </nav>
    </div>
  );
}
