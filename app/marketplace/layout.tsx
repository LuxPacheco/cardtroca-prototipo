import type { Metadata } from "next";
import { MarketShell } from "@/components/market/MarketShell";

export const metadata: Metadata = {
  title: "Marketplace — CardTroca",
  description: "Compre, venda e troque cartas Pokémon TCG perto de você.",
  robots: { index: false },
};

export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return <MarketShell>{children}</MarketShell>;
}
