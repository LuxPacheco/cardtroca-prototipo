"use client";

import { useState } from "react";
import { Rail } from "@/components/market/Rail";
import { HeroAtual, HeroDados, HeroEditorial, HeroMarca, HeroMarcaVitrine, HeroVitrine, QuietRails } from "@/components/market/hero/Heroes";
import { getFeatured, getNearby } from "@/lib/market/api";
import { Flame, MapPin } from "lucide-react";

const options = [
  { id: "db", name: "D + B (marca com vitrine)", note: "Fundo verde-escuro, título e busca com cantos arredondados como hoje, e as cartas em destaque já no topo.", view: <HeroMarcaVitrine /> },
  { id: "atual", name: "Atual", note: "Degradê, selo, ícones nos benefícios, chips e ícone nos títulos de seção.", view: <HeroAtual /> },
  { id: "a", name: "A. Editorial", note: "Fundo liso, título grande alinhado à esquerda com sublinhado, busca retangular, textos simples no lugar de chips e ícones.", view: <HeroEditorial /> },
  { id: "b", name: "B. Vitrine de cartas", note: "Título pequeno ao lado da busca e as cartas já no topo, como Cardmarket e TCGplayer.", view: <HeroVitrine /> },
  { id: "c", name: "C. Dados primeiro", note: "Busca ao lado de uma lista numerada das mais buscadas e uma faixa com números reais.", view: <HeroDados /> },
  { id: "d", name: "D. Marca", note: "Fundo verde-escuro chapado, título e busca em branco.", view: <HeroMarca /> },
] as const;

export default function TopoVariants() {
  const [id, setId] = useState<(typeof options)[number]["id"]>("db");
  const o = options.find((x) => x.id === id) ?? options[0];
  return (
    <div>
      <div className="sticky top-16 z-40 border-b border-ds-border bg-ds-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8" role="tablist" aria-label="Variantes do topo">
          {options.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === id} type="button" onClick={() => setId(x.id)} className={`shrink-0 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${x.id === id ? "border-ds-text-primary bg-ds-text-primary text-ds-bg" : "border-ds-border bg-ds-surface hover:border-ds-text-primary/50"}`}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <p className="mx-auto max-w-7xl px-4 py-4 text-sm text-ds-text-secondary sm:px-6 lg:px-8">{o.note}</p>
      <div key={id}>
        {o.view}
        {id === "db" ? (
          <Rail flat id="por-perto" title="Por perto" subtitle="Vendedores até 100 km" href="/marketplace/perto" load={getNearby} />
        ) : id === "atual" ? (
          <>
            <Rail id="destaques" title="Destaques" subtitle="Cartas mais disputadas da semana" href="/marketplace/busca" load={getFeatured} icon={<Flame className="h-5 w-5" />} />
            <Rail id="por-perto" title="Por perto" subtitle="Vendedores até 100 km" href="/marketplace/perto" load={getNearby} icon={<MapPin className="h-5 w-5" />} />
          </>
        ) : (
          <QuietRails />
        )}
      </div>
    </div>
  );
}
