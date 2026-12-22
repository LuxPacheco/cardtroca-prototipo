"use client";

import { useEffect, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { CardArt } from "../CardArt";
import { useMarket } from "../MarketProvider";
import { getCard, searchCards } from "@/lib/market/api";
import { brl, km } from "@/lib/market/format";
import type { ListingWithCard, MarketCard, SearchResult } from "@/lib/market/types";

const series = (base: number) => Array.from({ length: 30 }, (_, i) => base * (0.82 + 0.18 * (i / 29) + Math.sin(i * 0.9) * 0.04));

export function Tcgplayer() {
  const { add } = useMarket();
  const [data, setData] = useState<{ card: MarketCard; offers: ListingWithCard[] } | null>(null);
  const [movers, setMovers] = useState<SearchResult[]>([]);
  useEffect(() => {
    getCard("c01").then(setData);
    searchCards({}).then((r) => setMovers([...r].sort((a, b) => Math.abs(b.card.trend) - Math.abs(a.card.trend)).slice(0, 6)));
  }, []);
  if (!data) return <div className="h-96 animate-pulse rounded-2xl bg-ds-bg-tertiary" />;
  const pts = series(data.card.marketPrice);
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${(i / 29) * 100},${40 - ((p - lo) / (hi - lo)) * 36}`).join(" ");
  return (
    <div className="space-y-6">
      <div className="flex gap-3 overflow-x-auto rounded-xl border border-ds-border bg-ds-surface p-3 text-xs">
        <span className="shrink-0 font-bold uppercase tracking-wide text-ds-text-tertiary">Mercado</span>
        {movers.map((m) => (
          <span key={m.card.id} className="inline-flex shrink-0 items-center gap-1.5">
            {m.card.name}
            <b className={m.card.trend >= 0 ? "text-primary" : "text-red-500"}>
              {m.card.trend >= 0 ? <TrendingUp className="inline h-3 w-3" /> : <TrendingDown className="inline h-3 w-3" />} {m.card.trend.toFixed(1)}%
            </b>
          </span>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
        <CardArt card={data.card} tilt={false} />
        <div>
          <h3 className="text-2xl font-extrabold">{data.card.name}</h3>
          <p className="text-sm text-ds-text-secondary">{data.card.setName} · {data.card.number}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Preço de mercado</p>
          <p className="text-5xl font-extrabold text-primary">{brl(data.card.marketPrice)}</p>
          <p className="text-sm font-semibold text-primary">+{data.card.trend}% em 30 dias</p>
          <svg viewBox="0 0 100 44" className="mt-3 h-32 w-full" preserveAspectRatio="none" role="img" aria-label="Preço em 30 dias">
            <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-primary)" stopOpacity=".35" /><stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" /></linearGradient></defs>
            <path d={`${path} L100,44 L0,44 Z`} fill="url(#g)" />
            <path d={path} fill="none" stroke="var(--color-primary)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-ds-text-secondary"><tr><th className="py-2">Vendedor</th><th>Cond.</th><th>Dist.</th><th className="text-right">Preço</th><th /></tr></thead>
        <tbody>
          {data.offers.map((o) => (
            <tr key={o.id} className="border-t border-ds-border">
              <td className="py-2.5 font-medium">{o.seller.name}</td><td>{o.condition}</td><td>{km(o.distanceKm)}</td>
              <td className="text-right font-bold text-primary">{brl(o.price)}</td>
              <td className="text-right"><button type="button" onClick={() => add(o.id)} className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white active:scale-95">Adicionar</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
