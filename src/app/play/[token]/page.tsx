import type { Metadata } from "next";
import Link from "next/link";
import { GameExperience } from "@/components/game/GameExperience";
import { BrandMark } from "@/components/Brand";
import { GameRuleError, getPlayState, type PlayState } from "@/lib/game-engine";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mon jeu — Combien puis-je remporter pour Jésus Christ ?",
  robots: { index: false, follow: false },
};

export default async function PlayPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  let state: PlayState | null = null;
  let errorMessage: string | null = null;

  try {
    state = await getPlayState(decodeURIComponent(token));
  } catch (error) {
    errorMessage =
      error instanceof GameRuleError
        ? error.message
        : "Impossible d'ouvrir la partie pour le moment. Vérifiez votre lien puis réessayez.";
  }

  if (!state) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-5 py-12">
        <div className="panel panel-gold w-full p-7 text-center animate-rise">
          <BrandMark size={64} />
          <h1 className="mt-5 font-display text-2xl text-gold-100">
            Lien de jeu non reconnu
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gold-100/70">
            {errorMessage ??
              "Ce lien n'est pas valide ou la campagne a été clôturée."}
          </p>
          <p className="mt-4 rounded-xl border border-gold-400/25 bg-night-950/50 px-4 py-3 text-xs text-gold-200/70">
            Chaque participant reçoit un lien personnel par WhatsApp, valable
            pour 12 parties. Contactez l&apos;administrateur du jeu Vino-Esvi si
            vous pensez qu&apos;il s&apos;agit d&apos;une erreur.
          </p>
          <Link href="/" className="btn-ghost mt-6">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    );
  }

  return <GameExperience token={decodeURIComponent(token)} initialState={state} />;
}
