import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { games, participants, rewardTransfers } from "@/db/schema";
import { RewardsBoard } from "@/components/admin/RewardsBoard";
import { PROVIDERS, PERSONAL_VERSES, MINISTRY_VERSE, NEXT_CAMPAIGN_WORD } from "@/lib/rewards";
import { buildCampaignReport, type AmountGroup } from "@/lib/constants";
import { getConfiguredGroups, loadSettings } from "@/lib/game-engine";
import { formatDate, formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminRewardsPage() {
  const settings = await loadSettings();
  const groups = await getConfiguredGroups();
  const endsAt = settings.campaignEndsAt ? new Date(settings.campaignEndsAt) : null;
  const campaignEnded = Boolean(endsAt && endsAt.getTime() < Date.now());

  if (!campaignEnded) {
    return (
      <div className="panel panel-gold mx-auto max-w-2xl p-7 text-center">
        <span className="text-4xl" aria-hidden="true">🏆</span>
        <h1 className="mt-3 font-display text-2xl text-gold-100">
          Distribution des récompenses
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-gold-100/70">
          Ce menu s&apos;ouvre automatiquement à la date de clôture de la campagne
          ({endsAt ? formatDateTime(endsAt) : "non fixée"}).
        </p>
        <p className="mt-2 text-xs text-gold-200/50">
          À la clôture, la liste des gagnants, leurs montants officiels et les
          liens individuels de récompense apparaîtront ici.
        </p>
      </div>
    );
  }

  const campaignStart = settings.campaignStartedAt
    ? new Date(settings.campaignStartedAt)
    : null;

  const [participantRows, gameRows, transferRows] = await Promise.all([
    db.select().from(participants).orderBy(desc(participants.createdAt)),
    db
      .select()
      .from(games)
      .where(
        campaignStart
          ? gte(games.startedAt, campaignStart)
          : undefined,
      ),
    db.select().from(rewardTransfers).orderBy(desc(rewardTransfers.createdAt)),
  ]);

  const gamesByParticipant = new Map<number, typeof gameRows>();
  for (const game of gameRows) {
    const list = gamesByParticipant.get(game.participantId) ?? [];
    list.push(game);
    gamesByParticipant.set(game.participantId, list);
  }

  // Gagnants : participants ayant joué pendant la campagne ET remporté > 0
  // (montant officiel calculé automatiquement, jamais ressaisi).
  const winners = participantRows
    .map((participant) => {
      const playerGames = gamesByParticipant.get(participant.id) ?? [];
      if (playerGames.length === 0) return null;
      const report = buildCampaignReport(
        playerGames,
        groups as AmountGroup[],
        participant.attemptsUsed,
        settings.attemptsLimit,
      );
      if (report.amount <= 0) return null;
      return {
        participant,
        amount: report.amount,
        totalRaw: report.totalRaw,
        attemptsUsed: participant.attemptsUsed,
        gamesPlayed: playerGames.length,
      };
    })
    .filter((item) => item !== null);

  const transfers = transferRows.map((transfer) => ({
    id: transfer.id,
    participantId: transfer.participantId,
    company: transfer.company,
    beneficiaryName: transfer.beneficiaryName,
    fields: transfer.fields,
    personalVerse: transfer.personalVerse,
    token: transfer.token,
    status: transfer.status,
    linkSentAt: transfer.linkSentAt ? new Date(transfer.linkSentAt).toISOString() : null,
    createdAt: new Date(transfer.createdAt).toISOString(),
    amount: transfer.amount,
  }));

  return (
    <div className="space-y-5">
      <section className="panel panel-gold rounded-3xl p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-gold-200/55">
              Campagne clôturée
            </p>
            <h1 className="mt-1 font-display text-2xl text-gold-100">
              🏆 Distribution des récompenses — {settings.campaignLabel}
            </h1>
            <p className="mt-1 text-xs text-gold-100/60">
              Du {formatDate(settings.campaignStartedAt)} au{" "}
              {formatDateTime(settings.campaignEndsAt)} · {winners.length} gagnant(s)
              · L&apos;application n&apos;effectue aucun transfert : vous enregistrez
              ici les transferts faits chez Ria, WU, MoneyGram, etc.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[0.65rem] font-bold">
            <span className="chip">{winners.length} gagnants</span>
            <span className="chip">
              {transfers.filter((t) => t.status === "sent").length} transmis
            </span>
            <span className="chip">
              {transfers.filter((t) => t.status !== "sent").length} en attente
            </span>
          </div>
        </div>
        <p className="mt-3 rounded-xl border border-gold-400/20 bg-night-950/50 px-4 py-2 text-[0.66rem] leading-relaxed text-gold-200/60">
          Verset du ministère (sur chaque fiche) : <em>{MINISTRY_VERSE}</em> · Mot
          pour la prochaine campagne : <em>{NEXT_CAMPAIGN_WORD.slice(0, 80)}…</em>
        </p>
      </section>

      {winners.length === 0 ? (
        <div className="panel rounded-3xl p-6 text-center text-sm text-gold-100/60">
          Aucun participant n&apos;a remporté de récompense financière sur cette
          campagne (montant officiel = 0 pour tous).
        </div>
      ) : (
        <RewardsBoard
          winners={winners.map((w) => ({
            id: w.participant.id,
            firstName: w.participant.firstName,
            lastName: w.participant.lastName,
            whatsapp: w.participant.whatsapp,
            amount: w.amount,
            totalRaw: w.totalRaw,
            gamesPlayed: w.gamesPlayed,
            attemptsUsed: w.attemptsUsed,
          }))}
          transfers={transfers}
          providers={PROVIDERS.map((p) => ({ id: p.id, label: p.label, fields: p.fields }))}
          verses={PERSONAL_VERSES}
          campaignLabel={settings.campaignLabel}
        />
      )}
    </div>
  );
}
