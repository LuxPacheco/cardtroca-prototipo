"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin, Repeat, ShieldCheck, Truck } from "lucide-react";
import { Rail } from "@/components/market/Rail";
import { ListingCard } from "@/components/market/ListingCard";
import { SearchBox } from "@/components/market/SearchBox";
import { getFeatured, getNearby, searchListings } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import type { ListingWithCard } from "@/lib/market/types";

const quick = ["Charizard", "Pikachu", "151", "Base Set", "Umbreon", "Mew ex"];
const q = (t: string) => `/marketplace/busca?q=${encodeURIComponent(t)}`;

export function HeroAtual() {
  return (
    <section className="relative overflow-hidden bg-mesh-light dark:bg-mesh-dark">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 animate-float-slow rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 animate-float-delayed rounded-full bg-accent/15 blur-3xl" />
      <div className="relative mx-auto max-w-4xl px-4 pb-8 pt-10 text-center sm:px-6 sm:pt-14">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
          <ShieldCheck className="h-3.5 w-3.5" /> Pagamento protegido por custódia
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Ache a carta certa,<br /><span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">perto de você.</span>
        </h1>
        <div className="mt-8"><SearchBox large /></div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-ds-text-tertiary">Em alta:</span>
          {quick.map((t) => (
            <Link key={t} href={q(t)} className="rounded-full border border-ds-border bg-ds-surface px-3.5 py-1.5 text-xs font-medium hover:border-primary hover:text-primary">{t}</Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-ds-text-secondary">
          <span className="inline-flex items-center gap-2"><Repeat className="h-4 w-4 text-primary" /> Compra e troca</span>
          <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-primary" /> Envio rastreado</span>
          <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Vendedores na sua região</span>
        </div>
      </div>
    </section>
  );
}

export function HeroEditorial() {
  return (
    <section className="border-b border-ds-border">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pt-20 lg:px-8">
        <p className="text-sm font-medium text-ds-text-secondary">Marketplace de cartas colecionáveis</p>
        <h1 className="mt-3 max-w-3xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">
          Ache a carta certa, <span className="underline decoration-primary decoration-[6px] underline-offset-[10px]">perto de você.</span>
        </h1>
        <div className="mt-10 max-w-3xl"><SearchBox large square /></div>
        <p className="mt-5 text-sm text-ds-text-secondary">
          Mais buscadas:{" "}
          {quick.map((t, i) => (
            <span key={t}>
              <Link href={q(t)} className="font-medium text-ds-text-primary underline underline-offset-4 hover:text-primary">{t}</Link>
              {i < quick.length - 1 && ", "}
            </span>
          ))}
        </p>
        <p className="mt-6 text-sm text-ds-text-secondary">Compra e troca · Envio rastreado · Pagamento protegido por custódia</p>
      </div>
    </section>
  );
}

export function HeroVitrine() {
  const [items, setItems] = useState<ListingWithCard[] | null>(null);
  useEffect(() => {
    getFeatured().then((r) => setItems(r.slice(0, 6)));
  }, []);
  return (
    <section className="border-b border-ds-border">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Ache a carta certa, perto de você.</h1>
          <div className="w-full lg:max-w-xl"><SearchBox square /></div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {items === null
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-lg bg-ds-bg-tertiary" />)
            : items.map((l, i) => <ListingCard key={l.id} listing={l} index={i} flat />)}
        </div>
      </div>
    </section>
  );
}

export function HeroDados() {
  const [stats, setStats] = useState<{ ads: number; sellers: number; low: number } | null>(null);
  useEffect(() => {
    searchListings({ maxDistance: 100 }).then((r) => setStats({ ads: r.length, sellers: new Set(r.map((l) => l.sellerId)).size, low: Math.min(...r.map((l) => l.price)) }));
  }, []);
  const cells = [
    { label: "anúncios até 100 km", value: stats ? String(stats.ads) : "—" },
    { label: "vendedores por perto", value: stats ? String(stats.sellers) : "—" },
    { label: "menor preço hoje", value: stats ? brl(stats.low) : "—" },
  ];
  return (
    <section className="border-b border-ds-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 pt-10 sm:px-6 lg:grid-cols-[1fr_20rem] lg:px-8 lg:pt-14">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Ache a carta certa,<br />perto de você.</h1>
          <div className="mt-8"><SearchBox large square /></div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wide text-ds-text-tertiary">Mais buscadas hoje</h2>
          <ol className="mt-3 divide-y divide-ds-border border-y border-ds-border">
            {quick.map((t, i) => (
              <li key={t}>
                <Link href={q(t)} className="flex items-center gap-4 py-2.5 text-sm font-medium hover:text-primary">
                  <span className="w-5 text-right text-ds-text-tertiary">{i + 1}</span>{t}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <dl className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-ds-border border-t border-ds-border px-0 sm:px-6 lg:px-8">
        {cells.map((c) => (
          <div key={c.label} className="px-4 py-5 sm:px-8 first:sm:pl-0">
            <dd className="text-2xl font-extrabold sm:text-3xl">{c.value}</dd>
            <dt className="mt-0.5 text-xs text-ds-text-secondary sm:text-sm">{c.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function HeroMarca() {
  return (
    <section className="bg-[#0B3B36] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pt-20 lg:px-8">
        <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">Ache a carta certa, perto de você.</h1>
        <div className="mt-10 max-w-3xl"><SearchBox large square onDark /></div>
        <p className="mt-5 text-sm text-white/75">
          Mais buscadas:{" "}
          {quick.map((t, i) => (
            <span key={t}>
              <Link href={q(t)} className="font-medium text-white underline underline-offset-4 hover:text-white/80">{t}</Link>
              {i < quick.length - 1 && ", "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

export function HeroMarcaVitrine({ flat = true }: { flat?: boolean }) {
  const [items, setItems] = useState<ListingWithCard[] | null>(null);
  useEffect(() => {
    getFeatured().then((r) => setItems(r.slice(0, 6)));
  }, []);
  return (
    <section className="bg-[#0B3B36] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">Ache a carta certa, perto de você.</h1>
        <div className="mt-8 max-w-3xl"><SearchBox large onDark /></div>
        <p className="mt-4 text-sm text-white/75">
          Mais buscadas:{" "}
          {quick.map((t, i) => (
            <span key={t}>
              <Link href={q(t)} className="font-medium text-white underline underline-offset-4 hover:text-white/80">{t}</Link>
              {i < quick.length - 1 && ", "}
            </span>
          ))}
        </p>
        <div className="mt-10 flex items-end justify-between border-b border-white/20 pb-3">
          <h2 className="text-lg font-bold">Destaques da semana</h2>
          <Link href="/marketplace/busca" className="text-sm font-semibold text-white/85 hover:text-white">Ver todos</Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {items === null
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-white/10" />)
            : items.map((l, i) => <ListingCard key={l.id} listing={l} index={i} flat={flat} />)}
        </div>
      </div>
    </section>
  );
}

export function QuietRails() {
  return (
    <>
      <Rail flat id="destaques" title="Destaques" subtitle="Cartas mais disputadas da semana" href="/marketplace/busca" load={getFeatured} />
      <Rail flat id="por-perto" title="Por perto" subtitle="Vendedores até 100 km" href="/marketplace/perto" load={getNearby} />
    </>
  );
}


