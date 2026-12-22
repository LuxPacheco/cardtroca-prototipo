"use client";

import { MapPin } from "lucide-react";
import type { MarketSeller } from "@/lib/market/types";

const angle: Record<string, number> = { s1: 200, s2: 25, s3: 305, s4: 120, s5: 80, s6: 340 };
const RINGS = 3;

export function NearbyMap({
  sellers,
  distances,
  maxKm,
  selected,
  onSelect,
}: {
  sellers: MarketSeller[];
  distances: Record<string, number>;
  maxKm: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div className="relative h-full min-h-[22rem] overflow-hidden rounded-3xl border border-ds-border bg-ds-bg-tertiary [container-type:size]">
      <svg className="absolute inset-0 h-full w-full text-ds-border-strong" aria-hidden>
        <defs>
          <pattern id="nearby-grid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M44 0H0V44" fill="none" stroke="currentColor" strokeWidth=".6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#nearby-grid)" opacity=".5" />
      </svg>
      <div className="absolute left-1/2 top-1/2 h-[84cqmin] w-[84cqmin] -translate-x-1/2 -translate-y-1/2">
        {Array.from({ length: RINGS }).map((_, i) => {
          const r = ((i + 1) / RINGS) * 100;
          return (
            <div key={i} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/30" style={{ width: `${r}%`, height: `${r}%` }}>
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-ds-bg-tertiary px-1.5 text-[10px] font-medium text-ds-text-tertiary">{Math.round((maxKm * (i + 1)) / RINGS)} km</span>
            </div>
          );
        })}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inset-0 animate-ping2 rounded-full bg-accent/40" />
          <span className="relative block h-4 w-4 rounded-full border-2 border-white bg-accent" aria-label="Você" />
        </div>
        {sellers.map((s) => {
          const d = distances[s.id] ?? maxKm;
          const rad = (angle[s.id] ?? 0) * (Math.PI / 180);
          const r = Math.min(1, d / maxKm) * 50;
          const active = selected === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(active ? null : s.id)}
              aria-label={`${s.name}, ${d} km`}
              aria-pressed={active}
              style={{ left: `${50 + Math.cos(rad) * r}%`, top: `${50 + Math.sin(rad) * r}%` }}
              className={`absolute -translate-x-1/2 -translate-y-full transition-all duration-500 hover:scale-110 ${active ? "z-10 scale-125" : ""}`}
            >
              <MapPin className={`h-9 w-9 drop-shadow-md ${active ? "fill-accent text-white" : "fill-primary text-white"}`} />
              {active && <span className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-ds-surface px-2.5 py-1 text-[11px] font-semibold shadow-elevation-2">{s.name}</span>}
            </button>
          );
        })}
      </div>
      <p className="absolute bottom-3 left-4 rounded-full bg-ds-surface/80 px-3 py-1 text-[11px] text-ds-text-secondary backdrop-blur">Mapa ilustrativo · distâncias reais da lista</p>
    </div>
  );
}
