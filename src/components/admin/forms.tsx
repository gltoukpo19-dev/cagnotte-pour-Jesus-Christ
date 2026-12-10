"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createParticipantAction,
  createQuestionAction,
  loginAction,
  saveCampaignAction,
  updateParticipantAction,
  type ActionState,
} from "@/app/admin/actions";
import { REMINDER_MESSAGE } from "@/lib/constants";

function Feedback({ state }: { state: ActionState }) {
  if (!state) return null;
  if (state.error) {
    return (
      <p className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-100">
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-100">
        {state.success}
      </p>
    );
  }
  return null;
}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, null);
  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="pin" className="label">
          Code administrateur
        </label>
        <input
          id="pin"
          name="pin"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="field"
        />
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className="btn-gold w-full">
        {pending ? "Vérification…" : "Accéder au tableau de bord"}
      </button>
    </form>
  );
}

export function CreateParticipantForm() {
  const [state, formAction, pending] = useActionState(createParticipantAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="lastName" className="label">
            Nom
          </label>
          <input
            id="lastName"
            name="lastName"
            required
            minLength={2}
            placeholder="Kouassi"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="firstName" className="label">
            Prénom(s)
          </label>
          <input
            id="firstName"
            name="firstName"
            required
            minLength={2}
            placeholder="Jean-Baptiste"
            className="field"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="whatsapp" className="label">
            Numéro WhatsApp
          </label>
          <input
            id="whatsapp"
            name="whatsapp"
            required
            inputMode="tel"
            placeholder="+225 07 00 00 00 00"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="notes" className="label">
            Note interne (optionnel)
          </label>
          <input
            id="notes"
            name="notes"
            placeholder="Ex. église, ville…"
            className="field"
          />
        </div>
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className="btn-gold w-full sm:w-auto">
        {pending ? "Création du lien…" : "Enregistrer et générer le lien"}
      </button>
    </form>
  );
}

export function CampaignForm({
  label,
  endsAt,
  attemptsLimit,
  pauseMinutes,
}: {
  label: string;
  endsAt: string;
  attemptsLimit: number;
  pauseMinutes: number;
}) {
  const [state, formAction, pending] = useActionState(saveCampaignAction, null);
  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="campaignLabel" className="label">
          Nom de la campagne
        </label>
        <input
          id="campaignLabel"
          name="campaignLabel"
          defaultValue={label}
          required
          className="field"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label htmlFor="campaignEndsAt" className="label">
            Fin des 12 parties
          </label>
          <input
            id="campaignEndsAt"
            name="campaignEndsAt"
            type="datetime-local"
            defaultValue={endsAt}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="attemptsLimit" className="label">
            Essais par participant
          </label>
          <input
            id="attemptsLimit"
            name="attemptsLimit"
            type="number"
            min={1}
            max={12}
            defaultValue={attemptsLimit}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="pauseMinutes" className="label">
            Pause (minutes)
          </label>
          <input
            id="pauseMinutes"
            name="pauseMinutes"
            type="number"
            min={1}
            max={120}
            defaultValue={pauseMinutes}
            className="field"
          />
        </div>
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className="btn-gold w-full sm:w-auto">
        {pending ? "Enregistrement…" : "Enregistrer les paramètres"}
      </button>
    </form>
  );
}

export function QuestionForm() {
  const [state, formAction, pending] = useActionState(createQuestionAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="category" className="label">
            Catégorie
          </label>
          <select id="category" name="category" className="field">
            <option value="reflexion">Profonde réflexion</option>
            <option value="verset">Verset à identifier</option>
            <option value="image">Image à identifier</option>
          </select>
        </div>
        <div>
          <label htmlFor="reference" className="label">
            Référence biblique
          </label>
          <input
            id="reference"
            name="reference"
            required
            placeholder="Exode 3:14"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="imageUrl" className="label">
            Image — coller une URL (optionnel)
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            placeholder="https://… ou data:image/…"
            className="field"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="imageFile" className="label">
            Image — ou envoyer un fichier (recommandé pour « image à identifier »)
          </label>
          <input
            id="imageFile"
            name="imageFile"
            type="file"
            accept="image/*"
            className="field !py-2 file:mr-3 file:rounded-full file:border-0 file:bg-gold-400/20 file:px-3 file:py-1 file:text-[0.7rem] file:font-bold file:text-gold-100"
          />
          <p className="mt-1 text-[0.62rem] leading-relaxed text-gold-200/50">
            Le fichier est automatiquement réduit (768 px, WebP) puis <strong>embarqué
            dans la question</strong> : l&apos;image s&apos;affichera partout, sans
            dépendre du dossier /public. 8 Mo max. Aucun personnage : uniquement des
            scènes/symboles bibliques.
          </p>
        </div>
      </div>
      <div>
        <label htmlFor="prompt" className="label">
          Question
        </label>
        <textarea id="prompt" name="prompt" required rows={2} className="field" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((index) => (
          <div key={index}>
            <label htmlFor={`option${index}`} className="label">
              Proposition {String.fromCharCode(65 + index)}
            </label>
            <input
              id={`option${index}`}
              name={`option${index}`}
              required
              className="field"
            />
          </div>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="correctIndex" className="label">
            Bonne réponse
          </label>
          <select id="correctIndex" name="correctIndex" className="field">
            <option value="0">A</option>
            <option value="1">B</option>
            <option value="2">C</option>
            <option value="3">D</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="explanation" className="label">
            Explication / leçon
          </label>
          <input
            id="explanation"
            name="explanation"
            required
            className="field"
          />
        </div>
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className="btn-gold w-full sm:w-auto">
        {pending ? "Ajout…" : "Ajouter à la banque de questions"}
      </button>
    </form>
  );
}

export function EditParticipantForm({
  participant,
}: {
  participant: {
    id: number;
    firstName: string;
    lastName: string;
    whatsapp: string;
    notes: string | null;
  };
}) {
  const [state, formAction, pending] = useActionState(updateParticipantAction, null);
  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="participantId" value={participant.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="edit-lastName" className="label">
            Nom
          </label>
          <input
            id="edit-lastName"
            name="lastName"
            defaultValue={participant.lastName}
            required
            className="field"
          />
        </div>
        <div>
          <label htmlFor="edit-firstName" className="label">
            Prénom(s)
          </label>
          <input
            id="edit-firstName"
            name="firstName"
            defaultValue={participant.firstName}
            required
            className="field"
          />
        </div>
        <div>
          <label htmlFor="edit-whatsapp" className="label">
            WhatsApp
          </label>
          <input
            id="edit-whatsapp"
            name="whatsapp"
            defaultValue={participant.whatsapp}
            required
            className="field"
          />
        </div>
        <div>
          <label htmlFor="edit-notes" className="label">
            Note interne
          </label>
          <input
            id="edit-notes"
            name="notes"
            defaultValue={participant.notes ?? ""}
            className="field"
          />
        </div>
      </div>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className="btn-ghost">
        {pending ? "Mise à jour…" : "Enregistrer la fiche"}
      </button>
    </form>
  );
}

export function ConfirmButton({
  label,
  message,
  className = "btn-danger",
}: {
  label: string;
  message: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}

export function LinkActions({
  token,
  whatsapp,
  participantName,
}: {
  token: string;
  whatsapp: string;
  participantName: string;
}) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const url = `${origin}/play/${token}`;
  const message = `Shalom ${participantName} ! Voici votre lien personnel pour le jeu Vino-Esvi « Combien puis-je remporter pour Jésus Christ ? » : ${url}\n\nCe lien est strictement personnel et ouvre 12 parties (les 12 tribus d'Israël). Que Dieu vous bénisse !`;
  const wa = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={async () => {
          try {
            if (!navigator.clipboard) throw new Error("clipboard indisponible");
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          } catch {
            window.prompt("Copiez ce lien personnel :", url);
            setCopied(false);
          }
        }}
        className="btn-ghost !px-3 !py-1.5 !text-[0.7rem]"
      >
        {copied ? "Lien copié ✓" : "Copier le lien"}
      </button>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[0.7rem] font-bold text-emerald-100 transition hover:bg-emerald-500/25"
      >
        WhatsApp ↗
      </a>
      <span className="max-w-[220px] truncate font-mono text-[0.62rem] text-gold-200/45">
        {token}
      </span>
    </div>
  );
}

export function ReminderLink({
  whatsapp,
  name,
}: {
  whatsapp: string;
  name: string;
}) {
  const digits = whatsapp.replace(/\D/g, "");
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(REMINDER_MESSAGE)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`Envoyer le message de rappel et d'interpellation spirituelle à ${name}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[0.7rem] font-bold text-emerald-100 transition hover:bg-emerald-500/25"
    >
      Rappel WhatsApp ↗
    </a>
  );
}
