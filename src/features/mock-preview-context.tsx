"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { outfits } from "@/lib/mock-wardrobe";

type MockPreviewContextValue = {
  favourites: string[];
  toggleFavourite: (outfitId: string) => void;
  isFavourite: (outfitId: string) => boolean;
  showNotice: (message: string) => void;
};

const MockPreviewContext = createContext<MockPreviewContextValue | null>(null);

export function MockPreviewProvider({ children }: { children: ReactNode }) {
  const [favourites, setFavourites] = useState(
    outfits.filter((outfit) => outfit.favourite).map((outfit) => outfit.id),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (timeout.current) {
      clearTimeout(timeout.current);
    }
    timeout.current = setTimeout(() => setNotice(null), 3600);
  }, []);

  const toggleFavourite = useCallback(
    (outfitId: string) => {
      const adding = !favourites.includes(outfitId);
      setFavourites((current) =>
        adding
          ? [...current, outfitId]
          : current.filter((id) => id !== outfitId),
      );
      showNotice(
        `Favourite ${adding ? "added" : "removed"} for this preview only. It is not saved.`,
      );
    },
    [favourites, showNotice],
  );

  const isFavourite = useCallback(
    (outfitId: string) => favourites.includes(outfitId),
    [favourites],
  );

  useEffect(
    () => () => {
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    },
    [],
  );

  return (
    <MockPreviewContext.Provider
      value={{ favourites, toggleFavourite, isFavourite, showNotice }}
    >
      {children}
      {notice ? (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-24 z-50 max-w-sm border border-[var(--line)] bg-[var(--foreground)] px-5 py-4 text-sm text-white shadow-xl lg:right-8 lg:bottom-8"
          role="status"
        >
          {notice}
        </div>
      ) : null}
    </MockPreviewContext.Provider>
  );
}

export function useMockPreview() {
  const context = useContext(MockPreviewContext);
  if (!context) {
    throw new Error("useMockPreview must be used inside MockPreviewProvider.");
  }
  return context;
}
