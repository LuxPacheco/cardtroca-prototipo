"use client";

import { useEffect, useState } from "react";
import { Gavel, Repeat } from "lucide-react";
import { CardArt } from "../CardArt";
import { useMarket } from "../MarketProvider";
import { getFeatured } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import type { ListingWithCard } from "@/lib/market/types";

const fmt = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function Leilao() {
  const { notify } = useMarket();
  const [rows, setRows] = useState<ListingWithCard[]>([]);
  const [now, setNow] = useState(0);
  const [bids, setBids] = useState<Record<string, number>>({});
  useEffect(() => {
    getFeatured().then((r) => setRows(r.slice(0, 6)));
    const t = setInterval(() => setNow((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((l, i) => {
        const left = Math.max(0, 3600 * (i + 1) + 1234 * i - now);
        const bid = bids[l.id] ?? Math.round(l.price * 0.8);
        return (
          <article key={l.id} className="flex gap-4 rounded-2xl border border-ds-border bg-ds-surface p-4">
            <div className="w-24 shrink-0"><CardArt card={l.card} tilt={false} /></div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold">{l.card.name}</h3>
              <p className={`mt-1 font-mono text-sm font-bold ${left < 3700 ? "text-red-500" : "text-accent"}`}>{fmt(left)}</p>
              <p className="mt-1 text-xs text-ds-text-secondary">Lance atual</p>
              <p className="text-lg font-bold text-primary">{brl(bid)}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => { setBids((b) => ({ ...b, [l.id]: bid + 10 })); notify("Lance registrado"); }} className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white active:scale-95"><Gavel className="h-3.5 w-3.5" />+R$ 10</button>
                {l.acceptsTrade && <button type="button" onClick={() => notify("Proposta de troca enviada")} className="inline-flex items-center gap-1 rounded-full border border-ds-border px-3 py-1.5 text-xs font-semibold"><Repeat className="h-3.5 w-3.5" />Trocar</button>}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
