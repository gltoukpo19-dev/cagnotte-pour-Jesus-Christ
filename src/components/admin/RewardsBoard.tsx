"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import {
  generateRewardLinkAction,
  markRewardSentAction,
  type RewardActionState,
} from "@/app/admin/actions";
import {
  rewardWhatsappLink,
  rewardWhatsappMessage,
  type Provider,
} from "@/lib/rewards";
import { formatFcfa, formatDateTime } from "@/lib/format";

type Winner = {
  id: number;
  firstName: string;
  lastName: string;
  whatsapp: string;
  amount: number;
  totalRaw: number;
  gamesPlayed: number;
  attemptsUsed: number;
};

type Transfer = {
  id: number;
  participantId: number;
  company: string;
  beneficiaryName: string;
  fields: Record<string, string>;
  personalVerse: string;
  token: string;
  status: string;
  linkSentAt: string | null;
  createdAt: string;
  amount: number;
};

function CopyButton({ text, label = "Copier le lien" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          if (!navigator.clipboard) throw new Error("clipboard");
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          window.prompt("Copiez ce lien :", text);
        }
        window.setTimeout(() => setCopied(false), 1800);
      }}
      className="btn-ghost !px-3 !py-1.5 !text-[0.68rem]"
    >
      {copied ? "Copié ✓" : label}
    </button>
  );
}

function RewardCard({
  winner,
  transfer,
  providers,
  verses,
  campaignLabel,
}: {
  winner: Winner;
  transfer: Transfer | undefined;
  providers: Provider[];
  verses: string[];
  campaignLabel: string;
}) {
  const [providerId, setProviderId] = useState(transfer?.company ?? "wu");
  const [fields, setFields] = useState<Record<string, string>>(transfer?.fields ?? {});
  const [beneficiary, setBeneficiary] = useState(transfer?.beneficiaryName ?? "");
  const [verseChoice, setVerseChoice] = useState(
    transfer?.personalVerse && verses.includes(transfer.personalVerse) ? "__select__" : "__custom__",
  );
  const [verseCustom, setVerseCustom] = useState(
    transfer?.personalVerse && !verses.includes(transfer.personalVerse)
      ? transfer.personalVerse
      : "",
  );
  const [origin, setOrigin] = useState("");
  const [state, formAction, pending] = useActionState<RewardActionState, FormData>(
    generateRewardLinkAction,
    null,
  );

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const provider = useMemo(
    () => providers.find((p) => p.id === providerId) ?? providers[0],
    [providerId, providers],
  );

  const personalVerse =
    verseChoice === "__custom__" ? verseCustom.trim() : verses[Number(verseChoice)] ?? "";

  const rewardUrl = transfer ? `${origin}/recompense/${transfer.token}` : "";
  const waMessage = rewardWhatsappMessage({
    firstName: winner.firstName,
    amount: winner.amount,
    url: rewardUrl || "(lien généré à l'enregistrement)",
    campaignLabel,
  });

  return (
    <article className="panel rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg text-gold-100">
            {winner.lastName} {winner.firstName}
          </h2>
          <p className="text-[0.66rem] text-gold-200/55">
            {winner.whatsapp} · {winner.gamesPlayed} partie(s) · {winner.attemptsUsed}{" "}
            essai(s)
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-xl text-gold-100 glow-gold">
            {formatFcfa(winner.amount)}
          </p>
          <p className="text-[0.6rem] uppercase tracking-[0.12em] text-gold-200/50">
            montant officiel (total brut {formatFcfa(winner.totalRaw)})
          </p>
          <span
            className={`chip mt-1 ${transfer?.status === "sent" ? "!border-emerald-300/50 !bg-emerald-400/15 !text-emerald-100" : ""}`}
          >
            {transfer
              ? transfer.status === "sent"
                ? "✅ Transmise"
                : "🔗 Lien généré"
              : "⏳ En attente"}
          </span>
        </div>
      </div>

      {transfer ? (
        <div className="mt-4 space-y-3">
          <div className="grid gap-2 rounded-xl border border-gold-400/15 bg-night-950/45 p-3 text-xs text-gold-100/75 sm:grid-cols-2">
            <p>
              <strong className="text-gold-200">Compagnie :</strong>{" "}
              {providers.find((p) => p.id === transfer.company)?.label ?? transfer.company}
            </p>
            <p>
              <strong className="text-gold-200">Bénéficiaire :</strong>{" "}
              {transfer.beneficiaryName}
            </p>
            {provider.fields.map((f) =>
              transfer.fields[f.key] ? (
                <p key={f.key}>
                  <strong className="text-gold-200">{f.label.split("—")[0].trim()} :</strong>{" "}
                  {transfer.fields[f.key]}
                </p>
              ) : null,
            )}
            <p className="sm:col-span-2">
              <strong className="text-gold-200">Verset personnel :</strong>{" "}
              <em>{transfer.personalVerse}</em>
            </p>
            <p className="text-gold-200/50">
              Généré le {formatDateTime(transfer.createdAt)}
              {transfer.linkSentAt && ` · transmis le ${formatDateTime(transfer.linkSentAt)}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded-lg border border-gold-400/15 bg-night-950/60 px-2 py-1 text-[0.62rem] text-gold-200/80">
              {rewardUrl}
            </code>
            <CopyButton text={rewardUrl} />
            <a
              href={rewardWhatsappLink(winner.whatsapp, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[0.7rem] font-bold text-emerald-100 hover:bg-emerald-500/25"
            >
              WhatsApp (message préparé) ↗
            </a>
            {transfer.status !== "sent" && (
              <form action={markRewardSentAction}>
                <input type="hidden" name="transferId" value={transfer.id} />
                <button type="submit" className="btn-gold !px-4 !py-2 !text-[0.72rem]">
                  📨 Transmission de la récompense
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <form
          action={formAction}
          onSubmit={(event) => {
            const input = event.currentTarget.querySelector(
              "input[name=fieldsJson]",
            ) as HTMLInputElement | null;
            if (input) input.value = JSON.stringify(fields);
          }}
          className="mt-4 space-y-3"
        >
          <input type="hidden" name="participantId" value={winner.id} />
          <input type="hidden" name="amount" value={winner.amount} />
          <input type="hidden" name="fieldsJson" value="" />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`company-${winner.id}`} className="label">
                Compagnie du transfert effectué
              </label>
              <select
                id={`company-${winner.id}`}
                name="company"
                value={providerId}
                onChange={(event) => {
                  setProviderId(event.target.value);
                  setFields({});
                }}
                className="field"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`benef-${winner.id}`} className="label">
                Bénéficiaire (nom exact du transfert)
              </label>
              <input
                id={`benef-${winner.id}`}
                name="beneficiaryName"
                value={beneficiary}
                onChange={(e) => setBeneficiary(e.target.value)}
                required
                placeholder="Nom et prénom tels qu'envoyés"
                className="field"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {provider.fields.map((field) => (
              <div key={field.key}>
                <label htmlFor={`f-${winner.id}-${field.key}`} className="label">
                  {field.label}
                  {field.required && <span className="text-rose-300"> *</span>}
                </label>
                <input
                  id={`f-${winner.id}-${field.key}`}
                  value={fields[field.key] ?? ""}
                  placeholder={field.placeholder}
                  onChange={(e) =>
                    setFields((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="field"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor={`verse-${winner.id}`} className="label">
              Verset biblique personnel pour ce gagnant
            </label>
            <select
              id={`verse-${winner.id}`}
              value={verseChoice}
              onChange={(e) => setVerseChoice(e.target.value)}
              className="field mb-2"
            >
              <option value="__select__">— Choisir un verset —</option>
              {verses.map((v, i) => (
                <option key={i} value={String(i)}>
                  {v}
                </option>
              ))}
              <option value="__custom__">✍️ Verset personnalisé…</option>
            </select>
            {verseChoice === "__custom__" && (
              <input
                value={verseCustom}
                onChange={(e) => setVerseCustom(e.target.value)}
                placeholder="Votre verset personnalisé avec référence…"
                className="field"
              />
            )}
            <input type="hidden" name="personalVerse" value={personalVerse} />
            {/* le champ hidden est rempli au submit */}
          </div>

          {state?.error && (
            <p className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-100">
              {state.error}
            </p>
          )}
          {state?.success && state.token && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3">
              <p className="text-xs font-semibold text-emerald-100">{state.success}</p>
              <p className="mt-1 break-all font-mono text-[0.62rem] text-emerald-200/80">
                {origin}/recompense/{state.token}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={pending}
            className="btn-gold"
            onClick={(e) => {
              const form = e.currentTarget.form;
              if (form) {
                const input = form.querySelector("input[name=personalVerse]") as HTMLInputElement;
                if (input) input.value = personalVerse;
              }
            }}
          >
            {pending ? "Génération…" : "🔗 GÉNÉRER LE LIEN DE RÉCOMPENSE"}
          </button>
        </form>
      )}
    </article>
  );
}

export function RewardsBoard({
  winners,
  transfers,
  providers,
  verses,
  campaignLabel,
}: {
  winners: Winner[];
  transfers: Transfer[];
  providers: Provider[];
  verses: string[];
  campaignLabel: string;
}) {
  return (
    <div className="space-y-4">
      {winners.map((winner) => (
        <RewardCard
          key={winner.id}
          winner={winner}
          transfer={transfers.find((t) => t.participantId === winner.id)}
          providers={providers}
          verses={verses}
          campaignLabel={campaignLabel}
        />
      ))}
    </div>
  );
}
