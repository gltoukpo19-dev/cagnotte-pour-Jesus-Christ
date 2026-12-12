"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type {
  AnswerResult,
  GameView,
  PlayState,
  QuestionView,
} from "@/lib/game-engine";
import type { AmountGroup, CampaignReport, GroupProgress } from "@/lib/constants";
import { AUTHOR, JOY_SONGS, RULES, TRIBE_NAMES } from "@/lib/constants";
import { formatDate, formatDateTime, formatFcfa, initials } from "@/lib/format";
import { Brand, BrandMark } from "@/components/Brand";
import {
  AttemptsStrip,
  GroupColumn,
  PotCard,
  StatTile,
  TimerRing,
} from "./game-ui";

/** Groupes de montants configurés (lus en base), partagés à tout le client. */
const GroupsContext = createContext<AmountGroup[]>([]);
function useAmountGroups(): AmountGroup[] {
  return useContext(GroupsContext);
}
function findIn(groups: AmountGroup[], amount: number): AmountGroup | undefined {
  return groups.find((g) => g.amount === amount) ?? groups[0];
}

const CATEGORY_STYLE: Record<string, { icon: string; className: string }> = {
  reflexion: {
    icon: "📖",
    className: "border-amber-300/40 bg-amber-400/10 text-amber-100",
  },
  verset: {
    icon: "✍️",
    className: "border-sky-300/40 bg-sky-400/10 text-sky-100",
  },
  image: {
    icon: "🖼️",
    className: "border-fuchsia-300/40 bg-fuchsia-400/10 text-fuchsia-100",
  },
};

function useServerClock(serverNow: string) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    setOffset(new Date(serverNow).getTime() - Date.now());
  }, [serverNow]);
  return offset;
}

export function GameExperience({
  token,
  initialState,
}: {
  token: string;
  initialState: PlayState;
}) {
  const [state, setState] = useState<PlayState>(initialState);
  const [feedback, setFeedback] = useState<AnswerResult | null>(null);
  const [selection, setSelection] = useState<number | null>(null);
  const [pendingGroup, setPendingGroup] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const guard = useRef(false);

  const offset = useServerClock(state.serverNow);
  const serverTime = now + offset;
  const question = state.question;
  const game = state.game;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 400);
    return () => window.clearInterval(timer);
  }, []);

  const remainingMs = question
    ? new Date(question.deadlineAt).getTime() - serverTime
    : 0;
  const secondsLeft = Math.max(0, Math.ceil(remainingMs / 1000));

  const callApi = useCallback(
    async (body: Record<string, unknown>) => {
      const response = await fetch("/api/game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ token, ...body }),
      });
      const data = (await response.json()) as {
        error?: { code: string; message: string };
        state?: PlayState;
        result?: AnswerResult;
        pause?: { pauseUntil: string };
      };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "Une erreur est survenue.");
      }
      return data;
    },
    [token],
  );

  const refresh = useCallback(async () => {
    const response = await fetch(
      `/api/game?token=${encodeURIComponent(token)}`,
      { cache: "no-store" },
    );
    const data = (await response.json()) as {
      state?: PlayState;
      error?: { message: string };
    };
    if (data.state) {
      setState(data.state);
      setSelection(null);
      setAutoSubmitted(false);
    }
  }, [token]);

  const submitAnswer = useCallback(
    async (displayIndex: number | null) => {
      if (!state.question || guard.current) return;
      guard.current = true;
      setBusy(true);
      setError(null);
      try {
        const data = await callApi({
          action: "answer",
          gameQuestionId: state.question.gameQuestionId,
          selectedDisplayIndex: displayIndex,
        });
        if (data.result) {
          setFeedback(data.result);
          setState((prev) => ({
            ...prev,
            game: data.result!.game,
            question: null,
            awaitingSeriesChoice: data.result!.awaitingSeriesChoice,
          }));
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Erreur inconnue");
        await refresh();
      } finally {
        setBusy(false);
        guard.current = false;
      }
    },
    [callApi, refresh, state.question],
  );

  useEffect(() => {
    if (!question || feedback || busy || autoSubmitted) return;
    if (remainingMs <= 0) {
      setAutoSubmitted(true);
      void submitAnswer(null);
    }
  }, [remainingMs, question, feedback, busy, autoSubmitted, submitAnswer]);

  async function startGame(amount: number) {
    setBusy(true);
    setError(null);
    try {
      const data = await callApi({ action: "start", amount });
      if (data.state) {
        setState(data.state);
        setPendingGroup(null);
        setFeedback(null);
        setSelection(null);
        setAutoSubmitted(false);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur inconnue");
      setPendingGroup(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function continueGame() {
    setBusy(true);
    setError(null);
    try {
      const data = await callApi({ action: "continue" });
      if (data.state) {
        setState(data.state);
        setFeedback(null);
        setSelection(null);
        setAutoSubmitted(false);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur inconnue");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function takePause() {
    setBusy(true);
    setError(null);
    try {
      await callApi({ action: "pause" });
      setFeedback(null);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur inconnue");
    } finally {
      setBusy(false);
    }
  }

  async function resumeGame() {
    setBusy(true);
    setError(null);
    try {
      const data = await callApi({ action: "resume" });
      if (data.state) {
        setState(data.state);
        setFeedback(null);
        setSelection(null);
        setAutoSubmitted(false);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur inconnue");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  function handleFeedbackNext() {
    if (!feedback) return;
    if (feedback.finished) {
      setFeedback(null);
      void refresh();
      return;
    }
    if (feedback.awaitingSeriesChoice) {
      setFeedback(null);
      return;
    }
    void continueGame();
  }

  const lastFinished = state.history.find(
    (item) => item.status === "completed" || item.status === "closed",
  );
  const isPaused = game?.status === "paused";
  const pauseRemaining = game?.pauseUntil
    ? Math.max(0, new Date(game.pauseUntil).getTime() - serverTime)
    : 0;
  const blockedUntil = state.blockedUntil
    ? new Date(state.blockedUntil)
    : null;
  const isBlocked = Boolean(blockedUntil && blockedUntil.getTime() > Date.now());

  return (
    <GroupsContext.Provider value={state.amountGroups}>
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-3 pb-10 pt-4 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Brand compact />
        <div className="flex items-center gap-2">
          <span className="chip">
            {state.campaign.endsAt
              ? `Campagne jusqu'au ${formatDate(state.campaign.endsAt)}`
              : "Campagne en cours"}
          </span>
          <Link href="/" className="btn-ghost !px-3 !py-1.5 !text-[0.7rem]">
            Accueil
          </Link>
        </div>
      </header>

      <div className="mt-4 panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-400/40 bg-gradient-to-br from-gold-300/30 to-royal-700/50 font-display text-sm font-bold text-gold-100">
            {initials(state.participant.firstName, state.participant.lastName)}
          </span>
          <div>
            <p className="font-display text-sm text-gold-100 sm:text-base">
              {state.participant.firstName} {state.participant.lastName}
            </p>
            <p className="text-[0.62rem] uppercase tracking-[0.14em] text-gold-200/55">
              Lien personnel · 12 tribus
            </p>
          </div>
        </div>
        <div className="flex flex-1 flex-col items-end gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <AttemptsStrip used={state.attempts.used} limit={state.attempts.limit} />
            <span
              className="chip !border-gold-300/50 !bg-gold-400/15"
              title={`Meilleur montant de vos essais (brut : ${formatFcfa(state.participant.bestAmountRaw)}). Ajustement : −50 % à ${state.attempts.limit} essais, −15 % sous 6 essais.`}
            >
              🏆 Meilleur {formatFcfa(state.participant.bestAmount)}
            </span>
          </div>
          <p className="text-[0.6rem] text-gold-200/50">
            {state.campaign.label}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-100"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-200/70 hover:text-rose-100"
            aria-label="Fermer le message"
          >
            ✕
          </button>
        </div>
      )}

      {state.notice && !error && (
        <div className="mt-3 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
          {state.notice}
        </div>
      )}

      <main className="mt-4 flex-1">
        {!state.campaign.active ? (
          state.campaignReport ? (
            <CampaignReportScreen
              report={state.campaignReport}
              endsAt={state.campaign.endsAt}
              history={state.history}
              attemptsUsed={state.attempts.used}
              limit={state.attempts.limit}
            />
          ) : (
            <GateCard
              icon="🕊️"
              title="La campagne est clôturée"
              message="L'administrateur du jeu fixera une nouvelle période de parties. Revenez lorsque le prochain calendrier sera publié."
              footer={`Dernière échéance : ${formatDate(state.campaign.endsAt)}`}
            />
          )
        ) : isBlocked && state.attempts.remaining === 0 ? (
          <GateCard
            icon="⏳"
            title="Les 12 essais sont épuisés"
            message={`Vous avez parcouru les douze tribus. Conformément au règlement, vous devez attendre ${
              RULES.waitDaysAfterFailure
            } jours avant de recommencer.`}
            footer={`Retour possible le ${formatDate(blockedUntil)}`}
          />
        ) : isPaused ? (
          <PauseScreen
            pauseRemaining={pauseRemaining}
            pauseUntil={game?.pauseUntil ?? null}
            onResume={resumeGame}
            busy={busy}
          />
        ) : feedback ? (
          <FeedbackScreen
            feedback={feedback}
            groupAmount={feedback.game.amount}
            attemptUsed={state.attempts.used}
            onNext={handleFeedbackNext}
            busy={busy}
          />
        ) : question && game ? (
          <PlayScreen
            question={question}
            game={game}
            secondsLeft={secondsLeft}
            selection={selection}
            busy={busy}
            onSelect={setSelection}
            onSubmit={() => void submitAnswer(selection)}
            attemptsUsed={state.attempts.used}
            attemptInGroup={state.attemptInGroup}
            difficulty={state.difficulty}
          />
        ) : game && state.awaitingSeriesChoice ? (
          <SeriesScreen
            game={game}
            busy={busy}
            onContinue={continueGame}
            onPause={takePause}
          />
        ) : (
          <LobbyScreen
            state={state}
            lastFinished={lastFinished}
            busy={busy}
            pendingGroup={pendingGroup}
            onPick={setPendingGroup}
            onStart={startGame}
            onCancel={() => setPendingGroup(null)}
          />
        )}
      </main>

      <footer className="mt-8 flex flex-col items-center gap-2 text-center">
        <div className="divider-gold w-full max-w-md" />
        <p className="text-[0.62rem] uppercase tracking-[0.2em] text-gold-200/40">
          Vino-Esvi · Vie Nouvelle Espérance Vivante
        </p>
        <p className="text-[0.6rem] text-gold-200/30">
          « Béni soit Dieu, le Père de notre Seigneur Jésus-Christ ! » — 1 Pierre
          1:3 · « Que tout ce qui respire loue l&apos;Éternel ! » — Psaume 150:6
        </p>
        <p className="text-[0.6rem] text-gold-200/40">
          Auteur du jeu :{" "}
          <span className="font-semibold text-gold-200/70">{AUTHOR.fullName}</span>
        </p>
      </footer>
    </div>
    </GroupsContext.Provider>
  );
}

/* ------------------------------------------------------------------ */

function GateCard({
  icon,
  title,
  message,
  footer,
}: {
  icon: string;
  title: string;
  message: string;
  footer?: string;
}) {
  return (
    <div className="panel panel-gold mx-auto max-w-xl p-7 text-center animate-rise">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-3xl">
        {icon}
      </span>
      <h1 className="mt-5 font-display text-2xl text-gold-100">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-gold-100/70">{message}</p>
      {footer && (
        <p className="mt-4 rounded-xl border border-gold-400/25 bg-night-950/50 px-4 py-2 text-xs font-semibold text-gold-200">
          {footer}
        </p>
      )}
      <div className="mt-6">
        <Link href="/" className="btn-ghost">
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}

/** Bilan affiché à la date de fin de la campagne, selon le nombre d'essais. */
function CampaignReportScreen({
  report,
  endsAt,
  history,
  attemptsUsed,
  limit,
}: {
  report: CampaignReport;
  endsAt: string | null;
  history: GameView[];
  attemptsUsed: number;
  limit: number;
}) {
  const groups = useAmountGroups();
  return (
    <div className="mx-auto max-w-2xl animate-rise">
      <div className="panel panel-gold overflow-hidden rounded-3xl">
        <div className="bg-gradient-to-r from-royal-700/70 via-night-900/70 to-ember-600/40 px-6 py-7 text-center">
          <span className="text-4xl" aria-hidden="true">
            🏁
          </span>
          <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-200/70">
            Bilan à la date de fin de la campagne
          </p>
          <h1 className="mt-2 font-display text-2xl text-gold-100 sm:text-3xl">
            {report.label}
          </h1>
          <div className="mx-auto mt-5 w-fit rounded-3xl border border-gold-300/40 bg-night-950/60 px-8 py-4">
            <p className="font-display text-4xl text-gold-100 glow-gold">
              {formatFcfa(report.amount)}
            </p>
            <p className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-gold-200/60">
              {attemptsUsed}/{limit} essais joués
            </p>
          </div>
        </div>
        <div className="space-y-4 px-5 py-6 sm:px-7">
          <p className="rounded-xl border border-gold-400/20 bg-night-950/50 px-4 py-3 text-xs leading-relaxed text-gold-100/75">
            {report.detail}
          </p>

          {report.completed12 && (
            <div className="rounded-2xl border border-gold-300/50 bg-gradient-to-br from-gold-400/20 via-royal-700/25 to-night-950/60 p-4 text-center">
              <p className="text-2xl" aria-hidden="true">
                🎺 🎶 🕊️
              </p>
              <p className="mt-2 font-display text-lg text-gold-100">
                Félicitations ! Les 12 tribus sont parcourues.
              </p>
              <p className="mt-1 text-xs text-gold-100/70">
                « Louez l&apos;Éternel, car il est bon ! » — Cantiques de joie :
              </p>
              <ul className="mt-2 space-y-1 text-left text-[0.7rem] text-gold-100/70">
                {JOY_SONGS.map((song) => (
                  <li key={song} className="flex gap-2">
                    <span className="text-gold-300">🎵</span>
                    <span>{song}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-gold-200/55">
              Détail par groupe de montant
            </p>
            <div className="scroll-area mt-2 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[0.7rem]">
                <thead className="text-[0.55rem] uppercase tracking-[0.1em] text-gold-200/45">
                  <tr>
                    <th className="py-1.5 pr-2">Groupe</th>
                    <th className="py-1.5 pr-2">Essais</th>
                    <th className="py-1.5 pr-2">Meilleur</th>
                    <th className="py-1.5 pr-2">Erreurs (meilleur)</th>
                    <th className="py-1.5 pr-2">Seuil</th>
                    <th className="py-1.5">Valeur retenue</th>
                  </tr>
                </thead>
                <tbody>
                  {report.groups.map((group) => (
                    <tr
                      key={group.amount}
                      className="border-t border-gold-400/10 text-gold-100/75"
                    >
                      <td className="py-1.5 pr-2 font-semibold text-gold-100">
                        {group.label}
                      </td>
                      <td className="py-1.5 pr-2">{group.attempts}/3</td>
                      <td className="py-1.5 pr-2">{formatFcfa(group.bestPot)}</td>
                      <td className="py-1.5 pr-2">
                        {group.bestErrors}
                        {group.averaged && (
                          <span className="ml-1 text-amber-200">(≥ seuil → moyenne)</span>
                        )}
                      </td>
                      <td className="py-1.5 pr-2">≥ {group.threshold}</td>
                      <td className="py-1.5 font-semibold text-gold-100">
                        {formatFcfa(group.value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-1 text-[0.62rem] text-gold-200/50">
              Total des groupes : {formatFcfa(report.totalRaw)} ×{" "}
              {Math.round(report.multiplier * 100)} % ={" "}
              <strong className="text-gold-100">{formatFcfa(report.amount)}</strong>
            </p>
          </div>

          {endsAt && (
            <p className="text-[0.68rem] text-gold-200/55">
              Campagne clôturée le {formatDate(endsAt)}. L&apos;administrateur
              publiera le prochain calendrier ; vos essais seront alors remis à
              zéro lors de la nouvelle campagne.
            </p>
          )}
          {history.length > 0 && (
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-gold-200/55">
                Détail de vos parties
              </p>
              <ul className="mt-2 space-y-1.5">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-gold-400/12 bg-night-950/40 px-3 py-2 text-xs text-gold-100/70"
                  >
                    <span>
                      Partie #{item.id} · {findIn(groups, item.amount)?.short} F
                    </span>
                    <span className="font-semibold text-gold-100">
                      {formatFcfa(item.pot)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex justify-center">
            <Link href="/" className="btn-ghost">
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function PauseScreen({
  pauseRemaining,
  pauseUntil,
  onResume,
  busy,
}: {
  pauseRemaining: number;
  pauseUntil: string | null;
  onResume: () => void;
  busy: boolean;
}) {
  const minutes = Math.floor(pauseRemaining / 60000);
  const seconds = Math.floor((pauseRemaining % 60000) / 1000);
  const expired = pauseRemaining <= 0;
  return (
    <div className="panel panel-gold mx-auto max-w-2xl overflow-hidden text-center animate-rise">
      <div className="bg-gradient-to-r from-royal-700/60 via-night-900/60 to-ember-600/40 px-6 py-8">
        <span className="text-4xl" aria-hidden="true">
          ☕
        </span>
        <h1 className="mt-3 font-display text-2xl text-gold-100">
          {expired ? "Temps de pause écoulé" : "Pause en cours"}
        </h1>
        <p className="mt-2 text-sm text-gold-100/70">
          {expired
            ? "Le délai de 30 minutes est dépassé. Appuyez sur le bouton pour vérifier l'état de votre partie."
            : "Votre partie est suspendue. Le chronomètre tourne : vous pouvez reprendre à tout moment."}
        </p>
        <div className="mx-auto mt-6 w-fit rounded-3xl border border-gold-400/35 bg-night-950/60 px-8 py-5">
          <p className="font-display text-4xl tabular-nums text-gold-100 glow-gold">
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </p>
          <p className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-200/60">
            avant fermeture
          </p>
        </div>
      </div>
      <div className="space-y-3 px-6 py-6">
        <p className="text-xs text-gold-100/65">
          Si vous ne revenez pas dans le délai, la partie est fermée et comptée
          comme une première partie épuisée.
          {pauseUntil && ` Reprise possible jusqu'à ${formatDateTime(pauseUntil)}.`}
        </p>
        <button
          type="button"
          onClick={onResume}
          disabled={busy}
          className="btn-gold w-full sm:w-auto"
        >
          {busy ? "Reprise…" : "Reprendre la partie"}
        </button>
      </div>
    </div>
  );
}

function SeriesScreen({
  game,
  busy,
  onContinue,
  onPause,
}: {
  game: GameView;
  busy: boolean;
  onContinue: () => void;
  onPause: () => void;
}) {
  const groups = useAmountGroups();
  const group = findIn(groups, game.amount);
  const series = Math.floor(game.answeredCount / RULES.answersPerSeries);
  return (
    <div className="mx-auto max-w-3xl animate-rise">
      <div className="panel panel-gold overflow-hidden">
        <div className={`bg-gradient-to-r ${group?.gradient ?? "from-royal-700 to-night-900"} px-6 py-6 text-white`}>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-white/75">
            Série {series} terminée · {game.answeredCount} questions répondues
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl">
            Voulez-vous faire une pause ou continuer ?
          </h1>
          <p className="mt-2 text-xs text-white/80">
            La pause peut durer jusqu&apos;à {RULES.pauseMinutes} minutes. Un
            chronomètre sera automatiquement lancé.
          </p>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-4">
          <StatTile label="Cagnotte" value={formatFcfa(game.pot)} tone="gold" />
          <StatTile
            label="Bonnes réponses"
            value={`${game.correctCount}`}
            hint={`${game.wrongCount} erreur(s)`}
            tone="jade"
          />
          <StatTile
            label="Série actuelle"
            value={`${game.streak}`}
            hint={`Record ${game.bestStreak}`}
            tone="sky"
          />
          <StatTile
            label="Grâces"
            value={`${game.graceShields}`}
            hint={`${game.gracesEarned * 2} offertes`}
            tone="ember"
          />
        </div>
        <div className="flex flex-col gap-3 px-5 pb-6 sm:flex-row">
          <button
            type="button"
            onClick={onContinue}
            disabled={busy}
            className="btn-gold flex-1"
          >
            {busy ? "Chargement…" : "Continuer maintenant"}
          </button>
          <button
            type="button"
            onClick={onPause}
            disabled={busy}
            className="btn-ghost flex-1"
          >
            Prendre une pause de 30 min
          </button>
        </div>
      </div>
      <p className="mt-4 text-center text-[0.68rem] text-gold-200/45">
        {game.questionsRemaining} question(s) restante(s) ·{" "}
        {game.graceShields > 0
          ? `${game.graceShields} grâce(s) disponible(s) : une erreur ne coûtera rien.`
          : `7 bonnes réponses successives offrent ${RULES.graceShieldsPerGrant} grâces (essais 10 à 12 uniquement).`}
      </p>
    </div>
  );
}

function PlayScreen({
  question,
  game,
  secondsLeft,
  selection,
  busy,
  onSelect,
  onSubmit,
  attemptsUsed,
  attemptInGroup,
  difficulty,
}: {
  question: QuestionView;
  game: GameView;
  secondsLeft: number;
  selection: number | null;
  busy: boolean;
  onSelect: (index: number) => void;
  onSubmit: () => void;
  attemptsUsed: number;
  attemptInGroup: number;
  difficulty: string;
}) {
  const groups = useAmountGroups();
  const category = CATEGORY_STYLE[question.category] ?? CATEGORY_STYLE.reflexion;
  const group = findIn(groups, game.amount);
  const progress = Math.min(
    100,
    (game.answeredCount / Math.max(1, game.questionsTarget)) * 100,
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
      <section className="panel overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-400/15 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] ${category.className}`}
            >
              <span aria-hidden="true">{category.icon}</span>
              {question.categoryLabel}
            </span>
            {question.reused && (
              <span
                className="chip !border-sky-300/40 !bg-sky-400/10 !text-[0.58rem] !text-sky-100"
                title="Thème déjà abordé dans un essai précédent : présenté ici sous une nouvelle forme (jamais exactement identique)"
              >
                🔁 cycle {question.variantIndex + 1} — nouvelle forme
              </span>
            )}
            <span className="chip !text-[0.58rem]">
              Essai {attemptsUsed}/{RULES.maxAttempts}
            </span>
            <span
              className="chip !border-amber-300/40 !bg-amber-400/10 !text-[0.58rem] !text-amber-100"
              title="Les questions montent en difficulté à chaque nouvel essai dans le même groupe"
            >
              🎯 {difficulty} · essai {attemptInGroup}/3 dans ce groupe
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold-200/60">
                Question
              </p>
              <p className="font-display text-sm text-gold-100">
                {game.answeredCount + 1}{" "}
                <span className="text-gold-200/40">/ {game.questionsTarget}</span>
              </p>
            </div>
            <TimerRing secondsLeft={secondsLeft} total={question.seconds} />
          </div>
        </div>

        <div className="h-1.5 w-full bg-night-950/70">
          <div
            className={`h-full bg-gradient-to-r ${group?.bar ?? "from-gold-300 to-gold-500"}`}
            style={{ width: `${progress}%`, transition: "width .4s ease" }}
          />
        </div>

        <div className="px-4 py-5 sm:px-6">
          {question.imageUrl && (
            <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-gold-400/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={question.imageUrl}
                alt="Scène biblique symbolique à identifier"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950/70 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-3 rounded-full bg-night-950/80 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.15em] text-gold-200">
                Image à identifier · aucun personnage
              </span>
            </div>
          )}
          <h1 className="font-display text-lg leading-snug text-gold-50 sm:text-xl">
            {question.prompt}
          </h1>
          <p className="mt-2 text-[0.66rem] uppercase tracking-[0.14em] text-gold-200/40">
            Choisissez une seule réponse avant la fin du chrono
          </p>

          <div className="mt-5 grid gap-2.5">
            {question.options.map((option, index) => {
              const active = selection === index;
              return (
                <button
                  key={`${question.gameQuestionId}-${index}`}
                  type="button"
                  disabled={busy}
                  onClick={() => onSelect(index)}
                  className={`group flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                    active
                      ? "border-gold-300 bg-gradient-to-r from-gold-400/25 to-royal-700/30 shadow-[0_0_0_1px_rgba(244,215,142,0.5)]"
                      : "border-gold-400/15 bg-night-950/45 hover:border-gold-400/40 hover:bg-night-900/70"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[0.7rem] font-extrabold ${
                      active
                        ? "border-gold-200 bg-gold-300 text-[#211303]"
                        : "border-gold-400/30 bg-night-900/60 text-gold-200/70"
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span
                    className={`text-[0.82rem] leading-relaxed ${
                      active ? "text-gold-50" : "text-gold-100/80"
                    }`}
                  >
                    {option}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.65rem] text-gold-200/50">
              {secondsLeft <= 5
                ? "Dernières secondes : validez vite !"
                : `Temps restant : ${secondsLeft} s`}
            </p>
            <button
              type="button"
              onClick={onSubmit}
              disabled={busy || selection === null}
              className="btn-gold w-full sm:w-auto"
            >
              {busy ? "Vérification…" : "Valider ma réponse"}
            </button>
          </div>
        </div>
      </section>

      <aside className="space-y-3">
        <PotCard pot={game.pot} amount={game.amount} />
        <div className="grid grid-cols-2 gap-2.5">
          <StatTile
            label="Bonnes"
            value={`${game.correctCount}`}
            tone="jade"
            hint="cagnotte stable"
          />
          <StatTile
            label="Erreurs"
            value={`${game.wrongCount}`}
            tone="ember"
            hint={`bonus max ${RULES.maxBonusQuestions}`}
          />
          <StatTile
            label="Série"
            value={`${game.streak}`}
            tone="sky"
            hint={`Record ${game.bestStreak}`}
          />
          <StatTile
            label="Grâces"
            value={`${game.graceShields}`}
            tone="gold"
            hint={`${RULES.graceThreshold} bonnes = 2 grâces (essais 10-12)`}
          />
        </div>
        <div className="panel rounded-2xl p-4">
          <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold-200/60">
            Encouragements
          </p>
          <ul className="mt-2 space-y-2 text-[0.7rem] leading-relaxed text-gold-100/70">
            <li>
              {game.graceShields > 0
                ? `🛡️ ${game.graceShields} grâce(s) active(s) : vos prochaines erreurs ne diminuent pas la cagnotte.`
                : "🛡️ 7 bonnes réponses successives offrent 2 grâces (essais 10 à 12 uniquement)."}
            </li>
            <li>
              ➕ Chaque partie inclut d&apos;office{" "}
              {RULES.maxBonusQuestions} questions bonus d&apos;encouragement.
            </li>
            <li>
              🏁 {game.questionsRemaining} question(s) restante(s) sur{" "}
              {game.questionsTarget}.
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

function FeedbackScreen({
  feedback,
  groupAmount,
  attemptUsed,
  onNext,
  busy,
}: {
  feedback: AnswerResult;
  groupAmount: number;
  attemptUsed: number;
  onNext: () => void;
  busy: boolean;
}) {
  const groups = useAmountGroups();
  const isCorrect = feedback.correct;
  return (
    <div className="mx-auto max-w-3xl animate-rise">
      <div
        className={`panel overflow-hidden rounded-3xl ${
          isCorrect ? "panel-gold" : ""
        }`}
      >
        <div
          className={`px-5 py-6 sm:px-7 ${
            isCorrect
              ? "bg-gradient-to-r from-emerald-600/40 via-emerald-500/15 to-night-900/40"
              : "bg-gradient-to-r from-ember-600/45 via-rose-500/15 to-night-900/40"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full border text-2xl ${
                isCorrect
                  ? "border-emerald-300/50 bg-emerald-400/20"
                  : "border-rose-300/50 bg-rose-400/20"
              }`}
            >
              {isCorrect ? "✓" : "✕"}
            </span>
            <div>
              <h1 className="font-display text-xl text-gold-50 sm:text-2xl">
                {isCorrect
                  ? "Bonne réponse ! Pour la gloire de Dieu."
                  : feedback.timedOut
                    ? "Le temps est écoulé"
                    : "Réponse incorrecte"}
              </h1>
              <p className="text-xs text-gold-100/75">
                {isCorrect
                  ? "Cagnotte maintenue : le montant initial ne peut pas augmenter"
                  : feedback.graceUsed
                    ? "Grâce utilisée : aucune perte sur votre cagnotte"
                    : `−${RULES.penaltyPerWrong} F sur votre cagnotte (elle ne peut que diminuer)`}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 px-5 py-6 sm:px-7">
          <div className="rounded-xl border border-gold-400/20 bg-night-950/50 p-4">
            <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold-200/55">
              Réponse juste
            </p>
            <p className="mt-1 text-sm font-semibold text-gold-100">
              {feedback.correctDisplayIndex >= 0
                ? `Option ${String.fromCharCode(65 + feedback.correctDisplayIndex)}`
                : "—"}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-gold-100/80">
              {feedback.explanation}
            </p>
            <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-gold-300/80">
              {feedback.reference}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <StatTile
              label="Cagnotte"
              value={formatFcfa(feedback.game.pot)}
              tone="gold"
            />
            <StatTile
              label="Variation"
              value={
                feedback.potDelta > 0
                  ? `+${feedback.potDelta} F`
                  : feedback.potDelta < 0
                    ? `${feedback.potDelta} F`
                    : "stable"
              }
              tone={feedback.potDelta < 0 ? "ember" : "gold"}
            />
            <StatTile
              label="Série"
              value={`${feedback.game.streak}`}
              tone="sky"
            />
            <StatTile
              label="Grâces"
              value={`${feedback.game.graceShields}`}
              tone="gold"
            />
          </div>

          {feedback.graceEarned && (
            <div className="rounded-xl border border-emerald-300/40 bg-emerald-400/10 px-4 py-3 text-xs text-emerald-100">
              🛡️ Exploit de foi : {RULES.graceThreshold} bonnes réponses
              successives ! Vous gagnez {RULES.graceShieldsPerGrant} grâces pour
              vous tromper sans perdre d&apos;argent (essai{" "}
              {feedback.attemptNumber}/{RULES.maxAttempts} — grâce valable aux
              essais 10 à 12).
            </div>
          )}
          {feedback.bonusAdded > 0 && (
            <div className="rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
              ➕ Encouragement : {feedback.bonusAdded} question(s) supplémentaire(s)
              ajoutée(s) — maximum {RULES.maxBonusQuestions} au total par partie.
            </div>
          )}
          {!isCorrect && !feedback.graceUsed && (
            <p className="text-[0.68rem] text-gold-200/55">
              Rappel : {RULES.graceThreshold} bonnes réponses consécutives
              ouvrent {RULES.graceShieldsPerGrant} grâces uniquement aux essais
              10 à 12. Groupe {findIn(groups, groupAmount)?.label ?? ""} · Essai{" "}
              {attemptUsed}/{RULES.maxAttempts}.
            </p>
          )}

          <button
            type="button"
            onClick={onNext}
            disabled={busy}
            className="btn-gold w-full sm:w-auto"
          >
            {busy
              ? "Chargement…"
              : feedback.finished
                ? "Découvrir mon résultat"
                : feedback.awaitingSeriesChoice
                  ? "Poursuivre la série"
                  : "Question suivante →"}
          </button>
        </div>
      </div>
    </div>
  );
}

function LobbyScreen({
  state,
  lastFinished,
  busy,
  pendingGroup,
  onPick,
  onStart,
  onCancel,
}: {
  state: PlayState;
  lastFinished?: GameView;
  busy: boolean;
  pendingGroup: number | null;
  onPick: (amount: number | null) => void;
  onStart: (amount: number) => void;
  onCancel: () => void;
}) {
  const groups = useAmountGroups();
  const pending = pendingGroup ? findIn(groups, pendingGroup) : null;
  return (
    <div className="space-y-5 animate-fade-up">
      <section className="panel panel-gold relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-200/60">
              Avant de commencer à jouer
            </p>
            <h1 className="mt-1 font-display text-2xl text-gold-100 sm:text-3xl">
              Fais ton choix, {state.participant.firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-gold-100/70">
              Choisissez votre groupe de montant pour la gloire de Dieu.{" "}
              <strong className="text-gold-200">3 essais maximum par groupe</strong>{" "}
              : une 4ᵉ tentative dans le même montant est refusée et vous propose
              de choisir un autre groupe. À chaque nouvel essai dans le même
              groupe, les questions montent en difficulté :{" "}
              <strong className="text-amber-200">
                essai 1 = fondation, essai 2 = approfondi, essai 3 = exigeant
              </strong>
              .
            </p>
          </div>
          <div className="rounded-2xl border border-gold-400/25 bg-night-950/50 px-4 py-3">
            <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold-200/60">
              Essais restants
            </p>
            <p className="font-display text-2xl text-gold-100">
              {state.attempts.remaining}
              <span className="text-sm text-gold-200/50">
                {" "}
                / {state.attempts.limit}
              </span>
            </p>
            <p className="mt-1 text-[0.6rem] text-gold-200/50">
              {state.campaign.endsAt
                ? `Campagne jusqu'au ${formatDate(state.campaign.endsAt)}`
                : "Campagne ouverte"}
            </p>
          </div>
        </div>
      </section>

      {lastFinished && (
        <section className="panel overflow-hidden rounded-3xl">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.18em] text-gold-200/55">
                Votre dernière partie
              </p>
              <h2 className="mt-1 font-display text-lg text-gold-100">
                {formatFcfa(lastFinished.pot)}{" "}
                <span className="text-xs font-normal text-gold-200/60">
                  — groupe {findIn(groups, lastFinished.amount)?.label}
                </span>
              </h2>
              <p className="mt-1 text-[0.7rem] text-gold-100/60">
                {lastFinished.correctCount} bonne(s) ·{" "}
                {lastFinished.wrongCount} erreur(s) ·{" "}
                {lastFinished.answeredCount}/{lastFinished.questionsTarget}{" "}
                questions · {formatDateTime(lastFinished.finishedAt)}
              </p>
              {lastFinished.closedReason === "pause_expired" && (
                <p className="mt-1 text-[0.68rem] font-semibold text-amber-200">
                  Partie fermée : pause de 30 minutes dépassée.
                </p>
              )}
            </div>
            <span className="chip">#{lastFinished.id}</span>
          </div>
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((group: AmountGroup) => (
          <GroupColumn
            key={group.amount}
            group={group}
            progress={state.groups.find(
              (item: GroupProgress) => item.amount === group.amount,
            )}
            exhaustedGroups={state.exhaustedGroups}
            disabled={busy}
            onSelect={(amount) => onPick(amount)}
          />
        ))}
      </div>

      {state.history.length > 0 && (
        <section className="panel overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-display text-base text-gold-100">
              Historique de mes parties
            </h2>
            <span className="chip">{state.history.length} partie(s)</span>
          </div>
          <div className="scroll-area overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="bg-night-950/60 text-[0.58rem] uppercase tracking-[0.12em] text-gold-200/55">
                <tr>
                  <th className="px-4 py-2">#</th>
                  <th className="px-4 py-2">Groupe</th>
                  <th className="px-4 py-2">Bonnes</th>
                  <th className="px-4 py-2">Erreurs</th>
                  <th className="px-4 py-2">Cagnotte</th>
                  <th className="px-4 py-2">État</th>
                </tr>
              </thead>
              <tbody>
                {state.history.map((item) => {
                  const itemGroup = findIn(groups, item.amount);
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-gold-400/10 text-gold-100/75"
                    >
                      <td className="px-4 py-2">#{item.id}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[0.62rem] font-bold ${itemGroup?.badge ?? "bg-white/10"}`}
                        >
                          {itemGroup?.short} F
                        </span>
                      </td>
                      <td className="px-4 py-2 text-emerald-200">
                        {item.correctCount}
                      </td>
                      <td className="px-4 py-2 text-rose-200">
                        {item.wrongCount}
                      </td>
                      <td className="px-4 py-2 font-semibold text-gold-100">
                        {formatFcfa(item.pot)}
                      </td>
                      <td className="px-4 py-2 text-[0.65rem] uppercase tracking-[0.1em] text-gold-200/60">
                        {item.status === "completed"
                          ? "Terminée"
                          : item.status === "closed"
                            ? "Fermée"
                            : item.status === "paused"
                              ? "En pause"
                              : "En cours"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <BrandMark size={30} />
          <h2 className="font-display text-base text-gold-100">
            Les 12 essais, comme les 12 tribus
          </h2>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12">
          {TRIBE_NAMES.map((tribe, index) => (
            <div
              key={tribe}
              className={`rounded-lg border px-1.5 py-1.5 text-center ${
                index < state.attempts.used
                  ? "border-gold-300/50 bg-gold-400/20"
                  : "border-gold-400/12 bg-night-950/45"
              }`}
            >
              <p className="text-[0.56rem] font-bold text-gold-200/70">
                {index + 1}
              </p>
              <p className="truncate text-[0.55rem] text-gold-100/55">{tribe}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[0.68rem] leading-relaxed text-gold-100/60">
          Chaque partie consomme un essai. Une pause non reprise dans les 30
          minutes ferme la partie et consomme l&apos;essai. Une fois les 12 essais
          épuisés, il faut attendre {RULES.waitDaysAfterFailure} jours.
        </p>
      </section>

      {pending && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-night-950/80 p-3 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="panel panel-gold scroll-area max-h-[92dvh] w-full max-w-lg animate-rise overflow-y-auto rounded-3xl">
            <div
              className={`bg-gradient-to-r ${pending.gradient} px-5 py-4 text-white`}
            >
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/80">
                Confirmation de votre choix
              </p>
              <h2 className="mt-1 font-display text-2xl">
                {pending.label} pour Jésus
              </h2>
              <p className="text-xs text-white/80">
                {pending.total} questions ({pending.questions} + 5 bonus) ·{" "}
                {pending.title}
              </p>
            </div>
            <div className="space-y-3 px-5 py-5">
              <ul className="space-y-2 text-xs text-gold-100/75">
                <li>
                  ✦ Cet engagement consomme <strong>1 de vos 12 essais</strong>.
                </li>
                <li>
                  ✦ {RULES.questionSeconds} secondes par question, sans
                  interruption.
                </li>
                <li>
                  ✦ Cagnotte de départ : <strong>{pending.label}</strong> — elle
                  reste <strong>stable</strong> si vous répondez juste et ne peut
                  que <strong>diminuer</strong> (−1 000 F par erreur, sauf grâce).
                </li>
                <li>
                  ✦ {RULES.graceThreshold} bonnes réponses successives ={" "}
                  {RULES.graceShieldsPerGrant} grâces (essais 10 à 12 uniquement).
                </li>
                <li>
                  ✦ Pause proposée après chaque série de{" "}
                  {RULES.answersPerSeries} questions.
                </li>
              </ul>
              <div className="flex flex-col gap-2 sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => onStart(pending.amount)}
                  disabled={busy}
                  className="btn-gold flex-1"
                >
                  {busy ? "Ouverture…" : "Commencer pour Jésus Christ"}
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={busy}
                  className="btn-ghost flex-1"
                >
                  Pas encore
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
