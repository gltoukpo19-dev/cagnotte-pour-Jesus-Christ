import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { gameQuestions, games, participants, questions } from "@/db/schema";
import { RULES, buildAmountGroup, difficultyLabel } from "@/lib/constants";
import { formatDateTime, formatFcfa } from "@/lib/format";
import { getConfiguredGroups, loadSettings } from "@/lib/game-engine";

export const dynamic = "force-dynamic";

export default async function AdminGroupPage({
  params,
}: {
  params: Promise<{ amount: string }>;
}) {
  const { amount } = await params;
  const groupAmount = Number(amount);
  const settings = await loadSettings();
  const configuredGroups = await getConfiguredGroups();
  const found = configuredGroups.find((g) => g.amount === groupAmount);
  if (!found) notFound();
  const group = found;

  const gameRows = await db
    .select({ game: games, participant: participants })
    .from(games)
    .innerJoin(participants, eq(participants.id, games.participantId))
    .where(eq(games.groupAmount, groupAmount))
    .orderBy(desc(games.startedAt));

  const gameIds = gameRows.map((row) => row.game.id);
  const answerRows =
    gameIds.length > 0
      ? await db
          .select({
            gameId: gameQuestions.gameId,
            position: gameQuestions.position,
            isCorrect: gameQuestions.isCorrect,
            timedOut: gameQuestions.timedOut,
            graceUsed: gameQuestions.graceUsed,
            selectedIndex: gameQuestions.selectedIndex,
            potDelta: gameQuestions.potDelta,
            timeSpentMs: gameQuestions.timeSpentMs,
            category: questions.category,
            reference: questions.reference,
            prompt: questions.prompt,
            options: questions.options,
            correctIndex: questions.correctIndex,
          })
          .from(gameQuestions)
          .innerJoin(questions, eq(questions.id, gameQuestions.questionId))
          .where(inArray(gameQuestions.gameId, gameIds))
          .orderBy(asc(gameQuestions.gameId), asc(gameQuestions.position))
      : [];

  const totalPot = gameRows.reduce((sum, row) => sum + row.game.pot, 0);
  const totalCorrect = gameRows.reduce((sum, row) => sum + row.game.correctCount, 0);
  const totalWrong = gameRows.reduce((sum, row) => sum + row.game.wrongCount, 0);
  const uniquePlayers = new Set(gameRows.map((row) => row.participant.id));

  // Numéro d'essai (1, 2, 3) par participant dans ce groupe, du plus ancien
  // au plus récent — la difficulté des questions augmente avec ce numéro.
  const attemptNumberByGame = new Map<number, number>();
  {
    const byParticipant = new Map<number, typeof gameRows>();
    for (const row of gameRows) {
      const list = byParticipant.get(row.participant.id) ?? [];
      list.push(row);
      byParticipant.set(row.participant.id, list);
    }
    for (const list of byParticipant.values()) {
      [...list]
        .sort(
          (a, b) =>
            new Date(a.game.startedAt).getTime() - new Date(b.game.startedAt).getTime(),
        )
        .forEach((row, index) => attemptNumberByGame.set(row.game.id, index + 1));
    }
  }

  return (
    <div className="space-y-4">
      <Link href="/admin" className="text-[0.7rem] font-bold text-gold-300 hover:text-gold-100">
        ← Retour au tableau de bord
      </Link>

      <section className="panel overflow-hidden rounded-3xl">
        <div className={`bg-gradient-to-br ${group.gradient} px-5 py-6 text-white`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-white/75">
                Groupe de montant · {group.total} questions ({group.questions} + 5 bonus)
              </p>
              <h1 className="mt-1 font-display text-3xl">
                {group.label} pour Jésus
              </h1>
              <p className="mt-1 text-xs text-white/80">{group.verse}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-[0.65rem] font-bold">
              <span className="rounded-full bg-black/25 px-3 py-1">
                {uniquePlayers.size} participant(s)
              </span>
              <span className="rounded-full bg-black/25 px-3 py-1">
                {gameRows.length} essai(s)
              </span>
              <span className="rounded-full bg-black/25 px-3 py-1">
                {formatFcfa(totalPot)} cumulés
              </span>
            </div>
          </div>
        </div>
        <div className="grid gap-3 px-5 py-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gold-400/20 bg-night-950/40 px-3 py-2 text-xs text-gold-100/70">
            <p className="uppercase tracking-[0.12em] text-gold-200/50 text-[0.55rem]">
              Bonnes réponses
            </p>
            <p className="font-display text-lg text-emerald-200">{totalCorrect}</p>
          </div>
          <div className="rounded-xl border border-gold-400/20 bg-night-950/40 px-3 py-2 text-xs text-gold-100/70">
            <p className="uppercase tracking-[0.12em] text-gold-200/50 text-[0.55rem]">
              Erreurs / temps écoulés
            </p>
            <p className="font-display text-lg text-rose-200">{totalWrong}</p>
          </div>
          <div className="rounded-xl border border-gold-400/20 bg-night-950/40 px-3 py-2 text-xs text-gold-100/70">
            <p className="uppercase tracking-[0.12em] text-gold-200/50 text-[0.55rem]">
              Limite par participant
            </p>
            <p className="font-display text-lg text-gold-100">
              {RULES.maxAttemptsPerGroup} essais
            </p>
          </div>
        </div>
        <p className="px-5 pb-4 text-[0.65rem] text-gold-200/45">
          {gameRows.length === 0
            ? `${settings.campaignLabel} : aucun participant n'a encore joué dans ce groupe.`
            : `Détail question par question des essais enregistrés dans le groupe ${group.label}.`}
        </p>
      </section>

      <section className="space-y-3">
        {gameRows.map(({ game, participant }) => {
          const answers = answerRows.filter((answer) => answer.gameId === game.id);
          return (
            <details key={game.id} className="panel overflow-hidden rounded-2xl">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="font-display text-sm text-gold-100">
                    {participant.lastName} {participant.firstName}
                  </p>
                  <p className="text-[0.64rem] text-gold-200/50">
                    {participant.whatsapp} · partie #{game.id} ·{" "}
                    {formatDateTime(game.startedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[0.62rem]">
                  <span
                    className="rounded-full bg-amber-400/15 px-2 py-0.5 font-bold text-amber-100"
                    title="Numéro d'essai dans ce groupe : la difficulté des questions augmente (1=fondation, 2=approfondi, 3=exigeant)"
                  >
                    Essai {attemptNumberByGame.get(game.id) ?? 1}/3 ·{" "}
                    {difficultyLabel(attemptNumberByGame.get(game.id) ?? 1)}
                  </span>
                  <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-100">
                    {game.correctCount} justes
                  </span>
                  <span className="rounded-full bg-rose-400/15 px-2 py-0.5 text-rose-100">
                    {game.wrongCount} erreurs
                  </span>
                  <span className="rounded-full bg-gold-400/15 px-2 py-0.5 text-gold-100">
                    {formatFcfa(game.pot)}
                  </span>
                  <Link
                    href={`/admin/participants/${participant.id}`}
                    className="rounded-full bg-white/10 px-2 py-0.5 text-gold-100 hover:bg-white/20"
                  >
                    Fiche →
                  </Link>
                </div>
              </summary>
              <div className="border-t border-gold-400/12 px-4 py-3">
                <p className="text-[0.64rem] text-gold-200/45">
                  {game.answeredCount}/{game.questionsTarget} questions · série
                  record {game.bestStreak} · grâces utilisées {game.gracesUsed} ·
                  statut : {game.status}
                  {game.closedReason ? ` (${game.closedReason})` : ""}
                </p>
                <div className="scroll-area mt-2 overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-[0.7rem]">
                    <thead className="text-[0.55rem] uppercase tracking-[0.1em] text-gold-200/45">
                      <tr>
                        <th className="py-1.5 pr-2">#</th>
                        <th className="py-1.5 pr-2">Question</th>
                        <th className="py-1.5 pr-2">Réponse du participant</th>
                        <th className="py-1.5 pr-2">Bonne réponse</th>
                        <th className="py-1.5 pr-2">Verdict</th>
                        <th className="py-1.5 pr-2">Temps</th>
                        <th className="py-1.5">Impact</th>
                      </tr>
                    </thead>
                    <tbody>
                      {answers.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-2 text-gold-200/40">
                            Aucune question répondue dans cet essai.
                          </td>
                        </tr>
                      )}
                      {answers.map((answer) => (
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
                              ? answer.options[answer.selectedIndex]
                              : "Aucune (temps écoulé)"}
                          </td>
                          <td className="py-1.5 pr-2 text-gold-200/80">
                            {answer.options[answer.correctIndex]}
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
                              <span className="ml-1 text-gold-300">(grâce)</span>
                            )}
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
