"use client";

import { useActionState, useState } from "react";
import { saveGroupsAction, saveThemeAction, type ActionState } from "@/app/admin/actions";
import { THEMES } from "@/lib/themes";
import type { StoredGroup } from "@/lib/constants";

type Row = { amount: string; questions: string; title: string };

function toRows(groups: StoredGroup[]): Row[] {
  return groups.map((g) => ({
    amount: String(g.amount),
    questions: String(g.questions),
    title: g.title ?? "",
  }));
}

export function AppearanceEditor({
  currentThemeIndex,
  groups,
}: {
  currentThemeIndex: number;
  groups: StoredGroup[];
}) {
  const [rows, setRows] = useState<Row[]>(() => toRows(groups));
  const [state, formAction, pending] = useActionState(saveGroupsAction, null);
  const [json, setJson] = useState("");

  function update(index: number, key: keyof Row, value: string) {
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  }
  function addRow() {
    setRows((prev) => [
      ...prev,
      { amount: String((Number(prev[prev.length - 1]?.amount) || 0) + 25000), questions: "25", title: "" },
    ]);
  }
  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }
  function buildJson(): string {
    return JSON.stringify(
      rows
        .map((row) => ({
          amount: Number(row.amount),
          questions: Number(row.questions),
          title: row.title.trim() || undefined,
        }))
        .filter((row) => Number.isFinite(row.amount) && Number.isFinite(row.questions)),
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
      {/* Thème */}
      <form action={saveThemeAction} className="space-y-3">
        <div>
          <label htmlFor="themeIndex" className="label">
            Thème (couleurs + polices) des participants
          </label>
          <select
            id="themeIndex"
            name="themeIndex"
            defaultValue={String(currentThemeIndex)}
            className="field"
          >
            {THEMES.map((theme, index) => (
              <option key={theme.id} value={index}>
                {theme.label} — {theme.displayFont} / {theme.bodyFont}
              </option>
            ))}
          </select>
        </div>
        <p className="text-[0.66rem] leading-relaxed text-gold-200/50">
          À chaque <strong>nouvelle campagne</strong>, le thème tourne
          automatiquement au suivant. Vous pouvez aussi le choisir ici
          manuellement.
        </p>
        <button type="submit" className="btn-ghost">
          Appliquer ce thème
        </button>
      </form>

      {/* Groupes de montants */}
      <form
        action={formAction}
        onSubmit={(event) => {
          setJson(buildJson());
          // le champ hidden est rempli via l'état au moment du submit
          const input = (event.currentTarget.querySelector(
            "input[name=groupsJson]",
          ) as HTMLInputElement | null);
          if (input) input.value = buildJson();
        }}
        className="space-y-3"
      >
        <p className="label">Groupes de montants pour les prochaines campagnes</p>
        <div className="space-y-2">
          {rows.map((row, index) => (
            <div key={index} className="grid grid-cols-[1fr_90px_1.2fr_auto] items-center gap-2">
              <input
                aria-label={`Montant ${index + 1} (FCFA)`}
                value={row.amount}
                inputMode="numeric"
                onChange={(e) => update(index, "amount", e.target.value.replace(/\D/g, ""))}
                className="field !py-1.5 !text-xs"
                placeholder="25000"
              />
              <input
                aria-label={`Questions ${index + 1}`}
                value={row.questions}
                inputMode="numeric"
                onChange={(e) => update(index, "questions", e.target.value.replace(/\D/g, ""))}
                className="field !py-1.5 !text-xs"
                placeholder="25"
              />
              <input
                aria-label={`Titre ${index + 1}`}
                value={row.title}
                onChange={(e) => update(index, "title", e.target.value)}
                className="field !py-1.5 !text-xs"
                placeholder="Titre (optionnel)"
              />
              <button
                type="button"
                onClick={() => removeRow(index)}
                disabled={rows.length <= 2}
                className="rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 py-1.5 text-[0.65rem] font-bold text-rose-100 disabled:opacity-40"
                title="Supprimer ce groupe"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addRow}
            disabled={rows.length >= 6}
            className="btn-ghost !px-3 !py-1.5 !text-[0.68rem]"
          >
            + Ajouter un groupe
          </button>
          <button type="submit" disabled={pending} className="btn-gold !px-4 !py-2 !text-[0.75rem]">
            {pending ? "Enregistrement…" : "Enregistrer les groupes"}
          </button>
        </div>
        <input type="hidden" name="groupsJson" value={json} />
        {state?.error && (
          <p className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-100">
            {state.error}
          </p>
        )}
        {state?.success && (
          <p className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-100">
            {state.success}
          </p>
        )}
        <p className="text-[0.66rem] leading-relaxed text-gold-200/50">
          2 à 6 groupes, montants uniques, 5 à 500 questions chacun (les{" "}
          {5} questions bonus s&apos;ajoutent automatiquement). S&apos;applique
          aux <strong>nouvelles parties</strong> ; les parties en cours gardent
          leur montant.
        </p>
      </form>
    </div>
  );
}
