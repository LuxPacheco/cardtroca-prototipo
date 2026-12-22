"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { MapPin, ShieldCheck, Star } from "lucide-react";
import { ListingCard } from "@/components/market/ListingCard";
import { getSeller } from "@/lib/market/api";
import { km } from "@/lib/market/format";
import type { ListingWithCard, MarketSeller } from "@/lib/market/types";

export function SellerView() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<{ seller: MarketSeller; items: ListingWithCard[] } | null | undefined>(undefined);

  useEffect(() => {
    getSeller(id).then(setData);
  }, [id]);

  if (data === undefined) return <div className="mx-auto h-96 max-w-5xl animate-pulse px-4 py-10"><div className="h-full rounded-3xl bg-ds-bg-tertiary" /></div>;
  if (data === null) return <div className="py-32 text-center"><p className="font-semibold">Vendedor não encontrado</p><Link href="/marketplace/perto" className="text-sm text-primary">Voltar</Link></div>;

  const { seller, items } = data;
  const distance = items[0]?.distanceKm ?? 9999;
  const stats = [
    { label: "avaliação", value: seller.rating.toString(), icon: true },
    { label: "avaliações", value: seller.reviews.toString() },
    { label: "vendas", value: seller.sales.toString() },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <nav aria-label="Trilha" className="mb-6 text-sm text-ds-text-secondary">
        <Link href="/marketplace" className="hover:text-primary">Marketplace</Link> / <Link href="/marketplace/perto" className="hover:text-primary">Por perto</Link> / <span className="text-ds-text-primary">{seller.name}</span>
      </nav>
      <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-4 rounded-3xl border border-ds-border bg-ds-surface p-6 text-center shadow-elevation-1 sm:flex-row sm:text-left">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary text-3xl font-bold text-white">{seller.name.charAt(0)}</div>
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center justify-center gap-2 text-2xl font-bold sm:justify-start">
            {seller.name}
            {seller.verified && <ShieldCheck className="h-5 w-5 text-primary" aria-label="Verificado" />}
          </h1>
          <p className="mt-1 flex items-center justify-center gap-1 text-sm text-ds-text-secondary sm:justify-start">
            <MapPin className="h-4 w-4" /> {seller.city}/{seller.state} · {km(distance)}
          </p>
        </div>
        <dl className="flex gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <dt className="order-2 text-xs text-ds-text-secondary">{s.label}</dt>
              <dd className="flex items-center justify-center gap-1 text-lg font-bold">
                {s.icon && <Star className="h-4 w-4 fill-accent text-accent" />}
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </motion.section>
      <h2 className="mt-10 text-lg font-bold">À venda · {items.length}</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {items.map((l, i) => <ListingCard key={l.id} listing={l} index={i} />)}
      </div>
    </div>
  );
}
