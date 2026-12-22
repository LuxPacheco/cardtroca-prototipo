"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, QrCode } from "lucide-react";
import { useMarket } from "@/components/market/MarketProvider";
import { createOrder, quote } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import type { Quote } from "@/lib/market/types";

export default function CheckoutPage() {
  const { cart, user, ready, clear } = useMarket();
  const router = useRouter();
  const [q, setQuote] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/marketplace/entrar?next=/marketplace/checkout");
    else if (cart.length === 0 && !order) router.replace("/marketplace/carrinho");
    else if (cart.length) quote(cart).then(setQuote);
  }, [ready, user, cart, order, router]);

  if (order)
    return (
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-md px-4 py-24 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-primary" />
        <h1 className="mt-4 text-2xl font-bold">Pedido {order} criado!</h1>
        <p className="mt-2 text-sm text-ds-text-secondary">O pagamento fica em custódia e só é liberado ao vendedor depois que você confirmar o recebimento.</p>
        <Link href="/marketplace" className="mt-6 inline-block rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white">Continuar comprando</Link>
      </motion.div>
    );

  const field = "w-full rounded-xl border border-ds-border bg-ds-surface px-4 py-3 text-sm outline-none focus:border-primary";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold">Finalizar compra</h1>
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_18rem]">
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const r = await createOrder(cart);
            clear();
            setOrder(r.id);
          }}
        >
          <h2 className="font-semibold">Endereço de entrega</h2>
          <input required className={field} placeholder="CEP" defaultValue="01310-100" aria-label="CEP" />
          <input required className={field} placeholder="Rua e número" defaultValue="Av. Paulista, 1000" aria-label="Endereço" />
          <div className="grid grid-cols-2 gap-3">
            <input required className={field} placeholder="Cidade" defaultValue={user?.city} aria-label="Cidade" />
            <input required className={field} placeholder="UF" defaultValue="SP" aria-label="UF" />
          </div>
          <h2 className="pt-2 font-semibold">Pagamento</h2>
          <div className="flex items-center gap-3 rounded-2xl border-2 border-primary bg-primary/5 p-4">
            <QrCode className="h-6 w-6 text-primary" />
            <div className="text-sm"><p className="font-semibold">Pix</p><p className="text-ds-text-secondary">Aprovação imediata, valor retido em custódia</p></div>
          </div>
          <button disabled={busy || !q} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-semibold text-white disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? "Gerando pedido…" : `Pagar ${q ? brl(q.total) : ""}`}
          </button>
        </form>
        <aside className="h-fit rounded-2xl border border-ds-border bg-ds-surface p-5 text-sm">
          <h2 className="mb-3 font-bold">Resumo</h2>
          {q && (
            <dl className="space-y-2">
              <div className="flex justify-between"><dt className="text-ds-text-secondary">Subtotal</dt><dd>{brl(q.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ds-text-secondary">Frete</dt><dd>{brl(q.shipping)}</dd></div>
              <div className="flex justify-between"><dt className="text-ds-text-secondary">Proteção</dt><dd>{brl(q.fee)}</dd></div>
              <div className="flex justify-between border-t border-ds-border pt-3 font-bold"><dt>Total</dt><dd className="text-primary">{brl(q.total)}</dd></div>
            </dl>
          )}
        </aside>
      </div>
    </div>
  );
}
