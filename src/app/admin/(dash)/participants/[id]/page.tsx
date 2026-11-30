import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gameQuestions, games, participants, questions } from "@/db/schema";
import { ConfirmButton, EditParticipantForm, LinkActions } from "@/components/admin/forms";
import {
  deleteParticipantAction,
  markLinkSentAction,
  regenerateTokenAction,
  resetParticipantAction,
} from "../../../actions";
import { RULES, applyBestAdjustment, findGroup } from "@/lib/constants";
import { formatDate, formatDateTime, formatFcfa } from "@/lib/format";
import { getGroupProgress, loadSettings } from "@/lib/game-engine";

export const dynamic = "force-dynamic";

export default async function ParticipantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const participantId = Number(id);
  if (!Number.isFinite(participantId)) notFound();

  const [rows, settings] = await Promise.all([
    db.select().from(participants).where(eq(participants.id, participantId)).limit(1),
    loadSettings(),
  ]);
  const participant = rows[0];
  if (!participant) notFound();

  const [playerGames, progress] = await Promise.all([
    db
      .select()
      .from(games)
      .where(eq(games.participantId, participantId))
      .orderBy(desc(games.startedAt)),
    getGroupProgress(participantId, null),
  ]);

  const answers =
    playerGames.length > 0
      ? await db
          .select({
            gameId: gameQuestions.gameId,
            position: gameQuestions.position,
            isCorrect: gameQuestions.isCorrect,
            timedOut: gameQuestions.timedOut,
            selectedIndex: gameQuestions.selectedIndex,
            answeredAt: gameQuestions.answeredAt,
            timeSpentMs: gameQuestions.timeSpentMs,
            potDelta: gameQuestions.potDelta,
            graceUsed: gameQuestions.graceUsed,
            reference: questions.reference,
            prompt: questions.prompt,
            category: questions.category,
            options: questions.options,
            correctIndex: questions.correctIndex,
          })
          .from(gameQuestions)
          .innerJoin(questions, eq(questions.id, gameQuestions.questionId))
          .innerJoin(games, eq(games.id, gameQuestions.gameId))
          .where(eq(games.participantId, participantId))
          .orderBy(asc(gameQuestions.gameId), asc(gameQuestions.position))
      : [];

  const blockedUntil = participant.blockedUntil
    ? new Date(participant.blockedUntil)
    : null;

  return (
    <div className="space-y-4">
      <Link
        href="/admin"
        className="text-[0.7rem] font-bold text-gold-300 hover:text-gold-100"
      >
        ← Retour au tableau de bord
      </Link>

      <section className="panel panel-gold rounded-3xl p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-200/55">
              Fiche participant #{participant.id}
            </p>
            <h1 className="mt-1 font-display text-2xl text-gold-100">
              {participant.lastName} {participant.firstName}
            </h1>
            <p className="mt-1 text-xs text-gold-100/60">
              WhatsApp : <strong className="text-gold-200">{participant.whatsapp}</strong>{" "}
              · inscrit le {formatDate(participant.createdAt)}
            </p>
            <p className="mt-1 text-xs text-gold-100/50">
              {participant.notes ?? "Aucune note interne"}
            </p>
            <div className="mt-3">
              <LinkActions
                token={participant.token}
                whatsapp={participant.whatsapp}
                participantName={`${participant.firstName} ${participant.lastName}`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl border border-gold-400/25 bg-night-950/50 px-3 py-2">
              <p className="text-[0.55rem] uppercase tracking-[0.12em] text-gold-200/55">
                Essais
              </p>
              <p className="font-display text-lg text-gold-100">
                {participant.attemptsUsed}/{settings.attemptsLimit}
              </p>
            </div>
            <div className="rounded-xl border border-gold-400/25 bg-night-950/50 px-3 py-2">
              <p className="text-[0.55rem] uppercase tracking-[0.12em] text-gold-200/55">
                Cumulé
              </p>
              <p className="font-display text-lg text-gold-100">
                {formatFcfa(playerGames.reduce((sum, g) => sum + g.pot, 0))}
              </p>
            </div>
            <div className="rounded-xl border border-gold-400/25 bg-night-950/50 px-3 py-2">
              <p className="text-[0.55rem] uppercase tracking-[0.12em] text-gold-200/55">
                Meilleur (ajusté)
              </p>
              <p className="font-display text-lg text-gold-100">
                {formatFcfa(
                  applyBestAdjustment(
                    playerGames.reduce((max, g) => Math.max(max, g.pot), 0),
                    participant.attemptsUsed,
                    settings.attemptsLimit,
                  ),
                )}
              </p>
              <p className="text-[0.58rem] text-gold-200/45">
                brut{" "}
                {formatFcfa(playerGames.reduce((max, g) => Math.max(max, g.pot), 0))}
              </p>
            </div>
            <div className="rounded-xl border border-gold-400/25 bg-night-950/50 px-3 py-2">
              <p className="text-[0.55rem] uppercase tracking-[0.12em] text-gold-200/55">
                Parties
              </p>
              <p className="font-display text-lg text-gold-100">
                {playerGames.length}
              </p>
            </div>
            <div className="rounded-xl border border-gold-400/25 bg-night-950/50 px-3 py-2">
              <p className="text-[0.55rem] uppercase tracking-[0.12em] text-gold-200/55">
                État
              </p>
              <p className="font-display text-sm text-gold-100">
                {blockedUntil && blockedUntil.getTime() > Date.now()
                  ? "Bloqué 40 j"
                  : "Autorisé"}
              </p>
            </div>
          </div>
        </div>

        {blockedUntil && blockedUntil.getTime() > Date.now() && (
          <p className="mt-3 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
            Les 12 essais sont épuisés. Nouveau départ possible le{" "}
            {formatDate(blockedUntil)} (ou immédiatement après une nouvelle
            campagne).
          </p>
        )}

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {progress.map((item) => {
            const group = findGroup(item.amount);
            return (
              <Link
                key={item.amount}
                href={`/admin/groupes/${item.amount}`}
                className="rounded-xl border border-gold-400/15 bg-night-950/40 px-3 py-2 transition hover:border-gold-400/40"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[0.58rem] font-bold ${group?.badge ?? "bg-white/10"}`}
                  >
                    {group?.short} F
                  </span>
                  <span className="text-[0.6rem] text-gold-200/55">
                    {item.attempts}/3
                  </span>
                </div>
                <p className="mt-1 text-[0.62rem] text-gold-100/60">
                  {group?.total} questions ·{" "}
                  {item.exhausted ? "épuisé (3/3)" : "disponible"}
                </p>
              </Link>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <form action={resetParticipantAction}>
            <input type="hidden" name="participantId" value={participant.id} />
            <ConfirmButton
              label="Remettre les 12 essais"
              message="Réinitialiser les essais de ce participant ?"
              className="rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-[0.68rem] font-bold text-sky-100 hover:bg-sky-500/25"
            />
          </form>
          <form action={regenerateTokenAction}>
            <input type="hidden" name="participantId" value={participant.id} />
            <ConfirmButton
              label="Générer un nouveau lien"
              message="Générer un nouveau lien ? L'ancien lien cessera de fonctionner."
              className="rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-1.5 text-[0.68rem] font-bold text-fuchsia-100 hover:bg-fuchsia-500/25"
            />
          </form>
          <form action={markLinkSentAction}>
            <input type="hidden" name="participantId" value={participant.id} />
            <button
              type="submit"
              className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[0.68rem] font-bold text-emerald-100 hover:bg-emerald-500/25"
            >
              Marquer le lien comme envoyé
            </button>
          </form>
          <form action={deleteParticipantAction}>
            <input type="hidden" name="participantId" value={participant.id} />
            <ConfirmButton
              label="Supprimer le participant"
              message="Supprimer ce participant et tout son historique de parties ? Cette action est définitive."
            />
          </form>
        </div>
      </section>

      <section className="panel rounded-3xl p-5">
        <h2 className="font-display text-lg text-gold-100">Modifier la fiche</h2>
        <div className="mt-3">
          <EditParticipantForm participant={participant} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg text-gold-100">
          Parties et réponses ({playerGames.length})
        </h2>
        {playerGames.length === 0 && (
          <div className="panel rounded-2xl p-5 text-xs text-gold-200/50">
            Ce participant n&apos;a pas encore ouvert de partie.
          </div>
        )}
        {playerGames.map((game) => {
          const group = findGroup(game.groupAmount);
          const gameAnswers = answers.filter((answer) => answer.gameId === game.id);
          return (
            <details key={game.id} className="panel overflow-hidden rounded-2xl">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[0.6rem] font-bold ${group?.badge ?? "bg-white/10"}`}
                  >
                    {group?.short} F
                  </span>
                  <span className="text-xs text-gold-100/80">
                    Partie #{game.id} · {formatDateTime(game.startedAt)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[0.64rem]">
                  <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-100">
                    {game.correctCount} justes
                  </span>
                  <span className="rounded-full bg-rose-400/15 px-2 py-0.5 text-rose-100">
                    {game.wrongCount} erreurs
                  </span>
                  <span className="rounded-full bg-gold-400/15 px-2 py-0.5 text-gold-100">
                    {formatFcfa(game.pot)}
                  </span>
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-gold-200/70">
                    {game.status === "completed"
                      ? "terminée"
                      : game.status === "closed"
                        ? "fermée (pause dépassée)"
                        : game.status === "paused"
                          ? "en pause"
                          : "en cours"}
                  </span>
                </div>
              </summary>
              <div className="border-t border-gold-400/12 px-4 py-3">
                <p className="text-[0.66rem] text-gold-200/50">
                  Objectif {game.questionsTarget} questions · {game.answeredCount}{" "}
                  répondues · série record {game.bestStreak} · grâces{" "}
                  {game.gracesEarned * RULES.graceShieldsPerGrant} offertes /{" "}
                  {game.gracesUsed} utilisées · questions bonus{" "}
                  {game.bonusQuestions}
                </p>
                <div className="scroll-area mt-2 overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-[0.7rem]">
                    <thead className="text-[0.55rem] uppercase tracking-[0.1em] text-gold-200/45">
                      <tr>
                        <th className="py-1.5 pr-2">#</th>
                        <th className="py-1.5 pr-2">Question</th>
                        <th className="py-1.5 pr-2">Réponse donnée</th>
                        <th className="py-1.5 pr-2">Verdict</th>
                        <th className="py-1.5 pr-2">Temps</th>
                        <th className="py-1.5">Impact</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gameAnswers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-2 text-gold-200/40">
                            Aucune question servie dans cette partie.
                          </td>
                        </tr>
                      )}
                      {gameAnswers.map((answer) => (
                        <tr
                          key={`${answer.gameId}-${answer.position}`}
                          className="border-t border-gold-400/8 align-top text-gold-100/70"
                        >
                          <td className="py-1.5 pr-2">{answer.position}</td>
                          <td className="py-1.5 pr-2">
                            <p className="text-gold-100/85">{answer.prompt}</p>
                            <p className="text-[0.6rem] uppercase tracking-[0.08em] text-gold-300/60">
                              {answer.category} · {answer.reference}
                            </p>
                          </td>
                          <td className="py-1.5 pr-2">
                            {answer.selectedIndex !== null
                              ? (answer.options[answer.selectedIndex] ?? "—")
                              : "Aucune (temps écoulé)"}
                          </td>
                          <td className="py-1.5 pr-2">
                            <span
                              className={
                                answer.isCorrect ? "text-emerald-300" : "text-rose-300"
                              }
                            >
                              {answer.isCorrect
                                ? "juste"
                                : answer.timedOut
                                  ? "temps écoulé"
                                  : "erreur"}
                            </span>
                            {answer.graceUsed && (
                              <span className="ml-1 text-[0.6rem] text-gold-300">
                                (grâce)
                              </span>
                            )}
                            <p className="text-[0.6rem] text-gold-200/40">
                              Attendue : {answer.options[answer.correctIndex]}
                            </p>
                          </td>
                          <td className="py-1.5 pr-2">
                            {answer.timeSpentMs
                              ? `${Math.round(answer.timeSpentMs / 1000)} s`
                              : "—"}
                          </td>
                          <td
                            className={`py-1.5 ${answer.potDelta >= 0 ? "text-emerald-300" : "text-rose-300"}`}
                          >
                            {answer.potDelta >= 0 ? "+" : ""}
                            {answer.potDelta} F
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          );
        })}
      </section>
    </div>
  );
}
