"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { CardArt } from "@/components/market/CardArt";
import { useMarket } from "@/components/market/MarketProvider";
import { FREE_SHIPPING_FROM, getListings, quote } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import type { ListingWithCard, Quote } from "@/lib/market/types";

export default function CartPage() {
  const { cart, setQty, remove, user, ready } = useMarket();
  const [rows, setRows] = useState<ListingWithCard[]>([]);
  const [q, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    if (!ready) return;
    getListings(cart.map((l) => l.listingId)).then(setRows);
    quote(cart).then(setQuote);
  }, [cart, ready]);

  const groups = Object.values(
    cart.reduce<Record<string, { seller: ListingWithCard["seller"]; lines: { line: (typeof cart)[number]; l: ListingWithCard }[] }>>((m, line) => {
      const l = rows.find((r) => r.id === line.listingId);
      if (!l) return m;
      (m[l.sellerId] ??= { seller: l.seller, lines: [] }).lines.push({ line, l });
      return m;
    }, {}),
  );

  if (ready && cart.length === 0)
    return (
      <div className="mx-auto max-w-md px-4 py-28 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-ds-text-tertiary" />
        <h1 className="mt-4 text-xl font-bold">Seu carrinho está vazio</h1>
        <p className="mt-1 text-sm text-ds-text-secondary">Você pode montar o carrinho sem entrar na conta.</p>
        <Link href="/marketplace" className="mt-6 inline-block rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white">Explorar cartas</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold">Carrinho</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          {groups.map((g) => {
            const sub = g.lines.reduce((t, x) => t + x.l.price * x.line.quantity, 0);
            const free = sub >= FREE_SHIPPING_FROM;
            return (
              <section key={g.seller.id} className="overflow-hidden rounded-2xl border border-ds-border bg-ds-surface">
                <header className="flex items-center justify-between bg-ds-bg-tertiary px-4 py-3">
                  <p className="font-semibold">{g.seller.name} <span className="text-xs font-normal text-ds-text-secondary">· {g.seller.city}/{g.seller.state}</span></p>
                  <p className="font-bold text-primary">{brl(sub)}</p>
                </header>
                <ul className="divide-y divide-ds-border">
                  <AnimatePresence initial={false}>
                    {g.lines.map(({ line, l }) => (
                      <motion.li key={line.listingId} layout exit={{ opacity: 0, x: -40, height: 0 }} className="flex items-center gap-4 p-3">
                        <div className="w-14 shrink-0"><CardArt card={l.card} tilt={false} /></div>
                        <div className="min-w-0 flex-1">
                          <Link href={`/marketplace/carta/${l.cardId}?anuncio=${l.id}`} className="block truncate font-semibold hover:text-primary">{l.card.name}</Link>
                          <p className="truncate text-xs text-ds-text-secondary">{l.condition} · {l.language}</p>
                          <div className="mt-2 inline-flex items-center rounded-full border border-ds-border">
                            <button type="button" aria-label="Diminuir" onClick={() => setQty(line.listingId, line.quantity - 1)} className="p-1.5"><Minus className="h-3.5 w-3.5" /></button>
                            <span className="w-7 text-center text-sm font-semibold">{line.quantity}</span>
                            <button type="button" aria-label="Aumentar" disabled={line.quantity >= l.quantity} onClick={() => setQty(line.listingId, line.quantity + 1)} className="p-1.5 disabled:opacity-30"><Plus className="h-3.5 w-3.5" /></button>
                          </div>
                        </div>
                        <p className="font-bold text-primary">{brl(l.price * line.quantity)}</p>
                        <button type="button" aria-label="Remover" onClick={() => remove(line.listingId)} className="rounded-full p-2 text-ds-text-tertiary hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <footer className="px-4 py-3">
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium">
                    <Truck className="h-3.5 w-3.5 text-primary" />
                    {free ? "Frete grátis desbloqueado" : `Falta ${brl(FREE_SHIPPING_FROM - sub)} para frete grátis deste vendedor`}
                  </p>
                  <div className="h-2 overflow-hidden rounded-full bg-ds-bg-tertiary">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700" style={{ width: `${Math.min(100, (sub / FREE_SHIPPING_FROM) * 100)}%` }} />
                  </div>
                </footer>
              </section>
            );
          })}
        </div>
        <aside className="h-fit space-y-3 rounded-2xl border border-ds-border bg-ds-surface p-5 lg:sticky lg:top-24">
          <h2 className="font-bold">Resumo</h2>
          {q && (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ds-text-secondary">Subtotal</dt><dd>{brl(q.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ds-text-secondary">Frete ({q.sellers} {q.sellers === 1 ? "vendedor" : "vendedores"})</dt><dd>{q.shipping === 0 ? "Grátis" : brl(q.shipping)}</dd></div>
              <div className="flex justify-between"><dt className="text-ds-text-secondary">Taxa de proteção</dt><dd>{brl(q.fee)}</dd></div>
              <div className="flex justify-between border-t border-ds-border pt-3 text-base font-bold"><dt>Total</dt><dd className="text-primary">{brl(q.total)}</dd></div>
            </dl>
          )}
          <Link href={user ? "/marketplace/checkout" : "/marketplace/entrar?next=/marketplace/checkout"} className="block rounded-full bg-primary py-3 text-center text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95">
            {user ? "Finalizar compra" : "Entrar para finalizar"}
          </Link>
          {!user && <p className="text-center text-xs text-ds-text-tertiary">Seu carrinho fica salvo. Só pedimos login no pagamento.</p>}
        </aside>
      </div>
    </div>
  );
}
