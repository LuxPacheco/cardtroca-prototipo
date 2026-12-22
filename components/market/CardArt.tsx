import { cn } from "@/lib/utils";
import type { CardType, MarketCard } from "@/lib/market/types";

const palette: Record<CardType, { grad: string; icon: string }> = {
  fire: { grad: "from-orange-500 via-red-500 to-rose-700", icon: "🔥" },
  water: { grad: "from-sky-400 via-blue-500 to-teal-700", icon: "💧" },
  dark: { grad: "from-slate-600 via-slate-800 to-zinc-950", icon: "🌑" },
  nature: { grad: "from-lime-400 via-emerald-500 to-teal-700", icon: "🌿" },
  electric: { grad: "from-yellow-300 via-amber-500 to-orange-600", icon: "⚡" },
  psychic: { grad: "from-fuchsia-400 via-purple-500 to-indigo-700", icon: "✨" },
};

const flatTone: Record<CardType, string> = {
  fire: "bg-orange-100 text-orange-950 dark:bg-orange-950/60 dark:text-orange-100",
  water: "bg-sky-100 text-sky-950 dark:bg-sky-950/60 dark:text-sky-100",
  dark: "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-100",
  nature: "bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100",
  electric: "bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100",
  psychic: "bg-violet-100 text-violet-950 dark:bg-violet-950/60 dark:text-violet-100",
};

export function CardArt({ card, className, tilt = true, flat = false, muted = false }: { card: MarketCard; className?: string; tilt?: boolean; flat?: boolean; muted?: boolean }) {
  const p = palette[card.type];
  if (flat) {
    return (
      <div className={cn("relative flex aspect-[5/7] w-full flex-col rounded-lg border border-black/10 p-2.5", flatTone[card.type], muted && "grayscale", className)} aria-label={`${card.name}, ${card.setName}`} role="img">
        <div className="flex items-start justify-between text-[10px] font-bold leading-tight">
          <span className="max-w-[75%] truncate">{card.name}</span>
          <span>{card.hp} HP</span>
        </div>
        <div className="mt-1.5 aspect-[5/4] rounded border border-black/10 bg-white/55 dark:bg-white/10" />
        <div className="mt-auto flex justify-between text-[9px] font-semibold opacity-70">
          <span>{card.number}</span>
          <span>{card.rarity}</span>
        </div>
      </div>
    );
  }
  const holo = card.rarity === "Ultra Rara" || card.rarity === "Secreta";
  return (
    <div
      className={cn(
        "group/card relative aspect-[5/7] w-full overflow-hidden rounded-xl bg-gradient-to-br p-2.5 text-white shadow-lg ring-1 ring-black/10 transition-transform duration-500 ease-out",
        muted && "grayscale",
        tilt && "group-hover:-translate-y-1 group-hover:rotate-[-1.5deg] group-hover:scale-[1.03]",
        p.grad,
        className,
      )}
      aria-label={`${card.name}, ${card.setName}`}
      role="img"
    >
      <div className="flex items-start justify-between text-[10px] font-bold leading-tight">
        <span className="max-w-[75%] truncate drop-shadow">{card.name}</span>
        <span className="drop-shadow">{card.hp} HP</span>
      </div>
      <div className="mt-1.5 flex aspect-[5/4] items-center justify-center rounded-md bg-white/20 text-4xl backdrop-blur-sm ring-1 ring-white/30">
        {p.icon}
      </div>
      <div className="mt-2 space-y-1">
        <div className="h-1 w-3/4 rounded bg-white/35" />
        <div className="h-1 w-1/2 rounded bg-white/25" />
      </div>
      <div className="absolute inset-x-2.5 bottom-2 flex justify-between text-[9px] font-semibold opacity-90">
        <span>{card.number}</span>
        <span>{card.rarity === "Comum" ? "●" : card.rarity === "Incomum" ? "◆" : "★"}</span>
      </div>
      {holo && (
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.45)_50%,transparent_70%)] bg-[length:250%_100%] animate-shimmer mix-blend-overlay" />
      )}
    </div>
  );
}
