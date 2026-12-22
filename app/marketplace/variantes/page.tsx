"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Home from "../page";
import { Liga } from "@/components/market/variants/Liga";
import { Tcgplayer } from "@/components/market/variants/Tcgplayer";
import { Cardmarket } from "@/components/market/variants/Cardmarket";
import { Leilao } from "@/components/market/variants/Leilao";
import { Mapa } from "@/components/market/variants/Mapa";

const variants = [
  { id: "vitrine", n: 1, name: "Vitrine visual", note: "Home atual: busca grande e faixas de cartas.", view: <Home /> },
  { id: "liga", n: 2, name: "Liga: tabela densa", note: "Lista compacta com preço mínimo, mercado e lojas. Digite para filtrar.", view: <Liga /> },
  { id: "tcg", n: 3, name: "TCGplayer: preço primeiro", note: "Ticker do mercado, preço grande, gráfico de 30 dias e tabela de vendedores.", view: <Tcgplayer /> },
  { id: "cm", n: 4, name: "Cardmarket: carrinho por vendedor", note: "Itens agrupados por loja com barra de frete grátis.", view: <Cardmarket /> },
  { id: "ebay", n: 5, name: "eBay: leilão e troca", note: "Contagem regressiva, lances de R$ 10 e proposta de troca.", view: <Leilao /> },
  { id: "mapa", n: 6, name: "Mapa primeiro", note: "Vendedores por perto num mapa; passe o mouse na lista para destacar o pin.", view: <Mapa /> },
];

export default function Variants() {
  const [id, setId] = useState("liga");
  const v = variants.find((x) => x.id === id) ?? variants[0];
  return (
    <div>
      <div className="sticky top-16 z-40 border-b border-ds-border bg-ds-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8" role="tablist" aria-label="Variantes de design">
          {variants.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === id} type="button" onClick={() => setId(x.id)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all ${x.id === id ? "border-primary bg-primary text-white shadow-primary-glow" : "border-ds-border bg-ds-surface hover:border-primary"}`}>
              {x.n}. {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className={id === "vitrine" ? "" : "mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"}>
        <p className={`mb-5 text-sm text-ds-text-secondary ${id === "vitrine" ? "mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8" : ""}`}>{v.note}</p>
        <AnimatePresence mode="wait">
          <motion.div key={id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {v.view}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
