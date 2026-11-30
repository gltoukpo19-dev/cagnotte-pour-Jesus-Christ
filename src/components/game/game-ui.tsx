"use client";

import type { AmountGroup, GroupProgress } from "@/lib/constants";
import { AMOUNT_GROUPS, TRIBE_NAMES } from "@/lib/constants";
import { formatFcfa, formatNumber } from "@/lib/format";

export function TimerRing({
  secondsLeft,
  total,
}: {
  secondsLeft: number;
  total: number;
}) {
  const ratio = Math.max(0, Math.min(1, secondsLeft / Math.max(1, total)));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const color =
    secondsLeft <= 5 ? "#fb7185" : secondsLeft <= 10 ? "#fbbf24" : "#4ade9f";

  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90">
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="rgba(5,2,20,0.55)"
          stroke="rgba(237,192,99,0.18)"
          strokeWidth="7"
        />
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          style={{ transition: "stroke-dashoffset 0.4s linear, stroke 0.3s" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-display text-2xl leading-none"
          style={{ color }}
          aria-live="off"
        >
          {secondsLeft}
        </span>
        <span className="text-[0.55rem] font-bold uppercase tracking-[0.16em] text-gold-200/60">
          secondes
        </span>
      </div>
    </div>
  );
}

export function AttemptsStrip({
  used,
  limit,
}: {
  used: number;
  limit: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: limit }).map((_, index) => (
          <span
            key={index}
            title={`Essai ${index + 1} — ${TRIBE_NAMES[index] ?? ""}`}
            className={`stat-dot ${index < used ? "stat-dot-used" : ""}`}
          />
        ))}
      </div>
      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-gold-200/65">
        {used}/{limit} essais
      </span>
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = "gold",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "gold" | "jade" | "ember" | "sky";
}) {
  const tones: Record<string, string> = {
    gold: "from-gold-400/20 to-gold-600/5 border-gold-400/30 text-gold-100",
    jade: "from-emerald-400/20 to-emerald-600/5 border-emerald-400/30 text-emerald-100",
    ember: "from-ember-500/25 to-ember-600/5 border-ember-500/35 text-rose-100",
    sky: "from-sky-400/20 to-sky-600/5 border-sky-400/30 text-sky-100",
  };
  return (
    <div
      className={`rounded-2xl border bg-gradient-to-br p-3 ${tones[tone]}`}
    >
      <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] opacity-65">
        {label}
      </p>
      <p className="mt-1 font-display text-lg leading-tight">{value}</p>
      {hint && <p className="mt-0.5 text-[0.62rem] opacity-60">{hint}</p>}
    </div>
  );
}

export function GroupColumn({
  group,
  progress,
  exhaustedGroups,
  disabled,
  onSelect,
}: {
  group: AmountGroup;
  progress?: GroupProgress;
  exhaustedGroups: number[];
  disabled: boolean;
  onSelect: (amount: number) => void;
}) {
  const attempts = progress?.attempts ?? 0;
  const remaining = progress?.remaining ?? 3;
  // 3 essais maximum par groupe : une 4e tentative est refusée et propose
  // de choisir un autre montant.
  const isExhausted =
    (progress?.exhausted ?? false) || exhaustedGroups.includes(group.amount);

  return (
    <article
      className={`panel relative flex flex-col overflow-hidden rounded-3xl ring-1 transition ${
        isExhausted ? "opacity-60 grayscale" : "hover:-translate-y-1 hover:shadow-2xl"
      } ${group.ring}`}
    >
      <div className={`bg-gradient-to-br ${group.gradient} px-4 py-5 text-white`}>
        <div className="flex items-start justify-between gap-2">
          <span className="text-2xl" aria-hidden="true">
            {group.emoji}
          </span>
          <span className="rounded-full bg-black/30 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.12em]">
            {group.total} questions ({group.questions} + 5 bonus)
          </span>
        </div>
        <p className="mt-4 font-display text-2xl leading-none">{group.short}</p>
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/80">
          FCFA pour Jésus
        </p>
        <p className="mt-3 text-[0.7rem] font-semibold text-white/90">
          {group.title}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-3 px-4 py-4">
        <p className="text-[0.68rem] leading-relaxed text-gold-100/65">
          {group.verse}
        </p>
        <div className="mt-auto space-y-2">
          <div className="flex items-center justify-between text-[0.66rem] font-semibold text-gold-200/70">
            <span>Essais utilisés</span>
            <span className="text-gold-200">
              {attempts}/3
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-night-950/70">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${group.bar}`}
              style={{ width: `${Math.min(100, (attempts / 3) * 100)}%` }}
            />
          </div>
          {isExhausted && (
            <p className="rounded-lg bg-night-950/60 px-2 py-1.5 text-[0.62rem] font-semibold text-amber-200">
              🚫 Vos 3 essais sont épuisés pour ce montant (3/3). Une 4ᵉ
              tentative n&apos;est pas autorisée : choisissez un autre groupe de
              montant.
            </p>
          )}
          {!isExhausted && remaining <= 1 && (
            <p className="rounded-lg bg-night-950/60 px-2 py-1.5 text-[0.62rem] font-semibold text-gold-200/70">
              Il vous reste {remaining} essai dans ce groupe.
            </p>
          )}
          <button
            type="button"
            onClick={() => onSelect(group.amount)}
            disabled={disabled || isExhausted}
            className={`w-full rounded-full px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.12em] transition ${
              isExhausted
                ? "cursor-not-allowed bg-night-950/60 text-gold-200/40"
                : "bg-gradient-to-r from-gold-200 via-gold-400 to-gold-500 text-[#211303] hover:brightness-105"
            }`}
          >
            {isExhausted ? "Épuisé 3/3 — choisir un autre montant" : "Choisir ce groupe"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function PotCard({
  pot,
  amount,
  label,
}: {
  pot: number;
  amount: number;
  label?: string;
}) {
  const group = AMOUNT_GROUPS.find((item) => item.amount === amount);
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold-400/35 bg-gradient-to-br from-gold-400/20 via-royal-700/30 to-night-950/70 p-4">
      <div className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-gold-300/20 blur-2xl" />
      <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-gold-200/75">
        {label ?? "Cagnotte pour la gloire de Dieu"}
      </p>
      <p className="mt-1 font-display text-2xl leading-tight text-gold-100 glow-gold">
        {formatFcfa(pot)}
      </p>
      <p className="mt-1 text-[0.65rem] text-gold-200/60">
        Groupe {group?.label ?? formatNumber(amount)} · départ{" "}
        {formatFcfa(amount)}
      </p>
    </div>
  );
}
