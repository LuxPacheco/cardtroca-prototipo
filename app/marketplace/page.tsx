"use client";

import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";
import { HeroMarcaVitrine } from "@/components/market/hero/Heroes";
import { Rail } from "@/components/market/Rail";
import { useMarket } from "@/components/market/MarketProvider";
import { getNearby, getRecommended, wishlistIds } from "@/lib/market/api";

export default function MarketplaceHome() {
  const { user } = useMarket();
  return (
    <>
      <HeroMarcaVitrine flat={false} />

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
          <Link href="/marketplace/cadastro" className="mt-6 inline-block rounded-full bg-white px-7 py-3 text-sm font-semibold text-primary-700 transition-transform hover:scale-105 active:scale-95">Criar conta grátis</Link>
        </div>
      </section>
    </>
  );
}
