"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Plus, ShieldCheck, Repeat } from "lucide-react";
import { CardArt } from "./CardArt";
import { useMarket } from "./MarketProvider";
import { brl, km } from "@/lib/market/format";
import type { ListingWithCard } from "@/lib/market/types";

export function ListingCard({ listing, note, index = 0, flat = false }: { listing: ListingWithCard; note?: string; index?: number; flat?: boolean }) {
  const { add } = useMarket();
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="group min-w-0 text-ds-text-primary"
    >
      <Link href={`/marketplace/carta/${listing.cardId}?anuncio=${listing.id}`} className={flat ? "block rounded-lg border border-ds-border bg-ds-surface p-3 transition-colors hover:border-ds-text-primary/40" : "block rounded-2xl border border-ds-border bg-ds-surface p-3 shadow-elevation-1 transition-all duration-300 hover:border-primary/40 hover:shadow-elevation-3"}>
        <CardArt card={listing.card} flat={flat} tilt={!flat} />
        <h3 className="mt-3 truncate text-sm font-semibold">{listing.card.name}</h3>
        <p className="truncate text-xs text-ds-text-secondary">{listing.card.setName} · {listing.condition} · {listing.language}</p>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-base font-bold text-primary">{brl(listing.price)}</span>
          {listing.acceptsTrade && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-accent">
              <Repeat className="h-3 w-3" /> troca
            </span>
          )}
        </div>
        <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-ds-text-secondary">
          <MapPin className="h-3 w-3 shrink-0" /> {km(listing.distanceKm)} · {listing.seller.city}
          {listing.seller.verified && <ShieldCheck className="h-3 w-3 shrink-0 text-primary" aria-label="Vendedor verificado" />}
        </p>
        {note && <p className="mt-1.5 rounded-md bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">{note}</p>}
      </Link>
      <button
        type="button"
        onClick={() => add(listing.id)}
        className={flat ? "mt-2 w-full py-1.5 text-xs font-semibold text-primary underline-offset-4 hover:underline" : "mt-2 flex w-full items-center justify-center gap-1.5 rounded-full border border-ds-border bg-ds-surface py-2 text-xs font-semibold transition-all hover:border-primary hover:bg-primary hover:text-white active:scale-95"}
      >
        {!flat && <Plus className="h-3.5 w-3.5" />} Adicionar
      </button>
    </motion.article>
  );
}
