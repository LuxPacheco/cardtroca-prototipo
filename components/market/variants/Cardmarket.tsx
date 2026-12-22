"use client";

import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { getListings } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import type { ListingWithCard } from "@/lib/market/types";

const FREE = 300;
const ids = ["l01-1", "l02-3", "l03-1", "l05-2", "l09-1", "l12-3", "l16-2"];

export function Cardmarket() {
  const [rows, setRows] = useState<ListingWithCard[]>([]);
  useEffect(() => {
    getListings(ids).then(setRows);
  }, []);
  const groups = rows.reduce<Record<string, ListingWithCard[]>>((m, l) => ((m[l.sellerId] ??= []).push(l), m), {});
  return (
    <div className="space-y-4">
      {Object.values(groups).map((g) => {
        const sub = g.reduce((s, l) => s + l.price, 0);
        const pct = Math.min(100, (sub / FREE) * 100);
        return (
          <section key={g[0].sellerId} className="overflow-hidden rounded-2xl border border-ds-border bg-ds-surface">
            <header className="flex items-center justify-between bg-ds-bg-tertiary px-4 py-3">
              <p className="font-semibold">{g[0].seller.name} <span className="text-xs font-normal text-ds-text-secondary">· {g[0].seller.city}/{g[0].seller.state}</span></p>
              <p className="font-bold text-primary">{brl(sub)}</p>
            </header>
            <ul className="divide-y divide-ds-border text-sm">
              {g.map((l) => (
                <li key={l.id} className="flex justify-between px-4 py-2.5"><span>{l.card.name} <span className="text-ds-text-secondary">· {l.condition} · {l.language}</span></span><span>{brl(l.price)}</span></li>
              ))}
            </ul>
            <footer className="px-4 py-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium"><Truck className="h-3.5 w-3.5 text-primary" />{sub >= FREE ? "Frete grátis desbloqueado" : `Falta ${brl(FREE - sub)} para frete grátis`}</p>
              <div className="h-2 overflow-hidden rounded-full bg-ds-bg-tertiary"><div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700" style={{ width: `${pct}%` }} /></div>
            </footer>
          </section>
        );
      })}
    </div>
  );
}
