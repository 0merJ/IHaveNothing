import type { Metadata } from "next";
import { FavouritesPage } from "@/features/outfits/favourites-page";

export const metadata: Metadata = {
  title: "Favourites",
};

export default function FavouritesRoute() {
  return <FavouritesPage />;
}
