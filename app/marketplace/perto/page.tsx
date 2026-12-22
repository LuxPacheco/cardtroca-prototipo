"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Map as MapIcon, Repeat, ShieldCheck, Star } from "lucide-react";
import { OsmMap } from "@/components/market/OsmMap";
import { getZones, searchListings } from "@/lib/market/api";
import { brl, km, profileHref } from "@/lib/market/format";
import type { ListingWithCard, MarketZone, OrderBy } from "@/lib/market/types";

const distances = [5, 25, 50, 100] as const;
const orders = [["distance", "Mais próximos"], ["price_asc", "Menor preço"], ["reputation", "Melhor avaliação"]] as const;

export default function NearbyPage() {
  const [maxKm, setMaxKm] = useState<number>(100);
  const [order, setOrder] = useState<OrderBy>("distance");
  const [rows, setRows] = useState<ListingWithCard[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [zoneData, setZoneData] = useState<{ zones: MarketZone[]; user: { lat: number; lng: number } } | null>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    getZones().then(setZoneData);
  }, []);

  useEffect(() => {
    let live = true;
    setRows(null);
    searchListings({ maxDistance: maxKm, orderBy: order }).then((r) => live && setRows(r));
    return () => {
      live = false;
    };
  }, [maxKm, order]);

  const groups = useMemo(() => {
    const m = new Map<string, { seller: ListingWithCard["seller"]; km: number; items: ListingWithCard[] }>();
    for (const l of rows ?? []) {
      const g = m.get(l.sellerId) ?? { seller: l.seller, km: l.distanceKm, items: [] };
      g.items.push(l);
      m.set(l.sellerId, g);
    }
    return Array.from(m.values());
  }, [rows]);

  const pick = (id: string | null) => {
    setSel(id);
    if (id) refs.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${on ? "border-primary bg-primary text-white" : "border-ds-border bg-ds-surface hover:border-primary"}`;

  return (
    <div className="mx-auto max-w-[96rem] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold"><MapIcon className="h-6 w-6 text-primary" /> Por perto</h1>
          <p className="mt-1 text-sm text-ds-text-secondary">{rows ? `${rows.length} ofertas de ${groups.length} vendedores até ${maxKm} km` : "Buscando vendedores…"}</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Distância">
            {distances.map((d) => <button key={d} type="button" aria-pressed={maxKm === d} onClick={() => setMaxKm(d)} className={chip(maxKm === d)}>{d} km</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ordenar por">
            {orders.map(([v, l]) => <button key={v} type="button" aria-pressed={order === v} onClick={() => setOrder(v)} className={chip(order === v)}>{l}</button>)}
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="h-[22rem] lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)] lg:self-start">
          {zoneData ? (
            <OsmMap
              zones={zoneData.zones}
              user={zoneData.user}
              ringKm={maxKm}
              selectedZone={zoneData.zones.find((z) => sel && z.sellerIds.includes(sel))?.id ?? null}
              onSelectZone={(id) => {
                const first = zoneData.zones.find((z) => z.id === id)?.sellerIds.find((sid) => groups.some((g) => g.seller.id === sid));
                pick(first ?? null);
              }}
            />
          ) : (
            <div className="h-full min-h-[22rem] animate-pulse rounded-3xl bg-ds-bg-tertiary" />
          )}
        </div>
        <div className="space-y-4">
          {rows === null && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-ds-bg-tertiary" />)}
          {rows && groups.length === 0 && (
            <div className="rounded-3xl border border-dashed border-ds-border p-12 text-center">
              <p className="font-semibold">Nenhum vendedor nesse raio</p>
              <button type="button" onClick={() => setMaxKm(100)} className="mt-2 text-sm font-semibold text-primary">Ampliar para 100 km</button>
            </div>
          )}
          {groups.map((g, i) => (
            <motion.section
              key={g.seller.id}
              ref={(el) => { refs.current[g.seller.id] = el; }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 6) * 0.05 }}
              onMouseEnter={() => setSel(g.seller.id)}
              onMouseLeave={() => setSel(null)}
              className={`rounded-2xl border bg-ds-surface p-4 transition-all ${sel === g.seller.id ? "border-accent shadow-elevation-3" : "border-ds-border"}`}
            >
              <Link href={profileHref(g.seller.id)} aria-label={`Ver perfil de ${g.seller.name}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl transition-colors hover:text-primary">
                <div>
                  <p className="flex items-center gap-1.5 font-semibold">{g.seller.name}{g.seller.verified && <ShieldCheck className="h-4 w-4 text-primary" aria-label="Verificado" />}</p>
                  <p className="mt-0.5 flex items-center gap-3 text-xs text-ds-text-secondary">
                    <span>{g.seller.city}/{g.seller.state}</span>
                    <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-accent text-accent" />{g.seller.rating} ({g.seller.reviews})</span>
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{km(g.km)}</span>
              </Link>
              <ul className="mt-3 divide-y divide-ds-border text-sm">
                {g.items.slice(0, 4).map((l) => (
                  <li key={l.id}>
                    <Link href={`/marketplace/carta/${l.cardId}?anuncio=${l.id}`} className="flex items-center justify-between gap-3 py-2 hover:text-primary">
                      <span className="min-w-0 truncate"><b>{l.card.name}</b> <span className="text-xs text-ds-text-secondary">· {l.condition} · {l.language}</span>{l.acceptsTrade && <Repeat className="ml-1.5 inline h-3 w-3 text-accent" aria-label="Aceita troca" />}</span>
                      <b className="shrink-0 text-primary">{brl(l.price)}</b>
                    </Link>
                  </li>
                ))}
              </ul>
              {g.items.length > 4 && <p className="mt-1 text-xs text-ds-text-tertiary">+{g.items.length - 4} cartas deste vendedor</p>}
            </motion.section>
          ))}
        </div>
      </div>
    </div>
  );
}
