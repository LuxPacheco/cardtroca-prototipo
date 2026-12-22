"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, MapPin, ShieldCheck, Sparkles, Truck, Repeat } from "lucide-react";
import { SearchBox } from "@/components/market/SearchBox";
import { Rail } from "@/components/market/Rail";
import { useMarket } from "@/components/market/MarketProvider";
import { getFeatured, getNearby, getRecommended, wishlistIds } from "@/lib/market/api";

const quick = ["Charizard", "Pikachu", "151", "Base Set", "Umbreon", "Mew ex"];

export default function MarketplaceHome() {
  const { user } = useMarket();
  return (
    <>
      <section className="relative overflow-hidden bg-mesh-light dark:bg-mesh-dark">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 animate-float-slow rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 animate-float-delayed rounded-full bg-accent/15 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 pb-8 pt-10 text-center sm:px-6 sm:pt-14">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Pagamento protegido por custódia
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.6 }} className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Ache a carta certa,<br /><span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">perto de você.</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.6 }} className="mt-8">
            <SearchBox large />
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-ds-text-tertiary">Em alta:</span>
            {quick.map((t) => (
              <Link key={t} href={`/marketplace/busca?q=${encodeURIComponent(t)}`} className="rounded-full border border-ds-border bg-ds-surface px-3.5 py-1.5 text-xs font-medium transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary">
                {t}
              </Link>
            ))}
          </motion.div>
          <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-ds-text-secondary">
            <span className="inline-flex items-center gap-2"><Repeat className="h-4 w-4 text-primary" /> Compra e troca</span>
            <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-primary" /> Envio rastreado</span>
            <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Vendedores na sua região</span>
          </div>
        </div>
      </section>

      <Rail id="destaques" title="Destaques" subtitle="Cartas mais disputadas da semana" href="/marketplace/busca?sort=price-desc" load={getFeatured} icon={<Flame className="h-5 w-5" />} />
      <Rail id="por-perto" title="Por perto" subtitle="Vendedores até 100 km, sem esperar frete longo" href="/marketplace/perto" load={getNearby} icon={<MapPin className="h-5 w-5" />} />
      <Rail
        user={user?.id}
        id="recomendado"
        title={user ? `Recomendado para ${user.name}` : "Recomendado"}
        subtitle={user ? "Baseado na sua lista de desejos e coleção" : "Entre para recomendações da sua lista de desejos"}
        href="/marketplace/busca"
        load={() => getRecommended(user ? wishlistIds : [])}
        icon={<Sparkles className="h-5 w-5" />}
      />

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-primary p-8 text-white shadow-primary-glow sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Controle sua coleção e saiba quanto ela vale.</h2>
          <p className="mt-2 max-w-xl text-white/85">Crie sua conta para organizar álbuns, montar a lista de desejos e acompanhar o valor das suas cartas.</p>
          <Link href="/marketplace/entrar" className="mt-6 inline-block rounded-full bg-white px-7 py-3 text-sm font-semibold text-primary-700 transition-transform hover:scale-105 active:scale-95">Criar conta grátis</Link>
        </div>
      </section>
    </>
  );
}
