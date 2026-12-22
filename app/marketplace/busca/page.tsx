"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { MapPin, SlidersHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import { CardArt } from "@/components/market/CardArt";
import { SEARCH_DEFAULT_DISTANCE, getSetNames, searchCards } from "@/lib/market/api";
import { brl, km } from "@/lib/market/format";
import type { Condition, OrderBy, SearchResult } from "@/lib/market/types";

const conditions = ["M", "NM", "SP", "MP", "HP", "D"] as const;
const distances = [5, 25, 50, 100] as const;
const orders = [["distance", "Mais próximos"], ["price_asc", "Menor preço"], ["reputation", "Melhor avaliação"], ["newest", "Mais recentes"]] as const;

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${on ? "border-primary bg-primary text-white" : "border-ds-border bg-ds-surface hover:border-primary"}`}>{children}</button>
  );
}

function Results() {
  const sp = useSearchParams();
  const router = useRouter();
  const [rows, setRows] = useState<SearchResult[] | null>(null);
  const q = sp.get("q") ?? "";
  const condition = sp.get("condition") ?? "";
  const setName = sp.get("set") ?? "";
  const order = (sp.get("order") ?? "distance") as OrderBy;
  const dist = Number(sp.get("dist") ?? SEARCH_DEFAULT_DISTANCE);
  const [sets, setSets] = useState<string[]>([]);

  useEffect(() => {
    getSetNames().then(setSets);
  }, []);

  useEffect(() => {
    let live = true;
    setRows(null);
    searchCards({ q, condition: condition as Condition | "", setName, orderBy: order, maxDistance: dist }).then((r) => live && setRows(r));
    return () => {
      live = false;
    };
  }, [q, condition, setName, order, dist]);

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp.toString());
    if (v) n.set(k, v);
    else n.delete(k);
    router.replace(`/marketplace/busca?${n.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">{q ? <>Resultados para “{q}”</> : "Explorar cartas"}</h1>
      <p className="mt-1 text-sm text-ds-text-secondary">{rows ? `${rows.length} cartas com ofertas até ${dist} km` : "Buscando…"}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start" aria-label="Filtros">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" /> Filtros</span>
            <Link href={q ? `/marketplace/busca?q=${encodeURIComponent(q)}` : "/marketplace/busca"} className="text-xs font-medium text-primary">Limpar</Link>
          </div>
          <Group label="Ordenar por">
            {orders.map(([v, l]) => <Chip key={v} on={order === v} onClick={() => set("order", v === "distance" ? "" : v)}>{l}</Chip>)}
          </Group>
          <Group label="Distância">
            {distances.map((d) => <Chip key={d} on={dist === d} onClick={() => set("dist", d === SEARCH_DEFAULT_DISTANCE ? "" : String(d))}>{d} km</Chip>)}
          </Group>
          <Group label="Condição">
            {conditions.map((c) => <Chip key={c} on={condition === c} onClick={() => set("condition", condition === c ? "" : c)}>{c}</Chip>)}
          </Group>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Coleção
            <select className="mt-2 w-full rounded-xl border border-ds-border bg-ds-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-primary" value={setName} onChange={(e) => set("set", e.target.value)}>
              <option value="">Todas</option>
              {sets.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </aside>
        <div>
          {rows === null ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-ds-bg-tertiary" />)}</div>
          ) : rows.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ds-border p-14 text-center">
              <p className="font-semibold">Nenhuma carta encontrada</p>
              <p className="mt-1 text-sm text-ds-text-secondary">Tente outro nome ou limpe os filtros.</p>
              <Link href="/marketplace/busca" className="mt-4 inline-block text-sm font-semibold text-primary">Limpar filtros</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {rows.map((r, i) => (
                <motion.div key={r.card.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}>
                  <Link href={`/marketplace/carta/${r.card.id}`} className="group block rounded-2xl border border-ds-border bg-ds-surface p-3 shadow-elevation-1 transition-all hover:border-primary/40 hover:shadow-elevation-3">
                    <CardArt card={r.card} />
                    <h3 className="mt-3 truncate text-sm font-semibold">{r.card.name}</h3>
                    <p className="truncate text-xs text-ds-text-secondary">{r.card.setName} · {r.card.number}</p>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-xs text-ds-text-secondary">a partir de</span>
                      <span className="font-bold text-primary">{brl(r.minPrice)}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-ds-text-secondary">
                      <span>{r.offers} ofertas</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{km(r.nearestKm)}</span>
                      <span className={`inline-flex items-center gap-0.5 font-semibold ${r.card.trend >= 0 ? "text-primary" : "text-red-500"}`}>
                        {r.card.trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}{Math.abs(r.card.trend).toFixed(1)}%
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <Results />
    </Suspense>
  );
}
