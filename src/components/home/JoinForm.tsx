"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function JoinForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const raw = value.trim();
    if (!raw) {
      setError("Collez votre lien personnel ou son code pour entrer.");
      return;
    }
    let token = raw;
    const match = raw.match(/\/play\/([^/?#\s]+)/);
    if (match) token = match[1];
    token = token.replace(/^\/+|\/+$/g, "");
    if (!/^[A-Za-z0-9._-]{4,80}$/.test(token)) {
      setError("Ce lien ne semble pas valide. Copiez-le en entier depuis WhatsApp.");
      return;
    }
    router.push(`/play/${encodeURIComponent(token)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor="game-link" className="label">
        Votre lien personnel reçu par WhatsApp
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="game-link"
          name="game-link"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="https://…/play/vino-xxxxxxxx"
          inputMode="url"
          autoComplete="off"
          className="field flex-1"
        />
        <button type="submit" className="btn-gold shrink-0">
          Entrer dans le jeu
          <span aria-hidden="true">→</span>
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs font-semibold text-rose-300" role="alert">
          {error}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-gold-200/55">
        Un seul lien par participant, valable pour 12 parties (les 12 tribus
        d&apos;Israël). Ce lien est délivré uniquement par l&apos;administrateur
        du jeu.
      </p>
    </form>
  );
}
