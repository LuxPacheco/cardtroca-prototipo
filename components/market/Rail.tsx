"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ListingCard } from "./ListingCard";
import type { ListingWithCard } from "@/lib/market/types";

type Item = ListingWithCard & { reason?: string };

export function Rail({ user, id, title, subtitle, href, load, icon }: { user?: string; id: string; title: string; subtitle: string; href: string; load: () => Promise<Item[]>; icon: React.ReactNode }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const loader = useRef(load);
  loader.current = load;
  const key = load.length + id;
  useEffect(() => {
    let live = true;
    loader.current().then((r) => live && setItems(r));
    return () => {
      live = false;
    };
  }, [key]);

  return (
    <section id={id} aria-labelledby={`${id}-t`} className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">{icon}</span>
          <div>
            <h2 id={`${id}-t`} className="text-xl font-bold sm:text-2xl">{title}</h2>
            <p className="text-sm text-ds-text-secondary">{subtitle}</p>
          </div>
        </div>
        <Link href={href} className="group inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">
          Ver todos <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        {items === null
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[22rem] w-44 shrink-0 animate-pulse rounded-2xl bg-ds-bg-tertiary sm:w-52" />)
          : items.map((l, i) => <ListingCard key={l.id} listing={l} index={i} note={l.reason} />)}
      </div>
    </section>
  );
}
