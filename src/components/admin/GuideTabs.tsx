"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  adminTab,
  deployTab,
  localTab,
  troubleshooting,
  type GuideStep,
  type GuideTab,
} from "@/lib/guides";

const TABS: GuideTab[] = [adminTab, deployTab, localTab];
const STORAGE_KEY = "vino-esvi-guide-progress-v1";

type DoneMap = Record<string, boolean>;

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copier");
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          if (!navigator.clipboard) throw new Error("clipboard");
          await navigator.clipboard.writeText(text);
          setLabel("Copié ✓");
        } catch {
          window.prompt("Copiez la commande :", text);
          setLabel("Copier");
        }
        window.setTimeout(() => setLabel("Copier"), 1800);
      }}
      className="rounded-full border border-gold-400/30 bg-night-950/60 px-2.5 py-1 text-[0.6rem] font-bold text-gold-200/80 transition hover:border-gold-300/60 hover:text-gold-100"
    >
      {label}
    </button>
  );
}

function StepCard({
  step,
  index,
  done,
  onToggle,
}: {
  step: GuideStep;
  index: number;
  done: boolean;
  onToggle: () => void;
}) {
  return (
    <article
      className={`panel rounded-2xl p-4 transition ${
        done ? "border-emerald-400/35 bg-emerald-950/20" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={done}
          aria-label={done ? "Marquer comme à faire" : "Marquer comme fait"}
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-display text-xs font-bold transition ${
            done
              ? "border-emerald-300/60 bg-emerald-400/25 text-emerald-100"
              : "border-gold-400/35 bg-gold-400/10 text-gold-200"
          }`}
        >
          {done ? "✓" : String(index + 1).padStart(2, "0")}
        </button>
        <div className="min-w-0 flex-1">
          <h3
            className={`font-display text-sm leading-snug sm:text-base ${
              done ? "text-emerald-100/80 line-through decoration-emerald-300/30" : "text-gold-100"
            }`}
          >
            {step.title}
          </h3>
          {step.detail && (
            <p className="mt-1 text-[0.75rem] leading-relaxed text-gold-100/65">
              {step.detail}
            </p>
          )}
          {step.bullets && step.bullets.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {step.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex gap-2 text-[0.75rem] leading-relaxed text-gold-100/75"
                >
                  <span className="mt-0.5 text-gold-300/80">✦</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}
          {step.code && (
            <div className="mt-2.5 rounded-xl border border-gold-400/15 bg-night-950/75">
              <div className="flex items-center justify-between border-b border-gold-400/10 px-3 py-1">
                <span className="text-[0.55rem] font-bold uppercase tracking-[0.14em] text-gold-200/45">
                  commandes / configuration
                </span>
                <CopyButton text={step.code} />
              </div>
              <pre className="scroll-area overflow-x-auto p-3 text-[0.68rem] leading-relaxed text-emerald-100/90">
                {step.code}
              </pre>
            </div>
          )}
          {step.note && (
            <p className="mt-2 rounded-lg border border-sky-400/25 bg-sky-500/10 px-3 py-2 text-[0.7rem] leading-relaxed text-sky-100/85">
              ℹ️ {step.note}
            </p>
          )}
          {step.warning && (
            <p className="mt-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[0.7rem] leading-relaxed text-amber-100/90">
              ⚠️ {step.warning}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function GuideTabs() {
  const [active, setActive] = useState(TABS[0].id);
  const [done, setDone] = useState<DoneMap>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setDone(JSON.parse(raw) as DoneMap);
    } catch {
      /* stockage indisponible : la progression reste en mémoire */
    }
    setLoaded(true);
  }, []);

  const toggle = useCallback((id: string) => {
    setDone((previous) => {
      const next = { ...previous, [id]: !previous[id] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    setDone({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const tab = useMemo(
    () => TABS.find((item) => item.id === active) ?? TABS[0],
    [active],
  );

  const allStepIds = useMemo(
    () => [
      ...tab.steps.map((step) => step.id),
      ...(tab.extra?.steps.map((step) => step.id) ?? []),
    ],
    [tab],
  );
  const completed = allStepIds.filter((id) => done[id]).length;
  const percent = allStepIds.length
    ? Math.round((completed / allStepIds.length) * 100)
    : 0;

  return (
    <div className="space-y-4">
      <section className="panel panel-gold rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-gold-200/55">
              Documentation opérationnelle
            </p>
            <h1 className="mt-1 font-display text-xl text-gold-100 sm:text-2xl">
              Procédures : administrateur & mise en ligne
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-gold-100/60">
              Cochez les étapes au fur et à mesure : votre progression reste
              enregistrée dans ce navigateur. Ces pages ne sont accessibles
              qu&apos;à l&apos;administrateur connecté.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="chip">{percent}% complété</span>
            <button
              type="button"
              onClick={resetProgress}
              className="btn-ghost !px-3 !py-1.5 !text-[0.65rem]"
            >
              Réinitialiser
            </button>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-night-950/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-200 via-gold-400 to-gold-500"
            style={{ width: `${loaded ? percent : 0}%`, transition: "width .35s ease" }}
          />
        </div>

        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item.id)}
              className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-[0.7rem] font-bold transition ${
                item.id === active
                  ? "border-gold-300/70 bg-gradient-to-r from-gold-300 to-gold-500 text-[#211303]"
                  : "border-gold-400/20 bg-night-950/50 text-gold-200/70 hover:border-gold-400/45 hover:text-gold-100"
              }`}
            >
              <span aria-hidden="true" className="mr-1.5">
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="animate-fade-in space-y-1">
        <h2 className="font-display text-lg text-gold-100">{tab.title}</h2>
        <p className="max-w-3xl text-xs leading-relaxed text-gold-100/60">
          {tab.subtitle}
        </p>
      </section>

      <div className="space-y-2.5">
        {tab.steps.map((step, index) => (
          <StepCard
            key={step.id}
            step={step}
            index={index}
            done={Boolean(done[step.id])}
            onToggle={() => toggle(step.id)}
          />
        ))}
      </div>

      {tab.extra && (
        <details className="panel overflow-hidden rounded-2xl">
          <summary className="cursor-pointer px-4 py-3 text-xs font-bold text-gold-200">
            {tab.extra.title}
          </summary>
          <div className="space-y-2.5 border-t border-gold-400/12 p-3">
            {tab.extra.steps.map((step, index) => (
              <StepCard
                key={step.id}
                step={step}
                index={index}
                done={Boolean(done[step.id])}
                onToggle={() => toggle(step.id)}
              />
            ))}
          </div>
        </details>
      )}

      {tab.checklist && (
        <section className="panel rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base text-gold-100">
              {tab.checklist.title}
            </h3>
            <span className="chip">À cocher</span>
          </div>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {tab.checklist.items.map((item, index) => {
              const id = `${tab.id}-check-${index}`;
              const checked = Boolean(done[id]);
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    className={`flex w-full items-start gap-2 rounded-xl border px-3 py-2 text-left text-[0.72rem] leading-relaxed transition ${
                      checked
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100/80"
                        : "border-gold-400/15 bg-night-950/40 text-gold-100/70 hover:border-gold-400/35"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[0.6rem] ${
                        checked
                          ? "border-emerald-300/70 bg-emerald-400/30 text-emerald-100"
                          : "border-gold-400/40 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <span>{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="panel rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base text-gold-100">
            Dépannage : erreurs fréquentes et solutions
          </h3>
          <span className="chip">{troubleshooting.length} cas</span>
        </div>
        <div className="scroll-area mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[0.72rem]">
            <thead className="bg-night-950/60 text-[0.55rem] uppercase tracking-[0.12em] text-gold-200/50">
              <tr>
                <th className="px-3 py-2">Symptôme</th>
                <th className="px-3 py-2">Cause probable</th>
                <th className="px-3 py-2">Solution</th>
              </tr>
            </thead>
            <tbody>
              {troubleshooting.map((row) => (
                <tr
                  key={row.problem}
                  className="border-t border-gold-400/10 align-top text-gold-100/70"
                >
                  <td className="px-3 py-2 font-semibold text-gold-100/85">
                    {row.problem}
                  </td>
                  <td className="px-3 py-2">{row.cause}</td>
                  <td className="px-3 py-2 text-emerald-100/80">{row.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-center text-[0.62rem] text-gold-200/35">
        La même procédure, en version écrite, se trouve dans le fichier README.md
        du projet. Pensez à changer ADMIN_PIN et ADMIN_SECRET avant la mise en
        ligne.
      </p>
    </div>
  );
}
