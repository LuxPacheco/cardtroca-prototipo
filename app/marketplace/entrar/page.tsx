"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useMarket } from "@/components/market/MarketProvider";
import { login, register } from "@/lib/market/api";

function Form() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/marketplace/conta";
  const { signIn, notify } = useMarket();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = "w-full rounded-xl border border-ds-border bg-ds-surface px-4 py-3 text-sm outline-none focus:border-primary";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-ds-border bg-ds-surface p-8 shadow-elevation-3">
        <div className="mb-6 flex rounded-full bg-ds-bg-tertiary p-1 text-sm font-semibold">
          {(["login", "register"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); setError(""); }} className={`flex-1 rounded-full py-2 transition-all ${mode === m ? "bg-ds-surface shadow-elevation-1" : "text-ds-text-secondary"}`}>
              {m === "login" ? "Entrar" : "Criar conta"}
            </button>
          ))}
        </div>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setBusy(true);
            setError("");
            try {
              const u = mode === "login" ? await login(String(f.get("email")), String(f.get("password"))) : await register(String(f.get("name")), String(f.get("email")), String(f.get("password")));
              signIn(u);
              notify(`Bem-vindo, ${u.name}`);
              router.push(next);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Erro ao entrar");
              setBusy(false);
            }
          }}
        >
          {mode === "register" && <input name="name" className={field} placeholder="Nome" aria-label="Nome" />}
          <input name="email" type="email" className={field} placeholder="E-mail" aria-label="E-mail" defaultValue="demo@cardtroca.com" />
          <input name="password" type="password" className={field} placeholder="Senha" aria-label="Senha" defaultValue="123456" />
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-white disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-ds-text-tertiary">Protótipo: qualquer e-mail e senha funcionam. Seu carrinho continua salvo.</p>
      </div>
    </div>
  );
}

export default function EnterPage() {
  return (
    <Suspense fallback={null}>
      <Form />
    </Suspense>
  );
}
