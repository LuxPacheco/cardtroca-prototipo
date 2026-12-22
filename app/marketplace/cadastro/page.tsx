"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, Loader2, Lock, MailCheck, ShieldCheck } from "lucide-react";
import { OrDivider, SocialButtons } from "@/components/market/SocialButtons";
import { useMarket } from "@/components/market/MarketProvider";
import { completeSignup, confirmEmail } from "@/lib/market/api";
import {
  banks,
  digits,
  emptySignup,
  maskCep,
  maskCpf,
  maskDate,
  maskMoney,
  maskPhone,
  validateAccount,
  validateAddress,
  validateBank,
  validatePersonal,
  type Errors,
  type SignupData,
} from "@/lib/market/signup";

const steps = ["Conta", "Seus dados", "Endereço", "Conta para receber"];
const input = "w-full rounded-xl border bg-ds-surface px-4 py-3 text-sm outline-none transition-colors focus:border-primary";

function Field({ label, error, hint, children, className = "" }: { label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-semibold text-ds-text-secondary">{label}</span>
      {children}
      {error ? <span role="alert" className="mt-1 block text-xs text-red-500">{error}</span> : hint ? <span className="mt-1 block text-xs text-ds-text-tertiary">{hint}</span> : null}
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-ds-border p-4">
      <legend className="px-2 text-xs font-bold uppercase tracking-wide text-ds-text-tertiary">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Wizard() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/marketplace/conta";
  const { signIn, notify } = useMarket();
  const [step, setStep] = useState(0);
  const [verify, setVerify] = useState(false);
  const [code, setCode] = useState("");
  const [data, setData] = useState<SignupData>(emptySignup);
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors & { terms?: string; confirm?: string; code?: string }>({});
  const [busy, setBusy] = useState(false);
  const [dir, setDir] = useState(1);
  const social = data.method !== "email";

  const set = <K extends keyof SignupData>(k: K, v: SignupData[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const border = (k: keyof SignupData | "confirm" | "code") => ((errors as Record<string, string | undefined>)[k] ? "border-red-400" : "border-ds-border");

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pickSocial = async (p: "google" | "apple") => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    setData((d) => ({ ...d, method: p, name: p === "google" ? "Lucas Pacheco" : "", email: p === "google" ? "lucas@gmail.com" : "k7x2q9@privaterelay.appleid.com" }));
    setBusy(false);
    notify(p === "google" ? "Conta Google conectada" : "Conta Apple conectada");
    go(1);
  };

  const submitAccount = async () => {
    const e = validateAccount(data, confirm, terms);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setBusy(false);
    setVerify(true);
  };

  const submitCode = async () => {
    setBusy(true);
    try {
      await confirmEmail(code);
      notify("E-mail confirmado");
      setVerify(false);
      go(1);
    } catch (err) {
      setErrors({ code: err instanceof Error ? err.message : "Código inválido" } as typeof errors);
    }
    setBusy(false);
  };

  const advance = (validate: (d: SignupData) => Errors, to: number) => {
    const e = validate(data);
    setErrors(e);
    if (Object.keys(e).length) {
      notify("Revise os campos destacados.");
      return;
    }
    go(to);
  };

  const finish = async () => {
    const e = validateBank(data);
    setErrors(e);
    if (Object.keys(e).length) {
      notify("Revise os campos destacados.");
      return;
    }
    setBusy(true);
    const u = await completeSignup(data);
    signIn(u);
    notify(`Bem-vindo, ${u.name.split(" ")[0]}`);
    router.push(next);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <ol className="mb-8 flex items-center gap-2" aria-label="Etapas do cadastro">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-2">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${i < step ? "bg-primary text-white" : i === step ? "bg-primary/15 text-primary ring-2 ring-primary" : "bg-ds-bg-tertiary text-ds-text-tertiary"}`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`hidden truncate text-xs font-semibold sm:block ${i === step ? "text-ds-text-primary" : "text-ds-text-tertiary"}`}>{s}</span>
            {i < steps.length - 1 && <span className={`h-0.5 flex-1 rounded ${i < step ? "bg-primary" : "bg-ds-border"}`} />}
          </li>
        ))}
      </ol>

      <div className="overflow-hidden rounded-3xl border border-ds-border bg-ds-surface p-6 shadow-elevation-3 sm:p-8">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={`${step}-${verify}`} custom={dir} initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }} transition={{ duration: 0.22 }}>
            {step === 0 && !verify && (
              <div>
                <h1 className="text-2xl font-extrabold">Criar conta</h1>
                <p className="mt-1 text-sm text-ds-text-secondary">Escolha como quer entrar. Seu carrinho continua salvo.</p>
                <div className="mt-6"><SocialButtons onPick={pickSocial} disabled={busy} /></div>
                <OrDivider>ou com e-mail e senha</OrDivider>
                <div className="space-y-3">
                  <Field label="Nome completo" error={errors.name}>
                    <input className={`${input} ${border("name")}`} value={data.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="Seu nome" />
                  </Field>
                  <Field label="E-mail" error={errors.email}>
                    <input className={`${input} ${border("email")}`} type="email" value={data.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="seu@email.com" />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Senha" error={errors.password}>
                      <input className={`${input} ${border("password")}`} type="password" value={data.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" placeholder="Mínimo 8 caracteres" />
                    </Field>
                    <Field label="Confirmar senha" error={errors.confirm}>
                      <input className={`${input} ${border("confirm")}`} type="password" value={confirm} onChange={(e) => { setConfirm(e.target.value); setErrors((x) => ({ ...x, confirm: undefined })); }} autoComplete="new-password" placeholder="Repita a senha" />
                    </Field>
                  </div>
                  <label className="flex items-start gap-2 text-xs text-ds-text-secondary">
                    <input type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((x) => ({ ...x, terms: undefined })); }} className="mt-0.5 h-4 w-4 accent-[#0E9384]" />
                    <span>Li e aceito os <Link href="https://cardtroca.com/termos-de-uso" className="font-semibold text-primary">Termos de Uso</Link> e a <Link href="https://cardtroca.com/politica-de-privacidade" className="font-semibold text-primary">Política de Privacidade</Link>.</span>
                  </label>
                  {errors.terms && <p role="alert" className="text-xs text-red-500">{errors.terms}</p>}
                </div>
                <button type="button" disabled={busy} onClick={submitAccount} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-white disabled:opacity-60">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} Criar conta
                </button>
                <p className="mt-4 text-center text-sm text-ds-text-secondary">Já tem conta? <Link href="/marketplace/entrar" className="font-semibold text-primary">Entrar</Link></p>
              </div>
            )}

            {step === 0 && verify && (
              <div className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"><MailCheck className="h-7 w-7" /></span>
                <h1 className="mt-4 text-2xl font-extrabold">Confirme seu e-mail</h1>
                <p className="mt-1 text-sm text-ds-text-secondary">Enviamos um código de 6 dígitos para <strong className="text-ds-text-primary">{data.email}</strong>.</p>
                <input inputMode="numeric" maxLength={6} value={code} onChange={(e) => { setCode(digits(e.target.value)); setErrors({}); }} aria-label="Código de confirmação" placeholder="000000" className={`${input} ${border("code")} mx-auto mt-6 max-w-[12rem] text-center text-2xl font-bold tracking-[0.4em]`} />
                {errors.code && <p role="alert" className="mt-2 text-xs text-red-500">{errors.code}</p>}
                <button type="button" disabled={busy} onClick={submitCode} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-white disabled:opacity-60">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} Confirmar e continuar
                </button>
                <button type="button" onClick={() => notify("Código reenviado")} className="mt-3 text-sm font-semibold text-primary">Reenviar código</button>
                <p className="mt-2 text-xs text-ds-text-tertiary">Protótipo: qualquer código de 6 dígitos serve.</p>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl font-extrabold">Seus dados</h1>
                  <p className="mt-1 text-sm text-ds-text-secondary">Os mesmos dados da tela Meus dados do app. Usamos para emitir envios e pagamentos com segurança.</p>
                </div>
                <Section title="Identificação">
                  <Field label="Nome completo" error={errors.name} className="sm:col-span-2">
                    <input className={`${input} ${border("name")}`} value={data.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
                  </Field>
                  <Field label="CPF" error={errors.cpf}>
                    <input className={`${input} ${border("cpf")}`} inputMode="numeric" value={data.cpf} onChange={(e) => set("cpf", maskCpf(e.target.value))} placeholder="000.000.000-00" />
                  </Field>
                  <Field label="Data de nascimento" error={errors.birthDate}>
                    <input className={`${input} ${border("birthDate")}`} inputMode="numeric" value={data.birthDate} onChange={(e) => set("birthDate", maskDate(e.target.value))} placeholder="DD/MM/AAAA" />
                  </Field>
                </Section>
                <Section title="Contato">
                  <Field label="Telefone" error={errors.phone}>
                    <input className={`${input} ${border("phone")}`} inputMode="tel" value={data.phone} onChange={(e) => set("phone", maskPhone(e.target.value))} placeholder="(11) 90000-0000" autoComplete="tel" />
                  </Field>
                  <Field label="E-mail da conta" hint={social ? `Conectado com ${data.method === "google" ? "Google" : "Apple"}` : "Confirmado"}>
                    <div className={`${input} flex items-center gap-2 border-ds-border bg-ds-bg-tertiary text-ds-text-secondary`}><Lock className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{data.email}</span></div>
                  </Field>
                </Section>
                <Section title="Para vender">
                  <Field label="Profissão" error={errors.profession}>
                    <input className={`${input} ${border("profession")}`} value={data.profession} onChange={(e) => set("profession", e.target.value)} />
                  </Field>
                  <Field label="Renda mensal" error={errors.income} hint="Exigida pelo provedor de pagamento.">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ds-text-secondary">R$</span>
                      <input className={`${input} ${border("income")} pl-10`} inputMode="numeric" value={data.income} onChange={(e) => set("income", maskMoney(e.target.value))} placeholder="0,00" />
                    </div>
                  </Field>
                </Section>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl font-extrabold">Endereço</h1>
                  <p className="mt-1 text-sm text-ds-text-secondary">Para onde enviamos suas compras e de onde saem suas vendas. Também define as cartas por perto.</p>
                </div>
                <Section title="Localização">
                  <Field label="CEP" error={errors.cep}>
                    <input className={`${input} ${border("cep")}`} inputMode="numeric" value={data.cep} onChange={(e) => set("cep", maskCep(e.target.value))} placeholder="00000-000" autoComplete="postal-code" />
                  </Field>
                  <Field label="Logradouro" error={errors.street}>
                    <input className={`${input} ${border("street")}`} value={data.street} onChange={(e) => set("street", e.target.value)} autoComplete="address-line1" />
                  </Field>
                  <Field label="Número" error={errors.number}>
                    <input className={`${input} ${border("number")}`} value={data.number} onChange={(e) => set("number", e.target.value)} />
                  </Field>
                  <Field label="Complemento (opcional)">
                    <input className={`${input} border-ds-border`} value={data.complement} onChange={(e) => set("complement", e.target.value)} />
                  </Field>
                  <Field label="Bairro" error={errors.district}>
                    <input className={`${input} ${border("district")}`} value={data.district} onChange={(e) => set("district", e.target.value)} />
                  </Field>
                  <div className="grid grid-cols-[1fr_5rem] gap-3">
                    <Field label="Cidade" error={errors.city}>
                      <input className={`${input} ${border("city")}`} value={data.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" />
                    </Field>
                    <Field label="UF" error={errors.state}>
                      <input className={`${input} ${border("state")} uppercase`} maxLength={2} value={data.state} onChange={(e) => set("state", e.target.value.toUpperCase())} />
                    </Field>
                  </div>
                  <Field label="Referência (opcional)" className="sm:col-span-2">
                    <input className={`${input} border-ds-border`} value={data.reference} onChange={(e) => set("reference", e.target.value)} />
                  </Field>
                </Section>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl font-extrabold">Conta para receber</h1>
                  <p className="mt-1 text-sm text-ds-text-secondary">Onde cai o dinheiro das suas vendas. A conta precisa estar no seu nome e CPF.</p>
                </div>
                <Section title="Titular">
                  <div className="flex items-center gap-3 rounded-xl bg-ds-bg-tertiary px-4 py-3 text-sm sm:col-span-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                    <span className="min-w-0 truncate"><strong>{data.name}</strong> · CPF •••.•••.•••-{digits(data.cpf).slice(-2)}</span>
                  </div>
                </Section>
                <Section title="Conta">
                  <Field label="Banco" error={errors.bankCode} className="sm:col-span-2">
                    <select className={`${input} ${border("bankCode")}`} value={data.bankCode} onChange={(e) => set("bankCode", e.target.value)}>
                      <option value="">Selecione</option>
                      {banks.map((b) => <option key={b.code} value={b.code}>{b.code} · {b.name}</option>)}
                    </select>
                  </Field>
                  <div className="grid grid-cols-[1fr_6rem] gap-3">
                    <Field label="Agência" error={errors.branch}>
                      <input className={`${input} ${border("branch")}`} inputMode="numeric" value={data.branch} onChange={(e) => set("branch", digits(e.target.value).slice(0, 5))} />
                    </Field>
                    <Field label="Dígito (opcional)">
                      <input className={`${input} border-ds-border`} maxLength={1} value={data.branchDigit} onChange={(e) => set("branchDigit", e.target.value)} />
                    </Field>
                  </div>
                  <div className="grid grid-cols-[1fr_6rem] gap-3">
                    <Field label="Conta" error={errors.account}>
                      <input className={`${input} ${border("account")}`} inputMode="numeric" value={data.account} onChange={(e) => set("account", digits(e.target.value).slice(0, 12))} />
                    </Field>
                    <Field label="Dígito" error={errors.accountDigit}>
                      <input className={`${input} ${border("accountDigit")}`} maxLength={2} value={data.accountDigit} onChange={(e) => set("accountDigit", e.target.value)} />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="mb-1 block text-xs font-semibold text-ds-text-secondary">Tipo de conta</span>
                    <div className="flex rounded-full bg-ds-bg-tertiary p-1 text-sm font-semibold">
                      {([["checking", "Corrente"], ["savings", "Poupança"]] as const).map(([v, l]) => (
                        <button key={v} type="button" onClick={() => set("accountType", v)} className={`flex-1 rounded-full py-2 transition-all ${data.accountType === v ? "bg-ds-surface shadow-elevation-1" : "text-ds-text-secondary"}`}>{l}</button>
                      ))}
                    </div>
                  </div>
                </Section>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {step > 0 && (
          <div className="mt-8 flex items-center justify-between gap-3">
            <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-1 rounded-full px-4 py-3 text-sm font-semibold text-ds-text-secondary hover:text-primary">
              <ChevronLeft className="h-4 w-4" /> Voltar
            </button>
            {step < 3 ? (
              <button type="button" onClick={() => (step === 1 ? advance(validatePersonal, 2) : advance(validateAddress, 3))} className="rounded-full bg-primary px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95">Continuar</button>
            ) : (
              <button type="button" disabled={busy} onClick={finish} className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95 disabled:opacity-60">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} Concluir cadastro
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <Wizard />
    </Suspense>
  );
}
