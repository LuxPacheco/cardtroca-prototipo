"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine, SessionUser } from "@/lib/market/types";

interface MarketState {
  cart: CartLine[];
  count: number;
  user: SessionUser | null;
  ready: boolean;
  toast: string | null;
  add: (listingId: string) => void;
  setQty: (listingId: string, qty: number) => void;
  remove: (listingId: string) => void;
  clear: () => void;
  signIn: (u: SessionUser) => void;
  signOut: () => void;
  notify: (msg: string) => void;
}

const Ctx = createContext<MarketState | null>(null);
const CART_KEY = "cardtroca-market-cart";
const USER_KEY = "cardtroca-market-user";

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem(CART_KEY) ?? "[]"));
      setUser(JSON.parse(localStorage.getItem(USER_KEY) ?? "null"));
    } catch {
      setCart([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (!ready) return;
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg: string) => setToast(msg), []);

  const add = useCallback((listingId: string) => {
    setCart((c) => {
      const found = c.find((l) => l.listingId === listingId);
      return found ? c.map((l) => (l.listingId === listingId ? { ...l, quantity: l.quantity + 1 } : l)) : [...c, { listingId, quantity: 1 }];
    });
    setToast("Adicionada ao carrinho");
  }, []);

  const setQty = useCallback((listingId: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.listingId !== listingId) : c.map((l) => (l.listingId === listingId ? { ...l, quantity: qty } : l))));
  }, []);

  const remove = useCallback((listingId: string) => setCart((c) => c.filter((l) => l.listingId !== listingId)), []);
  const clear = useCallback(() => setCart([]), []);
  const signIn = useCallback((u: SessionUser) => setUser(u), []);
  const signOut = useCallback(() => setUser(null), []);

  const value = useMemo<MarketState>(
    () => ({ cart, count: cart.reduce((n, l) => n + l.quantity, 0), user, ready, toast, add, setQty, remove, clear, signIn, signOut, notify }),
    [cart, user, ready, toast, add, setQty, remove, clear, signIn, signOut, notify],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMarket() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useMarket outside MarketProvider");
  return v;
}
