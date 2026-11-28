"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[vino-esvi]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-5 py-12">
      <div className="panel w-full p-8 text-center animate-rise">
        <span className="text-4xl" aria-hidden="true">
          🕊️
        </span>
        <h1 className="mt-4 font-display text-2xl text-gold-100">
          Une interruption sur le chemin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gold-100/65">
          Le jeu n&apos;a pas pu charger cette page. Votre partie et vos essais
          sont conservés côté serveur : vous pouvez réessayer sans perdre votre
          progression.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={reset} className="btn-gold">
            Réessayer
          </button>
          <a href="/" className="btn-ghost">
            Accueil
          </a>
        </div>
      </div>
    </div>
  );
}
