"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getNearby } from "@/lib/market/api";
import { brl, km } from "@/lib/market/format";
import type { ListingWithCard } from "@/lib/market/types";

const pos: Record<string, [number, number]> = { s1: [30, 28], s2: [62, 44], s3: [44, 60], s5: [60, 62], s6: [76, 36], s4: [20, 84] };

export function Mapa() {
  const [rows, setRows] = useState<ListingWithCard[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    getNearby().then(setRows);
  }, []);
  const sellers = Array.from(new Map(rows.map((r) => [r.sellerId, r.seller])).values());
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_20rem]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ds-border bg-ds-bg-tertiary">
        <svg className="absolute inset-0 h-full w-full text-ds-border-strong" aria-hidden>
          <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="currentColor" strokeWidth=".6" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#grid)" opacity=".6" />
          <path d="M0 220 C 200 160, 300 300, 700 200" stroke="rgb(var(--color-primary-rgb))" strokeOpacity=".25" strokeWidth="14" fill="none" />
        </svg>
        <div className="absolute left-[52%] top-[52%] -translate-x-1/2 -translate-y-1/2"><span className="absolute inset-0 animate-ping2 rounded-full bg-accent/40" /><span className="relative block h-3.5 w-3.5 rounded-full border-2 border-white bg-accent" aria-label="Você" /></div>
        {sellers.map((s) => {
          const [x, y] = pos[s.id] ?? [50, 50];
          const active = sel === s.id;
          return (
            <button key={s.id} type="button" onClick={() => setSel(s.id)} style={{ left: `${x}%`, top: `${y}%` }} aria-label={s.name} className={`absolute -translate-x-1/2 -translate-y-full transition-transform hover:scale-110 ${active ? "scale-125" : ""}`}>
              <MapPin className={`h-8 w-8 drop-shadow ${active ? "fill-accent text-white" : "fill-primary text-white"}`} />
            </button>
          );
        })}
      </div>
      <ul className="max-h-[26rem] space-y-2 overflow-y-auto">
        {rows.map((l) => (
          <li key={l.id}>
            <Link href={`/marketplace/carta/${l.cardId}?anuncio=${l.id}`} onMouseEnter={() => setSel(l.sellerId)} className={`flex items-center justify-between rounded-xl border bg-ds-surface p-3 text-sm transition-colors ${sel === l.sellerId ? "border-accent" : "border-ds-border"}`}>
              <span><b>{l.card.name}</b><br /><span className="text-xs text-ds-text-secondary">{l.seller.name} · {km(l.distanceKm)}</span></span>
              <b className="text-primary">{brl(l.price)}</b>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
