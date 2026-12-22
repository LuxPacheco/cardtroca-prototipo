"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { searchCards } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import type { SearchResult } from "@/lib/market/types";

export function Liga() {
  const [rows, setRows] = useState<SearchResult[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => {
    searchCards({ q, maxDistance: 5000 }).then((r) => setRows([...r].sort((a, b) => b.minPrice - a.minPrice)));
  }, [q]);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-lg border border-ds-border bg-ds-surface px-4 py-2.5">
        <Search className="h-4 w-4 text-primary" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome da carta, coleção ou número" className="flex-1 bg-transparent text-sm outline-none" aria-label="Buscar" />
        <span className="text-xs text-ds-text-tertiary">{rows.length} cartas</span>
      </div>
      <div className="overflow-x-auto rounded-lg border border-ds-border bg-ds-surface">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-ds-bg-tertiary text-left text-xs uppercase tracking-wide text-ds-text-secondary">
            <tr><th className="px-3 py-2">Carta</th><th className="px-3 py-2">Coleção</th><th className="px-3 py-2">Nº</th><th className="px-3 py-2 text-right">Mín.</th><th className="px-3 py-2 text-right">Mercado</th><th className="px-3 py-2 text-right">Lojas</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.card.id} className="border-t border-ds-border transition-colors hover:bg-primary/5">
                <td className="px-3 py-2 font-semibold"><Link href={`/marketplace/carta/${r.card.id}`} className="hover:text-primary">{r.card.name}</Link></td>
                <td className="px-3 py-2 text-ds-text-secondary">{r.card.setName}</td>
                <td className="px-3 py-2 text-ds-text-secondary">{r.card.number}</td>
                <td className="px-3 py-2 text-right font-bold text-primary">{brl(r.minPrice)}</td>
                <td className="px-3 py-2 text-right">{brl(r.card.marketPrice)}</td>
                <td className="px-3 py-2 text-right">{r.offers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
