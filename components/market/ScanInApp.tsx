"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ScanLine, X } from "lucide-react";
import { AppStoreBadgeButton } from "@/components/AppStoreBadgeButton";

export function ScanInApp({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Escanear carta">
          <motion.div initial={{ y: 40, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-md rounded-t-3xl bg-ds-surface p-7 text-center shadow-elevation-4 sm:rounded-3xl">
            <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-4 top-4 rounded-full p-2 hover:bg-ds-bg-tertiary"><X className="h-5 w-5" /></button>
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ScanLine className="h-8 w-8" /></span>
            <h2 className="mt-4 text-xl font-bold">O scanner está no app</h2>
            <p className="mt-2 text-sm text-ds-text-secondary">Aponte a câmera para a carta e o CardTroca identifica na hora, com preço e ofertas por perto. Baixe o app para escanear.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <AppStoreBadgeButton store="apple" />
              <AppStoreBadgeButton store="google" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
