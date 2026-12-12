import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { rewardTransfers } from "@/db/schema";
import { CrucifixLogo } from "@/components/CrucifixLogo";
import { AuthorLine } from "@/components/AuthorCredit";
import { MINISTRY_VERSE, NEXT_CAMPAIGN_WORD, WITHDRAWAL_INSTRUCTIONS, getProvider } from "@/lib/rewards";
import { formatDate, formatDateTime, formatFcfa } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ma fiche de récompense Vino-Esvi",
  robots: { index: false, follow: false, nocache: true },
};

export default async function RewardVoucherPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  // Un seul lien par gagnant : le token identifie UN transfert, jamais un autre.
  const rows = await db
    .select()
    .from(rewardTransfers)
    .where(eq(rewardTransfers.token, decodeURIComponent(token)))
    .limit(1);
  const transfer = rows[0];
  if (!transfer) notFound();

  const provider = getProvider(transfer.company);
  const fields = provider
    ? provider.fields
        .map((f) => ({ label: f.label, value: transfer.fields[f.key] }))
        .filter((f) => f.value)
    : Object.entries(transfer.fields).map(([label, value]) => ({ label, value }));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 pb-10 pt-6 sm:px-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CrucifixLogo size={44} />
          <div>
            <p className="font-display text-lg font-semibold tracking-[0.22em] text-gold-200">
              VINO-ESVI
            </p>
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-gold-200/55">
              Vie Nouvelle Espérance Vivante · 1 Pierre 1:3
            </p>
          </div>
        </div>
        <span className="chip">🔒 Fiche personnelle</span>
      </header>

      <main className="mt-5 flex-1">
        <div className="panel panel-gold overflow-hidden rounded-3xl">
          {/* En-tête de cérémonie */}
          <div className="relative bg-gradient-to-br from-royal-700/70 via-night-900/80 to-ember-600/40 px-6 py-8 text-center">
            <span className="text-4xl" aria-hidden="true">🏆</span>
            <p className="mt-2 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-gold-200/70">
              Fiche de récompense
            </p>
            <h1 className="mt-2 font-display text-2xl text-gold-100 sm:text-3xl">
              Félicitations, {transfer.beneficiaryName} !
            </h1>
            <p className="mt-2 text-xs text-gold-100/75">
              Campagne <strong className="text-gold-100">{transfer.campaignLabel}</strong>
              <br />
              du {formatDate(transfer.campaignStartedAt)} au{" "}
              {formatDateTime(transfer.campaignEndsAt)}
            </p>
            <div className="mx-auto mt-5 w-fit rounded-3xl border border-gold-300/40 bg-night-950/60 px-8 py-4">
              <p className="font-display text-4xl text-gold-100 glow-gold">
                {formatFcfa(transfer.amount)}
              </p>
              <p className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-200/60">
                ta récompense remportée
              </p>
            </div>
            <p className="mx-auto mt-4 max-w-md text-[0.72rem] leading-relaxed text-gold-100/75">
              Merci d&apos;avoir joué pour la gloire de Dieu. Cette récompense est le
              fruit de ta persévérance dans la connaissance de la Parole.
            </p>
          </div>

          <div className="space-y-5 px-5 py-6 sm:px-7">
            {/* Versets */}
            <div className="rounded-2xl border border-gold-300/40 bg-gradient-to-br from-gold-400/15 to-night-950/50 p-4 text-center">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-300/80">
                Verset du ministère
              </p>
              <p className="mt-1 font-display text-sm text-gold-100">{MINISTRY_VERSE}</p>
              <div className="divider-gold my-3" />
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-300/80">
                🎁 Ton verset personnel
              </p>
              <p className="mt-1 font-display text-base text-gold-100">
                <em>{transfer.personalVerse}</em>
              </p>
            </div>

            {/* Transfert */}
            <div>
              <h2 className="font-display text-base text-gold-100">
                📤 Informations de ton transfert
              </h2>
              <p className="mt-1 text-[0.68rem] text-gold-200/55">
                Transfert effectué par l&apos;administrateur auprès de{" "}
                <strong className="text-gold-200">
                  {provider?.label ?? transfer.company}
                </strong>
                . L&apos;application Vino-Esvi n&apos;a réalisé aucun transfert d&apos;argent.
              </p>
              <div className="mt-2 overflow-hidden rounded-xl border border-gold-400/15">
                <table className="w-full text-left text-xs">
                  <tbody>
                    <tr className="border-b border-gold-400/10 bg-night-950/40">
                      <td className="px-3 py-2 text-gold-200/55">Bénéficiaire</td>
                      <td className="px-3 py-2 font-bold text-gold-100">
                        {transfer.beneficiaryName}
                      </td>
                    </tr>
                    {fields.map((field) => (
                      <tr key={field.label} className="border-b border-gold-400/10">
                        <td className="px-3 py-2 text-gold-200/55">{field.label}</td>
                        <td className="px-3 py-2 font-semibold text-gold-100">
                          {field.value}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-night-950/40">
                      <td className="px-3 py-2 text-gold-200/55">Montant de la récompense</td>
                      <td className="px-3 py-2 font-bold text-gold-100">
                        {formatFcfa(transfer.amount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Instructions */}
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-emerald-200/80">
                Comment retirer ta récompense
              </p>
              <ul className="mt-2 space-y-1.5 text-[0.72rem] text-gold-100/75">
                {WITHDRAWAL_INSTRUCTIONS.map((step) => (
                  <li key={step} className="flex gap-2">
                    <span className="text-emerald-300">✓</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mot pour la prochaine campagne */}
            <div className="rounded-xl border border-gold-400/25 bg-night-950/50 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-gold-200/55">
                🕊️ Un mot pour la prochaine campagne
              </p>
              <p className="mt-2 text-[0.75rem] leading-relaxed text-gold-100/80">
                {NEXT_CAMPAIGN_WORD}
              </p>
            </div>

            <p className="text-center text-[0.62rem] text-gold-200/45">
              Fiche générée le {formatDateTime(transfer.createdAt)}
              {transfer.linkSentAt && ` · transmise le ${formatDateTime(transfer.linkSentAt)}`}
              <br />
              Ce lien est unique et personnel : il ne donne accès qu&apos;à TA fiche.
            </p>
          </div>
        </div>
      </main>

      <footer className="mt-6 flex flex-col items-center gap-1 text-center">
        <div className="divider-gold w-full max-w-md" />
        <AuthorLine />
        <Link href="/" className="text-[0.66rem] text-gold-200/45 hover:text-gold-200">
          Accueil Vino-Esvi
        </Link>
      </footer>
    </div>
  );
}
