"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, ImageOff, Search } from "lucide-react";
import { CardArt } from "@/components/market/CardArt";
import { useMarket } from "@/components/market/MarketProvider";
import { createListing, getCard, searchCatalog } from "@/lib/market/api";
import { brl } from "@/lib/market/format";
import type { Condition, MarketCard, SuggestItem } from "@/lib/market/types";

const conditions: Condition[] = ["M", "NM", "SP", "MP", "HP", "D"];
const languages = ["PT", "EN", "JP"] as const;

function Picker({ initial }: { initial: string }) {
  const [q, setQ] = useState(initial);
  const [items, setItems] = useState<SuggestItem[] | null>(null);

  useEffect(() => {
    let live = true;
    searchCatalog(q).then((r) => live && setItems(r));
    return () => {
      live = false;
    };
  }, [q]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold">Anunciar uma carta</h1>
      <p className="mt-1 text-sm text-ds-text-secondary">Escolha a carta no catálogo CardTroca, o mesmo do app.</p>
      <label className="mt-6 flex items-center gap-3 rounded-full border border-ds-border bg-ds-surface px-5 py-3 focus-within:border-primary">
        <Search className="h-4 w-4 text-primary" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, coleção ou número" aria-label="Buscar no catálogo" className="min-w-0 flex-1 bg-transparent text-sm outline-none" autoFocus />
      </label>
      {items && items.length === 0 && <p className="mt-8 rounded-2xl border border-dashed border-ds-border p-8 text-center text-sm text-ds-text-secondary">Essa carta não está no catálogo ainda.</p>}
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {items?.map(({ card, listed }) => (
          <li key={card.id}>
            <Link href={`/marketplace/anunciar?carta=${card.id}`} className="block rounded-2xl border border-ds-border bg-ds-surface p-3 transition-all hover:border-primary/40 hover:shadow-elevation-2">
              <CardArt card={card} tilt={false} muted={!listed} className={listed ? "" : "opacity-70"} />
              <p className="mt-2 truncate text-sm font-semibold">{card.name}</p>
              <p className="truncate text-xs text-ds-text-secondary">{card.setName} · {card.number}</p>
              {!listed && <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-ds-text-secondary"><ImageOff className="h-3 w-3" /> Sem anúncios</p>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Form({ id }: { id: string }) {
  const { user, ready, notify } = useMarket();
  const [card, setCard] = useState<MarketCard | null | undefined>(undefined);
  const [condition, setCondition] = useState<Condition>("NM");
  const [language, setLanguage] = useState<(typeof languages)[number]>("PT");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [trade, setTrade] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    getCard(id).then((r) => {
      setCard(r?.card ?? null);
      if (r) setPrice(String(r.card.marketPrice).replace(".", ","));
    });
  }, [id]);

  if (card === undefined || !ready) return <div className="mx-auto h-96 max-w-3xl animate-pulse px-4 py-10"><div className="h-full rounded-3xl bg-ds-bg-tertiary" /></div>;
  if (card === null) return <div className="py-32 text-center"><p className="font-semibold">Carta não encontrada</p><Link href="/marketplace/anunciar" className="text-sm text-primary">Escolher outra carta</Link></div>;

  if (!user)
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto w-40"><CardArt card={card} tilt={false} /></div>
        <h1 className="mt-6 text-xl font-bold">Entre para anunciar {card.name}</h1>
        <p className="mt-1 text-sm text-ds-text-secondary">Para vender é preciso ter conta, com endereço e conta para receber.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href={`/marketplace/entrar?next=${encodeURIComponent(`/marketplace/anunciar?carta=${card.id}`)}`} className="rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white">Entrar</Link>
          <Link href={`/marketplace/cadastro?next=${encodeURIComponent(`/marketplace/anunciar?carta=${card.id}`)}`} className="rounded-full border border-ds-border px-7 py-3 text-sm font-semibold hover:border-primary">Criar conta</Link>
        </div>
      </div>
    );

  if (done)
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-md px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
        <h1 className="mt-4 text-xl font-bold">Anúncio publicado</h1>
        <p className="mt-1 text-sm text-ds-text-secondary">{card.name} já aparece na busca e na página da carta.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href={`/marketplace/carta/${card.id}`} className="rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white">Ver a carta</Link>
          <Link href="/marketplace/anunciar" className="rounded-full border border-ds-border px-7 py-3 text-sm font-semibold hover:border-primary">Anunciar outra</Link>
        </div>
      </motion.div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = Number(price.replace(/\./g, "").replace(",", "."));
    if (!(value > 0)) return setError("Informe o preço do anúncio");
    if (!(Number(quantity) >= 1)) return setError("Informe a quantidade");
    setBusy(true);
    try {
      await createListing({ cardId: card.id, condition, language, quantity: Number(quantity), price: value, acceptsTrade: trade }, user);
      notify("Anúncio publicado");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível publicar");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="mb-6 text-sm text-ds-text-secondary"><Link href="/marketplace/anunciar" className="hover:text-primary">Anunciar</Link> / <span className="text-ds-text-primary">{card.name}</span></nav>
      <div className="grid gap-10 md:grid-cols-[16rem_1fr]">
        <div className="mx-auto w-full max-w-[16rem]"><CardArt card={card} tilt={false} className="shadow-elevation-4" /></div>
        <form onSubmit={submit} className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold">Anunciar {card.name}</h1>
            <p className="text-sm text-ds-text-secondary">{card.setName} · {card.number} · preço de mercado {brl(card.marketPrice)}</p>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Condição</p>
            <div className="flex flex-wrap gap-2">
              {conditions.map((c) => <button key={c} type="button" aria-pressed={condition === c} onClick={() => setCondition(c)} className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${condition === c ? "border-primary bg-primary text-white" : "border-ds-border bg-ds-surface hover:border-primary"}`}>{c}</button>)}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Idioma</p>
            <div className="flex gap-2">
              {languages.map((l) => <button key={l} type="button" aria-pressed={language === l} onClick={() => setLanguage(l)} className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${language === l ? "border-primary bg-primary text-white" : "border-ds-border bg-ds-surface hover:border-primary"}`}>{l}</button>)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Preço (R$)
              <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" className="mt-2 w-full rounded-xl border border-ds-border bg-ds-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-ds-text-primary outline-none focus:border-primary" />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-wide text-ds-text-tertiary">Quantidade
              <input value={quantity} onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="mt-2 w-full rounded-xl border border-ds-border bg-ds-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-ds-text-primary outline-none focus:border-primary" />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={trade} onChange={(e) => setTrade(e.target.checked)} className="h-4 w-4 accent-[#0E9384]" /> Aceito troca</label>
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-full bg-gradient-primary px-7 py-3.5 text-sm font-semibold text-white shadow-primary-glow transition-all active:scale-95 disabled:opacity-60 sm:w-auto">{busy ? "Publicando…" : "Publicar anúncio"}</button>
        </form>
      </div>
    </div>
  );
}

function Screen() {
  const sp = useSearchParams();
  const id = sp.get("carta");
  return id ? <Form id={id} /> : <Picker initial={sp.get("q") ?? ""} />;
}

export default function AnnouncePage() {
  return (
    <Suspense fallback={null}>
      <Screen />
    </Suspense>
  );
}
