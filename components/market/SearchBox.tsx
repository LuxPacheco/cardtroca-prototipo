"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ScanLine } from "lucide-react";
import { ScanInApp } from "./ScanInApp";
import { suggest } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import { cn } from "@/lib/utils";
import type { SuggestItem } from "@/lib/market/types";

export function SearchBox({ large = false, initial = "", square = false, onDark = false }: { large?: boolean; initial?: string; square?: boolean; onDark?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [items, setItems] = useState<SuggestItem[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [scan, setScan] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    suggest(q).then((r) => live && (setItems(r), setActive(-1)));
    return () => {
      live = false;
    };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (term: string) => {
    setOpen(false);
    router.push(`/marketplace/busca?q=${encodeURIComponent(term)}`);
  };

  return (
    <div ref={box} className="relative w-full">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && items[active]) router.push(`/marketplace/carta/${items[active].card.id}`);
          else go(q);
        }}
        className={cn(
          "flex items-center gap-3 border transition-all",
          square
            ? "rounded-lg border-ds-text-primary/25 bg-ds-surface focus-within:border-ds-text-primary"
            : "rounded-full border-ds-border bg-ds-surface shadow-elevation-2 focus-within:border-primary focus-within:shadow-primary-glow",
          onDark && "!border-transparent !bg-white !text-neutral-900",
          large ? "px-6 py-4 sm:py-5" : "px-4 py-2.5",
        )}
      >
        <Search className={cn("shrink-0 text-primary", large ? "h-6 w-6" : "h-4 w-4")} />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") (e.preventDefault(), setActive((a) => Math.min(a + 1, items.length - 1)));
            if (e.key === "ArrowUp") (e.preventDefault(), setActive((a) => Math.max(a - 1, -1)));
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder={large ? "Busque por carta, coleção ou número… ex: Charizard ex" : "Buscar cartas"}
          aria-label="Buscar cartas"
          className={cn("min-w-0 flex-1 bg-transparent outline-none placeholder:text-ds-text-tertiary", large ? "text-base sm:text-lg" : "text-sm")}
        />
        <button type="button" onClick={() => setScan(true)} aria-label="Escanear carta com a câmera" title="Escanear carta" className="rounded-full p-2 text-ds-text-tertiary transition-colors hover:bg-ds-bg-tertiary hover:text-primary">
          <ScanLine className={large ? "h-5 w-5" : "h-4 w-4"} />
        </button>
        <button type="submit" className={cn(square ? "rounded-md" : "rounded-full", "bg-primary font-semibold text-white transition-all hover:bg-primary-600 active:scale-95", large ? "px-6 py-2.5 text-sm sm:px-8" : "px-4 py-1.5 text-xs")}>
          Buscar
        </button>
      </form>
      {open && items.length > 0 && (
        <ul role="listbox" className="absolute left-0 right-0 top-full z-40 mt-2 animate-scale-in overflow-hidden rounded-2xl border border-ds-border bg-ds-surface shadow-elevation-4">
          {items.map(({ card: c, listed }, i) => (
            <li key={c.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => router.push(`/marketplace/carta/${c.id}`)}
                className={cn("flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-sm", i === active ? "bg-primary/10" : "hover:bg-ds-bg-secondary", !listed && "text-ds-text-secondary")}
              >
                <span className="min-w-0">
                  <span className={cn("block truncate font-semibold", !listed && "text-ds-text-secondary")}>{c.name}</span>
                  <span className="block truncate text-xs text-ds-text-secondary">{c.setName} · {c.number}</span>
                </span>
                {listed ? (
                  <span className="shrink-0 font-semibold text-primary">{brl(c.marketPrice)}</span>
                ) : (
                  <span className="shrink-0 rounded-full bg-ds-bg-tertiary px-2.5 py-1 text-[11px] font-semibold text-ds-text-secondary">Sem anúncios</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      <ScanInApp open={scan} onClose={() => setScan(false)} />
    </div>
  );
}
