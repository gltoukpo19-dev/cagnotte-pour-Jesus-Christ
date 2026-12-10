import Link from "next/link";
import { desc, eq, ilike, isNotNull, or } from "drizzle-orm";
import { db } from "@/db";
import { gameQuestions, games, participants, questions } from "@/db/schema";
import { CampaignForm, ConfirmButton, CreateParticipantForm, LinkActions, ReminderLink } from "@/components/admin/forms";
import { newCampaignAction, resetParticipantAction } from "../actions";
import {
  RULES,
  applyBestAdjustment,
  buildCampaignReport,
  findGroup,
  type AmountGroup,
} from "@/lib/constants";
import {
  formatDate,
  formatDateTime,
  formatFcfa,
  toDatetimeLocal,
} from "@/lib/format";
import { getConfiguredGroups, loadSettings } from "@/lib/game-engine";
import { AppearanceEditor } from "@/components/admin/AppearanceEditor";
import { THEMES } from "@/lib/themes";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const search = (q ?? "").trim();
  const settings = await loadSettings();
  const configuredGroups = await getConfiguredGroups();
  const themeIndex = settings.themeIndex ?? 0;
  const activeTheme = THEMES[themeIndex % THEMES.length];

  const participantWhere = search
    ? or(
        ilike(participants.firstName, `%${search}%`),
        ilike(participants.lastName, `%${search}%`),
        ilike(participants.whatsapp, `%${search}%`),
        ilike(participants.token, `%${search}%`),
      )
    : undefined;

  const [participantRows, allGames, recentAnswers, questionRows] = await Promise.all([
    db
      .select()
      .from(participants)
      .where(participantWhere)
      .orderBy(desc(participants.createdAt))
      .limit(200),
    db.select().from(games).orderBy(desc(games.startedAt)).limit(500),
    db
      .select({
        id: gameQuestions.id,
        answeredAt: gameQuestions.answeredAt,
        isCorrect: gameQuestions.isCorrect,
        timedOut: gameQuestions.timedOut,
        firstName: participants.firstName,
        lastName: participants.lastName,
        groupAmount: games.groupAmount,
        reference: questions.reference,
        prompt: questions.prompt,
      })
      .from(gameQuestions)
      .innerJoin(games, eq(games.id, gameQuestions.gameId))
      .innerJoin(participants, eq(participants.id, games.participantId))
      .innerJoin(questions, eq(questions.id, gameQuestions.questionId))
      .where(isNotNull(gameQuestions.answeredAt))
      .orderBy(desc(gameQuestions.answeredAt))
      .limit(8),
    db.select({ id: questions.id, active: questions.active }).from(questions),
  ]);

  const gamesByParticipant = new Map<number, typeof allGames>();
  for (const game of allGames) {
    const list = gamesByParticipant.get(game.participantId) ?? [];
    list.push(game);
    gamesByParticipant.set(game.participantId, list);
  }

  const campaignEnded =
    !!settings.campaignEndsAt &&
    new Date(settings.campaignEndsAt).getTime() < Date.now();
  const totalPot = allGames
    .filter((game) => game.status === "completed")
    .reduce((sum, game) => sum + game.pot, 0);
  const answeredCount = allGames.reduce((sum, game) => sum + game.answeredCount, 0);
  const correctCount = allGames.reduce((sum, game) => sum + game.correctCount, 0);

  return (
    <div className="space-y-5">
      <section className="panel panel-gold overflow-hidden rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-200/60">
              Tableau de bord administrateur
            </p>
            <h1 className="mt-1 font-display text-2xl text-gold-100 sm:text-3xl">
              {settings.campaignLabel}
            </h1>
            <p className="mt-1 text-xs text-gold-100/60">
              Campagne ouverte le {formatDate(settings.campaignStartedAt)} ·{" "}
              {settings.campaignEndsAt
                ? `fin des 12 parties le ${formatDateTime(settings.campaignEndsAt)}`
                : "aucune date de fin fixée"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="chip">{settings.attemptsLimit} essais</span>
            <span className="chip">{settings.pauseMinutes} min de pause</span>
            <span className="chip">{questionRows.length} questions</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: "Participants",
              value: `${participantRows.length}`,
              hint: "liens WhatsApp actifs",
              tone: "from-sky-400/20 to-sky-600/5 border-sky-400/30",
            },
            {
              label: "Parties ouvertes",
              value: `${allGames.length}`,
              hint: `${allGames.filter((g) => g.status === "completed").length} terminées`,
              tone: "from-fuchsia-400/20 to-fuchsia-600/5 border-fuchsia-400/30",
            },
            {
              label: "Cagnotte cumulée",
              value: formatFcfa(totalPot),
              hint: "parties terminées",
              tone: "from-gold-400/25 to-gold-600/5 border-gold-400/35",
            },
            {
              label: "Réponses justes",
              value: `${correctCount}`,
              hint: `sur ${answeredCount} réponses`,
              tone: "from-emerald-400/20 to-emerald-600/5 border-emerald-400/30",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-2xl border bg-gradient-to-br p-3 ${stat.tone}`}
            >
              <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-gold-200/60">
                {stat.label}
              </p>
              <p className="mt-1 font-display text-lg text-gold-100">{stat.value}</p>
              <p className="text-[0.6rem] text-gold-200/45">{stat.hint}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="panel panel-gold rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg text-gold-100">
              Apparence & groupes de la prochaine campagne
            </h2>
            <p className="mt-1 text-xs text-gold-100/55">
              Thème actif :{" "}
              <strong className="text-gold-200">{activeTheme.label}</strong> (
              {activeTheme.displayFont} / {activeTheme.bodyFont}). Il tourne
              automatiquement à chaque nouvelle campagne.
            </p>
          </div>
          <span className="chip">{configuredGroups.length} groupes configurés</span>
        </div>
        <div className="mt-4">
          <AppearanceEditor
            currentThemeIndex={themeIndex}
            groups={(settings.amountGroups ?? configuredGroups.map((g) => ({
              amount: g.amount,
              questions: g.questions,
              title: g.title,
            }))) as { amount: number; questions: number; title?: string }[]}
          />
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <section className="panel rounded-3xl p-5">
          <h2 className="font-display text-lg text-gold-100">
            Calendrier & paramètres de la campagne
          </h2>
          <p className="mt-1 text-xs text-gold-100/55">
            Fixez la date de fin des 12 parties. Le jeu refuse automatiquement
            toute nouvelle partie après cette échéance.
          </p>
          <div className="mt-4">
            <CampaignForm
              label={settings.campaignLabel}
              endsAt={toDatetimeLocal(settings.campaignEndsAt)}
              attemptsLimit={settings.attemptsLimit}
              pauseMinutes={settings.pauseMinutes}
            />
          </div>
        </section>

        <section className="panel rounded-3xl border border-gold-400/25 p-5">
          <h2 className="font-display text-lg text-gold-100">
            Ouvrir de nouvelles parties
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-gold-100/60">
            Une nouvelle campagne remet{" "}
            <strong className="text-gold-200">12 essais</strong> à tous les
            participants et lève les blocages de 40 jours. L&apos;historique des
            parties est conservé.
          </p>
          <ul className="mt-3 space-y-1.5 text-[0.7rem] text-gold-100/65">
            <li>✦ Les compteurs de groupe (3 essais) repartent à zéro.</li>
            <li>✦ La date de fin est fixée à 45 jours, modifiable ensuite.</li>
            <li>✦ Les liens WhatsApp restent valables.</li>
            <li>
              ✦ <strong className="text-gold-200">Le thème (couleurs + polices)
              tourne automatiquement</strong> vers le suivant.
            </li>
          </ul>
          <form action={newCampaignAction} className="mt-4">
            <ConfirmButton
              label="Remettre les 12 essais à tous"
              message="Confirmer l'ouverture d'une nouvelle campagne ? Les essais de tous les participants seront remis à zéro."
              className="btn-gold w-full"
            />
          </form>
        </section>
      </div>

      <section className="panel rounded-3xl p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg text-gold-100">
              Enregistrer un participant
            </h2>
            <p className="text-xs text-gold-100/55">
              Le lien est généré immédiatement. Envoyez-le sur WhatsApp avec le
              bouton de la liste ci-dessous.
            </p>
          </div>
          <span className="chip">Nom · Prénom · WhatsApp</span>
        </div>
        <div className="mt-4">
          <CreateParticipantForm />
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {configuredGroups.map((group: AmountGroup) => {
          const groupGames = allGames.filter(
            (game) => game.groupAmount === group.amount,
          );
          const uniquePlayers = new Set(groupGames.map((game) => game.participantId));
          return (
            <Link
              key={group.amount}
              href={`/admin/groupes/${group.amount}`}
              className="panel group relative overflow-hidden rounded-2xl transition hover:-translate-y-1"
            >
              <div className={`bg-gradient-to-br ${group.gradient} px-4 py-3.5`}>
                <div className="flex items-center justify-between">
                  <p className="font-display text-xl text-white">{group.short} F</p>
                  <span className="text-lg">{group.emoji}</span>
                </div>
                <p className="text-[0.6rem] uppercase tracking-[0.16em] text-white/75">
                  {group.total} questions ({group.questions} + 5 bonus)
                </p>
              </div>
              <div className="space-y-1.5 px-4 py-3 text-[0.7rem] text-gold-100/70">
                <p>
                  <strong className="text-gold-100">{uniquePlayers.size}</strong>{" "}
                  participant(s)
                </p>
                <p>
                  <strong className="text-gold-100">{groupGames.length}</strong>{" "}
                  essai(s) enregistré(s)
                </p>
                <p className="text-gold-300/80 group-hover:text-gold-200">
                  Voir les réponses →
                </p>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="panel overflow-hidden rounded-3xl">
        <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg text-gold-100">
              Participants & liens de jeu
            </h2>
            <p className="text-xs text-gold-100/55">
              {participantRows.length} participant(s)
              {search ? ` pour « ${search} »` : ""}
            </p>
          </div>
          <form method="get" className="flex gap-2">
            <input
              name="q"
              defaultValue={search}
              placeholder="Rechercher un nom, un numéro…"
              className="field !w-56 !py-1.5 !text-xs"
            />
            <button type="submit" className="btn-ghost !px-3 !py-1.5 !text-[0.7rem]">
              Filtrer
            </button>
          </form>
        </div>
        <div className="scroll-area overflow-x-auto">
          <table className="w-full min-w-[1300px] text-left text-xs">
            <thead className="bg-night-950/70 text-[0.56rem] uppercase tracking-[0.12em] text-gold-200/55">
              <tr>
                <th className="px-4 py-2.5">Participant</th>
                <th className="px-4 py-2.5">Lien WhatsApp</th>
                <th className="px-4 py-2.5">Groupes choisis</th>
                <th className="px-4 py-2.5">Essais</th>
                <th className="px-4 py-2.5">Cumulé</th>
                <th className="px-4 py-2.5">Meilleur</th>
                <th className="px-4 py-2.5">
                  Bilan fin campagne{campaignEnded ? "" : " (à la clôture)"}
                </th>
                <th className="px-4 py-2.5">Dernière partie</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {participantRows.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-gold-200/50">
                    Aucun participant enregistré pour le moment.
                  </td>
                </tr>
              )}
              {participantRows.map((participant) => {
                const playerGames = gamesByParticipant.get(participant.id) ?? [];
                const lastGame = playerGames[0];
                const groupAmounts = Array.from(
                  new Set(playerGames.map((game) => game.groupAmount)),
                );
                const blocked =
                  participant.blockedUntil &&
                  new Date(participant.blockedUntil).getTime() > Date.now();
                return (
                  <tr
                    key={participant.id}
                    className="border-t border-gold-400/10 align-top text-gold-100/75 hover:bg-white/5"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gold-100">
                        {participant.lastName} {participant.firstName}
                      </p>
                      <p className="text-[0.66rem] text-gold-200/50">
                        {participant.whatsapp} · inscrit le{" "}
                        {formatDate(participant.createdAt)}
                      </p>
                      {participant.linkSentAt && (
                        <p className="text-[0.6rem] text-emerald-300/80">
                          Lien envoyé le {formatDateTime(participant.linkSentAt)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <LinkActions
                        token={participant.token}
                        whatsapp={participant.whatsapp}
                        participantName={`${participant.firstName} ${participant.lastName}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {groupAmounts.length === 0 && (
                          <span className="text-[0.66rem] text-gold-200/40">
                            Aucun choix
                          </span>
                        )}
                        {groupAmounts.map((amount) => {
                          const group = findGroup(amount);
                          const used = playerGames.filter(
                            (game) => game.groupAmount === amount,
                          ).length;
                          return (
                            <span
                              key={amount}
                              className={`rounded-full border px-2 py-0.5 text-[0.6rem] font-bold ${group?.badge ?? "bg-white/10"}`}
                            >
                              {group?.short} F · {used}/3
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-display text-sm text-gold-100">
                        {participant.attemptsUsed}/{settings.attemptsLimit}
                      </p>
                      {blocked ? (
                        <p className="text-[0.62rem] text-rose-300">
                          Bloqué jusqu&apos;au {formatDate(participant.blockedUntil)}
                        </p>
                      ) : (
                        <p className="text-[0.62rem] text-gold-200/45">
                          {Math.max(0, settings.attemptsLimit - participant.attemptsUsed)}{" "}
                          essai(s) restant(s)
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const playerGames = gamesByParticipant.get(participant.id) ?? [];
                        const cumul = playerGames.reduce((sum, g) => sum + g.pot, 0);
                        return (
                          <p className="font-semibold text-gold-100">
                            {playerGames.length ? formatFcfa(cumul) : "—"}
                          </p>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const playerGames = gamesByParticipant.get(participant.id) ?? [];
                        const raw = playerGames.reduce((max, g) => Math.max(max, g.pot), 0);
                        const adjusted = applyBestAdjustment(
                          raw,
                          participant.attemptsUsed,
                          settings.attemptsLimit,
                        );
                        return (
                          <div>
                            <p className="font-semibold text-gold-100">
                              {raw > 0 ? formatFcfa(adjusted) : "—"}
                            </p>
                            {raw > 0 && adjusted !== raw && (
                              <p className="text-[0.6rem] text-amber-200/80">
                                (brut {formatFcfa(raw)} · ajusté)
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const playerGames = gamesByParticipant.get(participant.id) ?? [];
                        if (!campaignEnded) return <span className="text-gold-200/35">—</span>;
                        const report = buildCampaignReport(
                          playerGames,
                          configuredGroups,
                          participant.attemptsUsed,
                          settings.attemptsLimit,
                        );
                        return (
                          <div>
                            <p className="font-semibold text-gold-100">
                              {formatFcfa(report.amount)}
                            </p>
                            <p
                              className="max-w-[180px] text-[0.58rem] leading-snug text-gold-200/45"
                              title={report.detail}
                            >
                              {report.label}
                            </p>
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3">
                      {lastGame ? (
                        <>
                          <p className="text-gold-100">{formatFcfa(lastGame.pot)}</p>
                          <p className="text-[0.62rem] text-gold-200/45">
                            {formatDateTime(lastGame.startedAt)} ·{" "}
                            {lastGame.status === "completed"
                              ? "terminée"
                              : lastGame.status === "paused"
                                ? "en pause"
                                : lastGame.status === "closed"
                                  ? "fermée"
                                  : "en cours"}
                          </p>
                        </>
                      ) : (
                        <span className="text-[0.66rem] text-gold-200/40">
                          Pas encore joué
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-2">
                        <Link
                          href={`/admin/participants/${participant.id}`}
                          className="text-[0.68rem] font-bold text-gold-300 hover:text-gold-100"
                        >
                          Voir le détail →
                        </Link>
                        <form action={resetParticipantAction}>
                          <input
                            type="hidden"
                            name="participantId"
                            value={participant.id}
                          />
                          <ConfirmButton
                            label="Réinitialiser les essais"
                            message={`Remettre les 12 essais pour ${participant.firstName} ${participant.lastName} ?`}
                            className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[0.62rem] font-bold text-sky-100 hover:bg-sky-500/25"
                          />
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {campaignEnded && (
        <section className="panel panel-gold rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg text-gold-100">
                📨 Rappel WhatsApp — participants n&apos;ayant pas atteint les 12 tribus
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-gold-100/60">
                Après la campagne, envoyez par un nouveau lien WhatsApp le message
                de rappel et d&apos;interpellation spirituelle (Proverbes 9:10) à
                chaque participant dont les essais sont inférieurs à{" "}
                {settings.attemptsLimit}.
              </p>
            </div>
            <span className="chip">
              {
                participantRows.filter(
                  (p) => p.attemptsUsed < settings.attemptsLimit,
                ).length
              }{" "}
              participant(s)
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {participantRows
              .filter((p) => p.attemptsUsed < settings.attemptsLimit)
              .map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-400/12 bg-night-950/40 px-3 py-2"
                >
                  <div className="text-xs text-gold-100/75">
                    <strong className="text-gold-100">
                      {p.lastName} {p.firstName}
                    </strong>{" "}
                    · {p.whatsapp} ·{" "}
                    <span className="text-gold-200/55">
                      {p.attemptsUsed}/{settings.attemptsLimit} essais
                    </span>
                  </div>
                  <ReminderLink
                    whatsapp={p.whatsapp}
                    name={`${p.firstName} ${p.lastName}`}
                  />
                </li>
              ))}
          </ul>
        </section>
      )}

      <section className="panel rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg text-gold-100">
            Dernières réponses des participants
          </h2>
          <span className="chip">Flux en direct</span>
        </div>
        <div className="mt-3 space-y-2">
          {recentAnswers.length === 0 && (
            <p className="text-xs text-gold-200/45">
              Aucune réponse enregistrée pour l&apos;instant.
            </p>
          )}
          {recentAnswers.map((answer) => (
            <div
              key={answer.id}
              className="flex flex-col gap-1 rounded-xl border border-gold-400/12 bg-night-950/40 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-xs text-gold-100/80">
                  <strong className="text-gold-100">
                    {answer.firstName} {answer.lastName}
                  </strong>{" "}
                  · {answer.reference}
                </p>
                <p className="truncate text-[0.66rem] text-gold-200/45">
                  {answer.prompt}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.6rem] font-bold ${
                  answer.isCorrect
                    ? "bg-emerald-400/20 text-emerald-100"
                    : "bg-rose-400/20 text-rose-100"
                }`}
              >
                {answer.isCorrect
                  ? "juste"
                  : answer.timedOut
                    ? "temps écoulé"
                    : "erreur"}{" "}
                · {formatDateTime(answer.answeredAt)}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[0.62rem] text-gold-200/35">
          Règles serveur : {RULES.questionSeconds} s/question · cagnotte{" "}
          <strong className="text-gold-200">jamais augmentée</strong> (stable si
          juste, −{RULES.penaltyPerWrong} F par erreur sauf grâce) ·{" "}
          {RULES.answersPerSeries} questions par série · {RULES.graceThreshold}{" "}
          bonnes réponses = {RULES.graceShieldsPerGrant} grâces ·{" "}
          {RULES.maxBonusQuestions} questions bonus maximum par partie.
        </p>
      </section>
    </div>
  );
}
