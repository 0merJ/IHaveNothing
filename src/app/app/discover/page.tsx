import type { Metadata } from "next";
import { DiscoverPage } from "@/features/outfits/discover-page";

export const metadata: Metadata = {
  title: "Find an Outfit",
};

export default function DiscoverRoute() {
  return <DiscoverPage />;
}
