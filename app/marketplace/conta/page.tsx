"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Library, LogOut, TrendingUp } from "lucide-react";
import { CardArt } from "@/components/market/CardArt";
import { useMarket } from "@/components/market/MarketProvider";
import { getCollection } from "@/lib/market/api";
import { brl } from "@/lib/market/format";

type Data = Awaited<ReturnType<typeof getCollection>>;

export default function AccountPage() {
  const { user, ready, signOut } = useMarket();
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<"cards" | "wish">("cards");
  const [album, setAlbum] = useState("");

  useEffect(() => {
    if (user) getCollection().then(setData);
  }, [user]);

  if (!ready) return null;
  if (!user)
    return (
      <div className="mx-auto max-w-md px-4 py-28 text-center">
        <Library className="mx-auto h-14 w-14 text-ds-text-tertiary" />
        <h1 className="mt-4 text-xl font-bold">Entre para ver sua coleção</h1>
        <p className="mt-1 text-sm text-ds-text-secondary">Organize álbuns, lista de desejos e acompanhe o valor das suas cartas.</p>
        <Link href="/marketplace/entrar" className="mt-6 inline-block rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white">Entrar</Link>
      </div>
    );

  const total = data?.entries.reduce((s, e) => s + e.card.marketPrice * e.quantity, 0) ?? 0;
  const albums = Array.from(new Set(data?.entries.map((e) => e.album) ?? []));
  const shown = data?.entries.filter((e) => !album || e.album === album) ?? [];
  const hist = data?.history ?? [];
  const max = Math.max(1, ...hist.map((h) => h.value));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Olá, {user.name}</h1>
          <p className="text-sm text-ds-text-secondary">{user.email} · {user.city}</p>
        </div>
        <button type="button" onClick={signOut} className="inline-flex items-center gap-2 rounded-full border border-ds-border px-4 py-2 text-sm font-medium hover:border-red-400 hover:text-red-500"><LogOut className="h-4 w-4" /> Sair</button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-gradient-primary p-6 text-white shadow-primary-glow">
          <p className="text-sm text-white/80">Valor da coleção</p>
          <p className="mt-1 text-3xl font-extrabold">{brl(total)}</p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs"><TrendingUp className="h-3.5 w-3.5" /> +9,5% em 30 dias</p>
        </div>
        <div className="rounded-2xl border border-ds-border bg-ds-surface p-6 md:col-span-2">
          <p className="mb-3 text-sm font-semibold">Evolução do valor</p>
          <div className="flex h-24 items-end gap-3">
            {hist.map((h, i) => (
              <div key={h.day} className="flex flex-1 flex-col items-center gap-1">
                <motion.div initial={{ height: 0 }} animate={{ height: `${(h.value / max) * 100}%` }} transition={{ delay: i * 0.08, duration: 0.6 }} className="w-full rounded-t-lg bg-gradient-to-t from-primary to-secondary" title={brl(h.value)} />
                <span className="text-[10px] text-ds-text-tertiary">{h.day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border border-ds-border p-1 text-sm font-semibold">
          <button type="button" onClick={() => setTab("cards")} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${tab === "cards" ? "bg-primary text-white" : ""}`}><Library className="h-4 w-4" /> Coleção</button>
          <button type="button" onClick={() => setTab("wish")} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${tab === "wish" ? "bg-primary text-white" : ""}`}><Heart className="h-4 w-4" /> Desejos</button>
        </div>
        {tab === "cards" && (
          <div className="flex flex-wrap gap-2">
            {["", ...albums].map((a) => (
              <button key={a} type="button" onClick={() => setAlbum(a)} className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${album === a ? "border-primary bg-primary/10 text-primary" : "border-ds-border"}`}>{a || "Todos os álbuns"}</button>
            ))}
          </div>
        )}
      </div>

      {!data ? (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-ds-bg-tertiary" />)}</div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {(tab === "cards" ? shown.map((e) => ({ card: e.card, sub: `${e.condition} · ${e.quantity}x · ${e.album}` })) : data.wishlist.map((c) => ({ card: c, sub: "Na lista de desejos" }))).map((it, i) => (
            <motion.div key={it.card.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link href={`/marketplace/carta/${it.card.id}`} className="group block rounded-2xl border border-ds-border bg-ds-surface p-2.5 transition-all hover:border-primary/40 hover:shadow-elevation-3">
                <CardArt card={it.card} />
                <p className="mt-2 truncate text-sm font-semibold">{it.card.name}</p>
                <p className="truncate text-[11px] text-ds-text-secondary">{it.sub}</p>
                <p className="mt-1 text-sm font-bold text-primary">{brl(it.card.marketPrice)}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
