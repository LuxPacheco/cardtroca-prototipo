"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, ShoppingCart, Sun, User, X, CheckCircle2 } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { MarketProvider, useMarket } from "./MarketProvider";
import { SearchBox } from "./SearchBox";
import { cn } from "@/lib/utils";

const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const FEATURES_HREF = "https://cardtroca.com";

const links = [
  { href: "/marketplace", label: "Início" },
  { href: "/marketplace/busca", label: "Explorar" },
  { href: "/marketplace/perto", label: "Por perto" },
  { href: "/marketplace/conta", label: "Minha coleção" },
  { href: FEATURES_HREF, label: "Funcionalidades" },
];

function Header() {
  const path = usePathname();
  const { count, user } = useMarket();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const home = path === "/marketplace";

  return (
    <header className="sticky top-0 z-50 border-b border-ds-border glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/marketplace" aria-label="CardTroca Marketplace" className="flex shrink-0 items-center gap-2">
          <Image src={`${BP}/brand/wordmark_light.svg`} alt="CardTroca" width={142} height={24} className="h-6 w-auto dark:hidden" />
          <Image src={`${BP}/brand/wordmark_dark.svg`} alt="" width={142} height={24} className="hidden h-6 w-auto dark:block" />
        </Link>
        {!home && <div className="hidden max-w-xl flex-1 md:block"><SearchBox /></div>}
        <nav aria-label="Marketplace" className="ml-auto hidden items-center gap-1 xl:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-ds-bg-tertiary", path === l.href.split("?")[0] && "text-primary")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={cn("flex items-center gap-1", home && "ml-auto xl:ml-0")}>
          <button type="button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} aria-label="Alternar tema" className="rounded-full p-2.5 hover:bg-ds-bg-tertiary">
            {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link href={user ? "/marketplace/conta" : "/marketplace/entrar"} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium hover:bg-ds-bg-tertiary">
            <User className="h-5 w-5" /> <span className="hidden sm:inline">{user ? user.name : "Entrar"}</span>
          </Link>
          <Link href="/marketplace/carrinho" aria-label={`Carrinho, ${count} itens`} className="relative rounded-full p-2.5 hover:bg-ds-bg-tertiary">
            <ShoppingCart className="h-5 w-5" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Menu" className="rounded-full p-2.5 hover:bg-ds-bg-tertiary xl:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-ds-border xl:hidden" aria-label="Menu móvel">
            <div className="space-y-1 p-4">
              {!home && <div className="mb-3"><SearchBox /></div>}
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-ds-bg-tertiary">
                  {l.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  const cols = [
    { title: "Comprar", items: [["Destaques", "/marketplace"], ["Por perto", "/marketplace/perto"], ["Explorar cartas", "/marketplace/busca"]] },
    { title: "Sua conta", items: [["Entrar", "/marketplace/entrar"], ["Minha coleção", "/marketplace/conta"], ["Carrinho", "/marketplace/carrinho"]] },
    { title: "CardTroca", items: [["Funcionalidades", FEATURES_HREF], ["Central de ajuda", "https://cardtroca.com/central-de-ajuda"], ["Termos de uso", "https://cardtroca.com/termos-de-uso"], ["Privacidade", "https://cardtroca.com/politica-de-privacidade"]] },
  ];
  return (
    <footer className="mt-20 border-t border-ds-border bg-ds-bg-secondary" aria-label="Rodapé">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <Image src={`${BP}/brand/wordmark_light.svg`} alt="CardTroca" width={142} height={24} className="h-6 w-auto dark:hidden" />
          <Image src={`${BP}/brand/wordmark_dark.svg`} alt="" width={142} height={24} className="hidden h-6 w-auto dark:block" />
          <p className="text-sm text-ds-text-secondary">Compre, venda e troque cartas Pokémon TCG com pagamento protegido por custódia.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="mb-3 text-sm font-semibold">{c.title}</h4>
            <ul className="space-y-2">
              {c.items.map(([label, href]) => (
                <li key={label}><Link href={href} className="text-sm text-ds-text-secondary transition-colors hover:text-primary">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ds-border py-5 text-center text-xs text-ds-text-tertiary">Protótipo de marketplace · dados de demonstração · © CardTroca</div>
    </footer>
  );
}

function Toast() {
  const { toast } = useMarket();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="flex items-center gap-2 rounded-full bg-ds-text-primary px-5 py-3 text-sm font-medium text-ds-bg shadow-elevation-4">
            <CheckCircle2 className="h-4 w-4 text-primary" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MarketShell({ children }: { children: React.ReactNode }) {
  return (
    <MarketProvider>
      <Header />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <Toast />
    </MarketProvider>
  );
}
