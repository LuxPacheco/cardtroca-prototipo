"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LocateFixed, Minus, Plus, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MarketZone } from "@/lib/market/types";

const TILE = 256;
const MIN_ZOOM = 3;
const MAX_ZOOM = 16;
const CLUSTER_PX = 56;

const worldX = (lng: number, z: number) => ((lng + 180) / 360) * TILE * 2 ** z;
const worldY = (lat: number, z: number) => {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * TILE * 2 ** z;
};
const lngAt = (x: number, z: number) => (x / (TILE * 2 ** z)) * 360 - 180;
const latAt = (y: number, z: number) => {
  const n = Math.PI - (2 * Math.PI * y) / (TILE * 2 ** z);
  return (180 / Math.PI) * Math.atan(Math.sinh(n));
};

interface Cluster {
  zones: MarketZone[];
  members: number;
  lat: number;
  lng: number;
}

function cluster(zones: MarketZone[], zoom: number): Cluster[] {
  const order = [...zones].sort((a, b) => b.memberCount - a.memberCount);
  const pts = order.map((z) => [worldX(z.lng, zoom), worldY(z.lat, zoom)]);
  const taken = order.map(() => false);
  const out: Cluster[] = [];
  order.forEach((z, i) => {
    if (taken[i]) return;
    taken[i] = true;
    const group = [z];
    for (let j = i + 1; j < order.length; j++) {
      if (taken[j]) continue;
      const dx = pts[i][0] - pts[j][0];
      const dy = pts[i][1] - pts[j][1];
      if (dx * dx + dy * dy < CLUSTER_PX * CLUSTER_PX) {
        taken[j] = true;
        group.push(order[j]);
      }
    }
    const members = group.reduce((n, g) => n + g.memberCount, 0);
    out.push({
      zones: group,
      members,
      lat: group.reduce((s, g) => s + g.lat * g.memberCount, 0) / members,
      lng: group.reduce((s, g) => s + g.lng * g.memberCount, 0) / members,
    });
  });
  return out;
}

export function OsmMap({
  zones,
  user,
  ringKm,
  selectedZone,
  onSelectZone,
}: {
  zones: MarketZone[];
  user: { lat: number; lng: number };
  ringKm: number;
  selectedZone: string | null;
  onSelectZone: (id: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(9);
  const [center, setCenter] = useState({ lat: user.lat, lng: user.lng });
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const fit = useCallback(() => {
    if (!size.w || !size.h) return;
    const radiusPx = 0.36 * Math.min(size.w, size.h);
    const mpp = (ringKm * 1000) / radiusPx;
    const z = Math.log2((156543.03392 * Math.cos((user.lat * Math.PI) / 180)) / mpp);
    setZoom(Math.max(MIN_ZOOM, Math.min(14, z)));
    setCenter({ lat: user.lat, lng: user.lng });
  }, [ringKm, size.w, size.h, user.lat, user.lng]);

  useEffect(() => {
    fit();
  }, [fit]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z - Math.sign(e.deltaY) * 0.5)));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const cx = worldX(center.lng, zoom);
  const cy = worldY(center.lat, zoom);
  const originX = cx - size.w / 2;
  const originY = cy - size.h / 2;
  const toScreen = (lat: number, lng: number) => ({ x: worldX(lng, zoom) - originX, y: worldY(lat, zoom) - originY });

  const tiles = useMemo(() => {
    if (!size.w) return [];
    const tz = Math.floor(zoom);
    const scale = 2 ** (zoom - tz);
    const ts = TILE * scale;
    const n = 2 ** tz;
    const x0 = Math.floor(originX / ts);
    const x1 = Math.floor((originX + size.w) / ts);
    const y0 = Math.max(0, Math.floor(originY / ts));
    const y1 = Math.min(n - 1, Math.floor((originY + size.h) / ts));
    const out: { key: string; src: string; left: number; top: number; size: number }[] = [];
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        const wx = ((x % n) + n) % n;
        out.push({ key: `${tz}/${x}/${y}`, src: `https://tile.openstreetmap.org/${tz}/${wx}/${y}.png`, left: x * ts - originX, top: y * ts - originY, size: ts });
      }
    }
    return out;
  }, [zoom, originX, originY, size.w, size.h]);

  const clusters = useMemo(() => cluster(zones, zoom), [zones, zoom]);
  const me = toScreen(user.lat, user.lng);
  const mpp = (156543.03392 * Math.cos((user.lat * Math.PI) / 180)) / 2 ** zoom;
  const ringPx = (ringKm * 1000) / mpp;

  const zoomInto = (c: Cluster) => {
    setCenter({ lat: c.lat, lng: c.lng });
    setZoom((z) => Math.min(MAX_ZOOM, z + 2));
  };

  return (
    <div
      ref={box}
      className="relative h-full min-h-[22rem] touch-none select-none overflow-hidden rounded-3xl border border-ds-border bg-[#e8e6e0] cursor-grab active:cursor-grabbing"
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        const dy = e.clientY - drag.current.y;
        drag.current = { x: e.clientX, y: e.clientY };
        setCenter({ lat: latAt(cy - dy, zoom), lng: lngAt(cx - dx, zoom) });
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      {tiles.map((t) => (
        <div key={t.key} className="pointer-events-none absolute max-w-none bg-cover" style={{ left: t.left, top: t.top, width: t.size + 0.5, height: t.size + 0.5, backgroundImage: `url(${t.src})` }} />
      ))}

      {ringKm < 1500 && (
        <div
          className="pointer-events-none absolute rounded-full border-[1.5px] border-neutral-800/55 bg-neutral-800/10"
          style={{ left: me.x - ringPx, top: me.y - ringPx, width: ringPx * 2, height: ringPx * 2 }}
        />
      )}

      <span className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: me.x, top: me.y }}>
        <span className="absolute inset-0 -m-2 animate-ping2 rounded-full bg-blue-500/30" />
        <span className="relative block h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-500 shadow" />
      </span>

      {clusters.map((c) => {
        const p = toScreen(c.lat, c.lng);
        if (p.x < -80 || p.y < -60 || p.x > size.w + 80 || p.y > size.h + 60) return null;
        const grouped = c.zones.length > 1;
        const active = c.zones.some((z) => z.id === selectedZone);
        return (
          <button
            key={c.zones.map((z) => z.id).join("+")}
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => (grouped ? zoomInto(c) : onSelectZone(c.zones[0].id))}
            aria-label={grouped ? `${c.members} colecionadores em ${c.zones.length} áreas` : `${c.members} colecionadores em ${c.zones[0].city}`}
            className="absolute z-20 flex -translate-x-1/2 -translate-y-full flex-col items-center"
            style={{ left: p.x, top: p.y }}
          >
            <span className={cn("flex h-7 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold shadow-md transition-transform", grouped ? "border-[1.5px] border-white bg-neutral-900 text-white" : "bg-white text-neutral-900", active && "scale-110 ring-2 ring-accent")}>
              <Users className="h-3.5 w-3.5" /> {c.members}
            </span>
            <span className={cn("-mt-1 h-[7px] w-[7px] rotate-45", grouped ? "bg-neutral-900" : "bg-white")} />
          </button>
        );
      })}

      <p className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg bg-black/55 px-2.5 py-1 text-[11px] text-white">Áreas aproximadas de colecionadores</p>

      <div className="absolute right-3 top-3 z-30 flex flex-col overflow-hidden rounded-xl bg-white shadow-md" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Aproximar" onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 1))} className="p-2.5 text-neutral-800 hover:bg-neutral-100"><Plus className="h-4 w-4" /></button>
        <button type="button" aria-label="Afastar" onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - 1))} className="border-t border-neutral-200 p-2.5 text-neutral-800 hover:bg-neutral-100"><Minus className="h-4 w-4" /></button>
      </div>
      <button type="button" aria-label="Centralizar na minha localização" onPointerDown={(e) => e.stopPropagation()} onClick={fit} className="absolute bottom-6 right-3 z-30 rounded-full bg-neutral-900 p-3 text-white shadow-md hover:bg-neutral-700">
        <LocateFixed className="h-4 w-4" />
      </button>
      <p className="pointer-events-none absolute bottom-1 left-2 z-30 rounded bg-white/80 px-1.5 text-[10px] text-neutral-700">© OpenStreetMap contributors</p>
    </div>
  );
}
