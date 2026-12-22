"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, ImageOff, MapPin, PlusCircle, Repeat, ShieldCheck, ShoppingCart, Star, TrendingDown, TrendingUp } from "lucide-react";
import { CardArt } from "@/components/market/CardArt";
import { useMarket } from "@/components/market/MarketProvider";
import { PriceChart } from "@/components/market/PriceChart";
import { getCard, getCardTrocaHistory } from "@/lib/market/api";
import { brl, km, profileHref } from "@/lib/market/format";
import type { IndexPoint, ListingWithCard, MarketCard } from "@/lib/market/types";

const monthLabel = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(".", "");

export default function CardPage() {
  const { id } = useParams<{ id: string }>();
  const { add, notify } = useMarket();
  const [data, setData] = useState<{ card: MarketCard; offers: ListingWithCard[] } | null | undefined>(undefined);
  const [sort, setSort] = useState<"price" | "near">("price");
  const [wish, setWish] = useState(false);
  const [index, setIndex] = useState<IndexPoint[]>([]);
  const [originId, setOriginId] = useState<string | null>(null);

  useEffect(() => {
    setOriginId(new URLSearchParams(window.location.search).get("anuncio"));
  }, [id]);

  useEffect(() => {
    getCard(id).then(setData);
    getCardTrocaHistory(id).then(setIndex);
  }, [id]);

  if (data === undefined) return <div className="mx-auto h-96 max-w-7xl animate-pulse px-4 py-10"><div className="h-full rounded-3xl bg-ds-bg-tertiary" /></div>;
  if (data === null) return <div className="py-32 text-center"><p className="font-semibold">Carta não encontrada</p><Link href="/marketplace" className="text-sm text-primary">Voltar ao início</Link></div>;

  const { card, offers } = data;
  const trend = index.length >= 2 ? ((index[index.length - 1].avgBrl - index[0].avgBrl) / index[0].avgBrl) * 100 : null;
  const origin = offers.find((o) => o.id === originId) ?? null;
  const others = origin ? offers.filter((o) => o.id !== origin.id) : offers;
  const list = [...others].sort((a, b) => (sort === "price" ? a.price - b.price : a.distanceKm - b.distanceKm));
  const low = offers.length ? Math.min(...offers.map((o) => o.price)) : null;
  const noOffers = offers.length === 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Trilha" className="mb-6 text-sm text-ds-text-secondary">
        <Link href="/marketplace" className="hover:text-primary">Marketplace</Link> / <Link href="/marketplace/busca" className="hover:text-primary">Cartas</Link> / <span className="text-ds-text-primary">{card.name}</span>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[22rem_1fr]">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto w-full max-w-xs lg:sticky lg:top-24 lg:self-start">
          <CardArt card={card} tilt={false} muted={noOffers} className="shadow-elevation-4" />
        </motion.div>
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold">{card.name}</h1>
              <p className="mt-1 text-ds-text-secondary">{card.setName} · {card.number} · {card.rarity}</p>
            </div>
            <button type="button" onClick={() => { setWish(!wish); notify(wish ? "Removida da lista de desejos" : "Salva na lista de desejos"); }} aria-pressed={wish} aria-label="Lista de desejos" className={`rounded-full border p-3 transition-all active:scale-90 ${wish ? "border-red-400 bg-red-50 text-red-500 dark:bg-red-500/10" : "border-ds-border hover:border-primary"}`}>
              <Heart className={`h-5 w-5 ${wish ? "fill-current" : ""}`} />
            </button>
          </div>
          <div className="mt-6 rounded-3xl border border-ds-border bg-ds-surface p-5">
            {origin && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-ds-border pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Anúncio de {origin.seller.name}</p>
                  <p className="text-5xl font-extrabold text-primary">{brl(origin.price)}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ds-text-secondary">
                    <span className="rounded-md bg-ds-bg-tertiary px-2 py-1 font-semibold text-ds-text-primary">{origin.condition}</span>
                    <span className="rounded-md bg-ds-bg-tertiary px-2 py-1 font-semibold text-ds-text-primary">{origin.language}</span>
                    <Link href={profileHref(origin.sellerId)} className="inline-flex items-center gap-1 font-semibold hover:text-primary">
                      {origin.seller.name}
                      {origin.seller.verified && <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-label="Verificado" />}
                    </Link>
                    <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-accent text-accent" />{origin.seller.rating} ({origin.seller.reviews})</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{origin.seller.city}/{origin.seller.state} · {km(origin.distanceKm)}</span>
                  </p>
                </div>
                <button type="button" onClick={() => add(origin.id)} className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-white shadow-primary-glow transition-all hover:bg-primary-600 active:scale-95">
                  <ShoppingCart className="h-5 w-5" /> Comprar
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Preço de mercado</p>
                <p className={`${origin ? "text-3xl" : "text-5xl"} font-extrabold ${origin ? "text-ds-text-primary" : "text-primary"}`}>{brl(card.marketPrice)}</p>
                {trend !== null && (
                  <p className={`mt-1 inline-flex items-center gap-1 text-sm font-semibold ${trend >= 0 ? "text-primary" : "text-red-500"}`}>
                    {trend >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {trend >= 0 ? "+" : ""}{trend.toFixed(1)}% no índice CardTroca
                  </p>
                )}
              </div>
              <dl className="flex gap-6 text-sm">
                <div><dt className="text-xs text-ds-text-secondary">Menor preço</dt><dd className="text-lg font-bold">{low === null ? "—" : brl(low)}</dd></div>
                <div><dt className="text-xs text-ds-text-secondary">Anúncios</dt><dd className="text-lg font-bold">{offers.length}</dd></div>
              </dl>
            </div>
            {index.length >= 2 && (
              <div className="mt-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Índice CardTroca · média mensal das vendas no app</p>
                <PriceChart points={index.map((p) => p.avgBrl)} />
                <div className="mt-1 flex justify-between text-[11px] text-ds-text-secondary">
                  <span>{monthLabel(index[0].periodStart)}</span>
                  <span>{index.reduce((n, p) => n + p.sampleCount, 0)} vendas no período</span>
                  <span>{monthLabel(index[index.length - 1].periodStart)}</span>
                </div>
              </div>
            )}
          </div>
          {noOffers && (
            <div className="mt-8 rounded-3xl border border-dashed border-ds-border bg-ds-bg-secondary p-8 text-center">
              <ImageOff className="mx-auto h-10 w-10 text-ds-text-tertiary" />
              <p className="mt-3 font-semibold">Ninguém anuncia essa carta agora</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-ds-text-secondary">Ela existe no catálogo CardTroca. Tem uma? Anuncie e apareça para quem está procurando.</p>
              <Link href={`/marketplace/anunciar?carta=${card.id}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-primary-glow transition-all hover:bg-primary-600 active:scale-95">
                <PlusCircle className="h-4 w-4" /> Anunciar essa carta
              </Link>
            </div>
          )}
          {!noOffers && <div>
          {origin && <div className="mt-10 border-t-2 border-dashed border-ds-border" />}
          <div className={`mb-3 flex flex-wrap items-center justify-between gap-3 ${origin ? "mt-8" : "mt-10"}`}>
            <h2 className="w-full text-[15px] font-bold sm:w-auto sm:text-lg">{origin ? `Outros vendedores anunciando essa carta · ${others.length}` : "Ofertas de vendedores"}</h2>
            <div className="flex rounded-full border border-ds-border p-1 text-xs font-semibold">
              {([["price", "Preço"], ["near", "Distância"]] as const).map(([v, l]) => (
                <button key={v} type="button" onClick={() => setSort(v)} className={`rounded-full px-3 py-1.5 transition-colors ${sort === v ? "bg-primary text-white" : ""}`}>{l}</button>
              ))}
            </div>
          </div>
          {origin && others.length === 0 && <p className="rounded-2xl border border-dashed border-ds-border p-6 text-center text-sm text-ds-text-secondary">Nenhum outro vendedor anuncia essa carta agora.</p>}
          <ul className="space-y-3">
            {list.map((o, i) => (
              <motion.li key={o.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl border border-ds-border bg-ds-surface p-4 transition-shadow hover:shadow-elevation-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <Link href={profileHref(o.sellerId)} className="truncate hover:text-primary">{o.seller.name}</Link>
                      {o.seller.verified && <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verificado" />}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-ds-text-secondary">
                      <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-accent text-accent" />{o.seller.rating} ({o.seller.reviews})</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{o.seller.city}/{o.seller.state} · {km(o.distanceKm)}</span>
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-xl font-bold text-primary">{brl(o.price)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-md bg-ds-bg-tertiary px-2 py-1">{o.condition}</span>
                    <span className="rounded-md bg-ds-bg-tertiary px-2 py-1">{o.language}</span>
                    {o.acceptsTrade && <span className="inline-flex items-center gap-1 rounded-md bg-accent/15 px-2 py-1 text-accent"><Repeat className="h-3 w-3" />troca</span>}
                  </div>
                  <button type="button" onClick={() => add(o.id)} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95">
                    <ShoppingCart className="h-4 w-4" /> Comprar
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
          </div>}
        </div>
      </div>
    </div>
  );
}
