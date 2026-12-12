import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  lte,
  sql,
} from "drizzle-orm";
import { db } from "@/db";
import {
  gameQuestions,
  games,
  participants,
  questions,
  settings,
  type Game,
  type Participant,
  type Question,
  type Setting,
} from "@/db/schema";
import {
  AMOUNT_GROUPS,
  DIFFICULTY_BY_ATTEMPT,
  RULES,
  applyBestAdjustment,
  buildCampaignReport,
  difficultyLabel,
  findGroup,
  isGraceAttempt,
  normalizeAmountGroups,
  type AmountGroup,
  type CampaignReport,
  type GroupProgress,
} from "./constants";
import { getRawBestPot } from "./migrate";
import { QUESTION_CATEGORY_LABELS } from "./questions";
import { ensureSeeded } from "./seed";
import { getTheme } from "./themes";

export class GameRuleError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "GameRuleError";
    this.code = code;
    this.status = status;
  }
}

export type { GroupProgress };

export type GameView = {
  id: number;
  amount: number;
  status: string;
  questionsTarget: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  bestStreak: number;
  graceShields: number;
  gracesEarned: number;
  gracesUsed: number;
  bonusQuestions: number;
  pot: number;
  bestPot: number;
  pauseUntil: string | null;
  startedAt: string;
  finishedAt: string | null;
  closedReason: string | null;
  questionsRemaining: number;
};

export type QuestionView = {
  gameId: number;
  gameQuestionId: number;
  position: number;
  total: number;
  category: string;
  categoryLabel: string;
  prompt: string;
  /** true si le thème a déjà été posé à ce participant (servi en révision). */
  reused: boolean;
  /** numéro de la reformulation (0 = première présentation). */
  variantIndex: number;
  reference: string;
  imageUrl: string | null;
  options: string[];
  order: number[];
  deadlineAt: string;
  seconds: number;
  pot: number;
  streak: number;
  graceShields: number;
};

export type ParticipantView = {
  id: number;
  firstName: string;
  lastName: string;
  whatsapp: string;
  token: string;
  attemptsUsed: number;
  /** Meilleur montant des essais, ajusté (−50 % à 12 essais, −15 % sous 6). */
  bestAmount: number;
  /** Meilleur montant brut avant ajustement. */
  bestAmountRaw: number;
};

export type PlayState = {
  participant: ParticipantView;
  campaign: {
    label: string;
    endsAt: string | null;
    active: boolean;
    attemptsLimit: number;
    pauseMinutes: number;
    questionSeconds: number;
  };
  attempts: { used: number; remaining: number; limit: number };
  blockedUntil: string | null;
  groups: GroupProgress[];
  /** Groupes de montants configurés (styles inclus) pour l'affichage. */
  amountGroups: AmountGroup[];
  /** Montants dont les 3 essais sont épuisés (4e tentative proposée ailleurs). */
  exhaustedGroups: number[];
  game: GameView | null;
  question: QuestionView | null;
  awaitingSeriesChoice: boolean;
  notice: string | null;
  history: GameView[];
  serverNow: string;
  /** Numéro de l'essai en cours dans le groupe choisi (1, 2 ou 3). */
  attemptInGroup: number;
  /** Libellé de difficulté de cet essai. */
  difficulty: string;
  /** Bilan affiché à la date de fin de la campagne (null si campagne active). */
  campaignReport: CampaignReport | null;
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

/**
 * Groupes de montants configurés par l'administrateur (lus en base).
 * Retombe sur les groupes par défaut si rien n'est configuré.
 */
export async function getConfiguredGroups(): Promise<AmountGroup[]> {
  const setting = await loadSettings();
  return normalizeAmountGroups(setting.amountGroups);
}

/** Thème actif (couleurs + polices) lu en base. */
export async function getActiveTheme() {
  const setting = await loadSettings();
  return getTheme(setting.themeIndex ?? 0);
}

export async function loadSettings(): Promise<Setting> {
  await ensureSeeded();
  const rows = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  if (rows.length > 0) return rows[0];
  const inserted = await db
    .insert(settings)
    .values({ id: 1, campaignEndsAt: addDays(new Date(), 45) })
    .returning();
  return inserted[0];
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function shuffleOrder(length: number, seed: number): number[] {
  const order = Array.from({ length }, (_, i) => i);
  let state = (seed * 2654435761) >>> 0 || 1;
  for (let i = order.length - 1; i > 0; i -= 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const j = state % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function getShuffleOrder(gameId: number, gameQuestionId: number, length: number) {
  return shuffleOrder(length, gameId * 7919 + gameQuestionId * 31 + 17);
}

function gameToView(game: Game): GameView {
  return {
    id: game.id,
    amount: game.groupAmount,
    status: game.status,
    questionsTarget: game.questionsTarget,
    answeredCount: game.answeredCount,
    correctCount: game.correctCount,
    wrongCount: game.wrongCount,
    streak: game.streak,
    bestStreak: game.bestStreak,
    graceShields: game.graceShields,
    gracesEarned: game.gracesEarned,
    gracesUsed: game.gracesUsed,
    bonusQuestions: game.bonusQuestions,
    pot: game.pot,
    bestPot: game.bestPot,
    pauseUntil: game.pauseUntil ? new Date(game.pauseUntil).toISOString() : null,
    startedAt: new Date(game.startedAt).toISOString(),
    finishedAt: game.finishedAt ? new Date(game.finishedAt).toISOString() : null,
    closedReason: game.closedReason,
    questionsRemaining: Math.max(0, game.questionsTarget - game.answeredCount),
  };
}

async function participantToView(
  participant: Participant,
  limit: number,
): Promise<ParticipantView> {
  const rawBest = await getRawBestPot(participant.id);
  return {
    id: participant.id,
    firstName: participant.firstName,
    lastName: participant.lastName,
    whatsapp: participant.whatsapp,
    token: participant.token,
    attemptsUsed: participant.attemptsUsed,
    bestAmountRaw: rawBest,
    bestAmount: applyBestAdjustment(rawBest, participant.attemptsUsed, limit),
  };
}

export async function getParticipantByToken(token: string): Promise<Participant | null> {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(participants)
    .where(eq(participants.token, token.trim()))
    .limit(1);
  return rows[0] ?? null;
}

export async function getGroupProgress(
  participantId: number,
  since?: Date | null,
): Promise<GroupProgress[]> {
  const rows = await db
    .select({ amount: games.groupAmount, total: count() })
    .from(games)
    .where(
      since
        ? and(eq(games.participantId, participantId), gte(games.startedAt, since))
        : eq(games.participantId, participantId),
    )
    .groupBy(games.groupAmount);

  const counts = new Map<number, number>();
  for (const row of rows) counts.set(row.amount, Number(row.total));

  const groups = await getConfiguredGroups();
  return groups.map((group) => {
    const attempts = counts.get(group.amount) ?? 0;
    return {
      amount: group.amount,
      attempts,
      remaining: Math.max(0, RULES.maxAttemptsPerGroup - attempts),
      exhausted: attempts >= RULES.maxAttemptsPerGroup,
      chosen: attempts > 0,
    };
  });
}

/** Groupes dont les 3 essais sont épuisés (4e tentative refusée). */
export function findExhaustedGroups(progress: GroupProgress[]): number[] {
  return progress.filter((group) => group.exhausted).map((group) => group.amount);
}

export async function getActiveGame(participantId: number): Promise<Game | null> {
  const rows = await db
    .select()
    .from(games)
    .where(
      and(
        eq(games.participantId, participantId),
        inArray(games.status, ["in_progress", "paused"]),
      ),
    )
    .orderBy(desc(games.id))
    .limit(1);
  return rows[0] ?? null;
}

export async function getGameHistory(participantId: number, limit = 12): Promise<GameView[]> {
  const rows = await db
    .select()
    .from(games)
    .where(eq(games.participantId, participantId))
    .orderBy(desc(games.id))
    .limit(limit);
  return rows.map(gameToView);
}

/** Ferme une partie dont la pause de 30 minutes est dépassée. */
async function enforcePauseExpiry(game: Game): Promise<Game | null> {
  if (game.status !== "paused") return game;
  const until = toDate(game.pauseUntil);
  if (until && until.getTime() > Date.now()) return game;
  const closed = await db
    .update(games)
    .set({
      status: "closed",
      closedReason: "pause_expired",
      finishedAt: new Date(),
      lastActivityAt: new Date(),
    })
    .where(eq(games.id, game.id))
    .returning();
  return closed[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* Question selection                                                  */
/* ------------------------------------------------------------------ */

async function pickQuestion(participantId: number, gameId: number, position: number) {
  const [activeQuestions, servedBefore, servedInGame, currentGame] = await Promise.all([
    db
      .select({
        id: questions.id,
        category: questions.category,
        level: questions.level,
      })
      .from(questions)
      .where(eq(questions.active, true)),
    db
      .select({ questionId: gameQuestions.questionId })
      .from(gameQuestions)
      .innerJoin(games, eq(games.id, gameQuestions.gameId))
      .where(eq(games.participantId, participantId)),
    db
      .select({ questionId: gameQuestions.questionId })
      .from(gameQuestions)
      .where(eq(gameQuestions.gameId, gameId)),
    db
      .select({ groupAmount: games.groupAmount })
      .from(games)
      .where(eq(games.id, gameId))
      .limit(1),
  ]);

  // Numéro de l'essai en cours dans ce groupe (1, 2 ou 3).
  let attemptInGroup = 1;
  const groupAmount = currentGame[0]?.groupAmount;
  if (groupAmount) {
    const attemptRows = await db
      .select({ total: count() })
      .from(games)
      .where(
        and(eq(games.participantId, participantId), eq(games.groupAmount, groupAmount)),
      );
    attemptInGroup = Math.max(1, Number(attemptRows[0]?.total ?? 1));
  }
  const levelOrder =
    DIFFICULTY_BY_ATTEMPT[Math.min(attemptInGroup, 3)] ?? DIFFICULTY_BY_ATTEMPT[3];

  // Suivi individuel : combien de fois chaque question a déjà été servie
  // à ce participant (toutes campagnes/groupes confondues).
  const servedCounts = new Map<number, number>();
  for (const row of servedBefore) {
    servedCounts.set(row.questionId, (servedCounts.get(row.questionId) ?? 0) + 1);
  }
  const fresh = new Set(servedCounts.keys());
  const current = new Set(servedInGame.map((row) => row.questionId));

  // CYCLE 1 : tant qu'il reste des questions inédites pour ce participant,
  // seules des questions jamais vues sont servies (jamais de reformulation).
  const unseen = activeQuestions.filter((q) => !fresh.has(q.id) && !current.has(q.id));

  let pool = unseen;
  let cycleReuse = false;
  if (pool.length === 0) {
    // Toute la banque a été utilisée auprès de ce participant : NOUVEAU CYCLE.
    // On ne réutilise que des questions non encore vues DANS CETTE PARTIE,
    // en commençant par celles qui ont été le moins reformulées.
    pool = activeQuestions.filter((q) => !current.has(q.id));
    if (pool.length === 0) pool = activeQuestions;
    cycleReuse = true;
    pool = [...pool].sort(
      (a, b) => (servedCounts.get(a.id) ?? 0) - (servedCounts.get(b.id) ?? 0),
    );
  }
  if (pool.length === 0) {
    throw new GameRuleError(
      "NO_QUESTIONS",
      "La banque de questions est vide. Contactez l'administrateur.",
      500,
    );
  }

  // Difficulté progressive : on choisit le niveau préféré de l'essai en
  // cours (1=moyenne, 2=profonde, 3=exigeante), avec repli sur les autres.
  let byDifficulty = pool;
  for (const level of levelOrder) {
    const matching = pool.filter((q) => q.level === level);
    if (matching.length > 0) {
      byDifficulty = matching;
      break;
    }
  }

  // Alternance : on privilégie une image ou un verset toutes les 4 questions.
  let candidates = byDifficulty;
  if (position % 4 === 0) {
    const special = byDifficulty.filter((q) => q.category !== "reflexion");
    if (special.length > 0) candidates = special;
  }
  const picked = candidates[Math.floor(Math.random() * candidates.length)];

  const rows = await db.select().from(questions).where(eq(questions.id, picked.id)).limit(1);
  const question = rows[0];
  if (!question) {
    throw new GameRuleError("NO_QUESTIONS", "Aucune question disponible.", 500);
  }
  // Cycle 2+ : la question revient sous une reformulation différente selon le
  // nombre de fois où elle a déjà été servie (fondement et bonne réponse
  // conservés, formulation renouvelée, propositions remélangées).
  const reused = cycleReuse || fresh.has(question.id);
  const variantIndex = servedCounts.get(question.id) ?? 0;
  return { question, reused, variantIndex };
}

/** Formulations de reprise : renouvelées à chaque cycle, même fondement biblique. */
const VARIANT_FRAMES: Array<(prompt: string) => string> = [
  (p) => `🔁 Reprise du thème sous une nouvelle forme — ${p}`,
  (p) => `Approfondissons ce passage sous un autre angle : ${p}`,
  (p) => `Nouveau regard sur ce récit biblique : ${p}`,
  (p) => `Revenons sur cette vérité, formulée autrement : ${p}`,
];

export function variantPrompt(prompt: string, variantIndex: number): string {
  return VARIANT_FRAMES[variantIndex % VARIANT_FRAMES.length](prompt);
}

async function buildQuestionView(
  game: Game,
  gameQuestionId: number,
  position: number,
  question: Question,
  servedAt: Date,
  setting: Setting,
  reused = false,
  variantIndex = 0,
): Promise<QuestionView> {
  const seconds = setting.questionSeconds || RULES.questionSeconds;
  const order = getShuffleOrder(game.id, gameQuestionId, question.options.length);
  return {
    gameId: game.id,
    gameQuestionId,
    position,
    total: game.questionsTarget,
    category: question.category,
    categoryLabel: QUESTION_CATEGORY_LABELS[question.category] ?? "Question biblique",
    // Cycle 2+ : reformulation renouvelée (jamais exactement la même façon) ;
    // propositions remélangées à chaque service en plus.
    prompt: reused ? variantPrompt(question.prompt, variantIndex) : question.prompt,
    reused,
    variantIndex,
    reference: question.reference,
    imageUrl: question.imageUrl,
    options: order.map((index) => question.options[index]),
    order,
    deadlineAt: new Date(servedAt.getTime() + seconds * 1000).toISOString(),
    seconds,
    pot: game.pot,
    streak: game.streak,
    graceShields: game.graceShields,
  };
}

async function serveNextQuestion(
  game: Game,
  setting: Setting,
  participantId: number,
): Promise<{ game: Game; question: QuestionView }> {
  const openRows = await db
    .select()
    .from(gameQuestions)
    .where(and(eq(gameQuestions.gameId, game.id), isNull(gameQuestions.answeredAt)))
    .orderBy(desc(gameQuestions.position))
    .limit(1);

  if (openRows.length > 0) {
    const open = openRows[0];
    const questionRows = await db
      .select()
      .from(questions)
      .where(eq(questions.id, open.questionId))
      .limit(1);
    const view = await buildQuestionView(
      game,
      open.id,
      open.position,
      questionRows[0],
      new Date(open.servedAt),
      setting,
    );
    return { game, question: view };
  }

  const position =
    (await db
      .select({ total: count() })
      .from(gameQuestions)
      .where(eq(gameQuestions.gameId, game.id))
      .then((rows) => Number(rows[0]?.total ?? 0))) + 1;

  const picked = await pickQuestion(participantId, game.id, position);
  const { question, reused, variantIndex } = picked;
  const inserted = await db
    .insert(gameQuestions)
    .values({ gameId: game.id, questionId: question.id, position, servedAt: new Date() })
    .returning();
  const row = inserted[0];
  const view = await buildQuestionView(
    game,
    row.id,
    position,
    question,
    new Date(row.servedAt),
    setting,
    reused,
    variantIndex,
  );
  return { game, question: view };
}

/* ------------------------------------------------------------------ */
/* Public state                                                        */
/* ------------------------------------------------------------------ */

/** Bilan de fin de campagne (uniquement quand la campagne est clôturée). */
async function buildReportIfEnded(
  participantId: number,
  attemptsUsed: number,
  campaignActive: boolean,
): Promise<CampaignReport | null> {
  if (campaignActive) return null;
  const rows = await db
    .select({
      groupAmount: games.groupAmount,
      pot: games.pot,
      wrongCount: games.wrongCount,
    })
    .from(games)
    .where(eq(games.participantId, participantId));
  const groups = await getConfiguredGroups();
  return buildCampaignReport(rows, groups, attemptsUsed, RULES.maxAttempts);
}

export async function getPlayState(token: string): Promise<PlayState> {
  const participant = await getParticipantByToken(token);
  if (!participant) {
    throw new GameRuleError("INVALID_TOKEN", "Ce lien de jeu est invalide.", 404);
  }
  const setting = await loadSettings();
  const progress = await getGroupProgress(
    participant.id,
    toDate(setting.campaignStartedAt),
  );
  const exhaustedGroups = findExhaustedGroups(progress);
  const campaignEndsAt = toDate(setting.campaignEndsAt);
  const campaignActive = !campaignEndsAt || campaignEndsAt.getTime() > Date.now();
  const limit = setting.attemptsLimit || RULES.maxAttempts;

  // Message one-shot (ex. 4e essai annulé dans un groupe) : affiché puis effacé.
  let notice: string | null = participant.cancelledNotice ?? null;
  if (participant.cancelledNotice) {
    await db
      .update(participants)
      .set({ cancelledNotice: null })
      .where(eq(participants.id, participant.id));
  }
  let game = await getActiveGame(participant.id);
  if (game) {
    game = await enforcePauseExpiry(game);
    if (game?.status === "closed") {
      notice =
        "Votre pause de 30 minutes est terminée sans retour au jeu : cette partie est épuisée.";
      game = null;
    }
  }

  let question: QuestionView | null = null;
  let awaitingSeriesChoice = false;
  let freshGame = game;
  if (game) {
    if (game.status === "paused") {
      // On ne sert pas de question pendant la pause.
    } else {
      const openRows = await db
        .select({ total: count() })
        .from(gameQuestions)
        .where(and(eq(gameQuestions.gameId, game.id), isNull(gameQuestions.answeredAt)))
        .then((rows) => Number(rows[0]?.total ?? 0));
      const openQuestion = await db
        .select()
        .from(gameQuestions)
        .where(and(eq(gameQuestions.gameId, game.id), isNull(gameQuestions.answeredAt)))
        .orderBy(desc(gameQuestions.position))
        .limit(1);
      if (openQuestion.length > 0) {
        const qRows = await db
          .select()
          .from(questions)
          .where(eq(questions.id, openQuestion[0].questionId))
          .limit(1);
        question = await buildQuestionView(
          game,
          openQuestion[0].id,
          openQuestion[0].position,
          qRows[0],
          new Date(openQuestion[0].servedAt),
          setting,
        );
      } else if (
        game.answeredCount > 0 &&
        game.answeredCount % RULES.answersPerSeries === 0 &&
        game.answeredCount < game.questionsTarget &&
        openRows === 0
      ) {
        awaitingSeriesChoice = true;
      } else {
        const served = await serveNextQuestion(game, setting, participant.id);
        freshGame = served.game;
        question = served.question;
      }
    }
  }

  return {
    participant: await participantToView(participant, limit),
    campaign: {
      label: setting.campaignLabel,
      endsAt: campaignEndsAt ? campaignEndsAt.toISOString() : null,
      active: campaignActive,
      attemptsLimit: limit,
      pauseMinutes: setting.pauseMinutes || RULES.pauseMinutes,
      questionSeconds: setting.questionSeconds || RULES.questionSeconds,
    },
    attempts: {
      used: participant.attemptsUsed,
      remaining: Math.max(0, limit - participant.attemptsUsed),
      limit,
    },
    blockedUntil: participant.blockedUntil
      ? new Date(participant.blockedUntil).toISOString()
      : null,
    groups: progress,
    amountGroups: await getConfiguredGroups(),
    exhaustedGroups,
    game: freshGame ? gameToView(freshGame) : null,
    question,
    awaitingSeriesChoice,
    notice,
    history: await getGameHistory(participant.id, limit),
    attemptInGroup: freshGame
      ? Math.max(
          1,
          progress.find((group) => group.amount === freshGame.groupAmount)
            ?.attempts ?? 1,
        )
      : 1,
    difficulty: difficultyLabel(
      freshGame
        ? Math.max(
            1,
            progress.find((group) => group.amount === freshGame.groupAmount)
              ?.attempts ?? 1,
          )
        : 1,
    ),
    campaignReport: await buildReportIfEnded(
      participant.id,
      participant.attemptsUsed,
      campaignActive,
    ),
    serverNow: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Actions du jeu                                                      */
/* ------------------------------------------------------------------ */

export async function startGame(token: string, amount: number): Promise<PlayState> {
  const participant = await getParticipantByToken(token);
  if (!participant) {
    throw new GameRuleError("INVALID_TOKEN", "Ce lien de jeu est invalide.", 404);
  }
  const setting = await loadSettings();
  const groups = await getConfiguredGroups();
  if (!groups.some((group) => group.amount === amount)) {
    throw new GameRuleError("INVALID_GROUP", "Choisissez un groupe de montant proposé.", 400);
  }
  const campaignEndsAt = toDate(setting.campaignEndsAt);
  if (campaignEndsAt && campaignEndsAt.getTime() < Date.now()) {
    throw new GameRuleError(
      "CAMPAIGN_ENDED",
      "La campagne est clôturée. L'administrateur fixera une nouvelle période de parties.",
      403,
    );
  }
  const blockedUntil = toDate(participant.blockedUntil);
  if (blockedUntil && blockedUntil.getTime() > Date.now()) {
    throw new GameRuleError(
      "BLOCKED",
      `Vos ${setting.attemptsLimit} essais sont épuisés. Vous pourrez revenir à partir du ${blockedUntil.toLocaleDateString(
        "fr-FR",
      )}.`,
      403,
    );
  }
  const existing = await getActiveGame(participant.id);
  if (existing) {
    return getPlayState(token);
  }
  const limit = setting.attemptsLimit || RULES.maxAttempts;
  if (participant.attemptsUsed >= limit) {
    await db
      .update(participants)
      .set({ blockedUntil: addDays(new Date(), setting.waitDaysAfterFailure || 40) })
      .where(eq(participants.id, participant.id));
    throw new GameRuleError(
      "ATTEMPTS_EXHAUSTED",
      `Les ${limit} essais des douze tribus sont épuisés. Vous devez attendre ${
        setting.waitDaysAfterFailure || 40
      } jours avant de recommencer.`,
      403,
    );
  }

  const progress = await getGroupProgress(
    participant.id,
    toDate(setting.campaignStartedAt),
  );

  const group = groups.find((item) => item.amount === amount);
  if (!group) {
    throw new GameRuleError("INVALID_GROUP", "Groupe de montant inconnu.", 400);
  }

  // 3 essais maximum par groupe : une 4e tentative dans ce groupe est
  // refusée et propose de choisir un autre montant.
  const chosen = progress.find((item) => item.amount === amount);
  if (chosen && chosen.exhausted) {
    throw new GameRuleError(
      "GROUP_EXHAUSTED",
      `Vos ${RULES.maxAttemptsPerGroup} essais sont épuisés pour le groupe ${group.label}. Veuillez choisir un autre groupe de montant.`,
      409,
    );
  }

  const created = await db
    .insert(games)
    .values({
      participantId: participant.id,
      groupAmount: amount,
      // Chaque groupe = questions de base + 5 questions bonus fixes
      // (25→30, 50→55, 75→80, 100→105).
      questionsTarget: group.total,
      bonusQuestions: RULES.maxBonusQuestions,
      pot: amount,
      bestPot: amount,
      status: "in_progress",
    })
    .returning();

  await db
    .update(participants)
    .set({ attemptsUsed: participant.attemptsUsed + 1 })
    .where(eq(participants.id, participant.id));

  const served = await serveNextQuestion(created[0], setting, participant.id);
  return getPlayStateWith(token, served.game, served.question, setting);
}

async function getPlayStateWith(
  token: string,
  game: Game,
  question: QuestionView | null,
  setting: Setting,
): Promise<PlayState> {
  const participant = await getParticipantByToken(token);
  if (!participant) throw new GameRuleError("INVALID_TOKEN", "Lien invalide.", 404);
  const progress = await getGroupProgress(
    participant.id,
    toDate(setting.campaignStartedAt),
  );
  const campaignEndsAt = toDate(setting.campaignEndsAt);
  const attemptInGroup = Math.max(
    1,
    progress.find((group) => group.amount === game.groupAmount)?.attempts ?? 1,
  );
  // Message one-shot (ex. 4e essai annulé dans un groupe).
  let notice: string | null = participant.cancelledNotice ?? null;
  if (participant.cancelledNotice) {
    await db
      .update(participants)
      .set({ cancelledNotice: null })
      .where(eq(participants.id, participant.id));
  }
  return {
    participant: await participantToView(
      participant,
      setting.attemptsLimit || RULES.maxAttempts,
    ),
    campaign: {
      label: setting.campaignLabel,
      endsAt: campaignEndsAt ? campaignEndsAt.toISOString() : null,
      active: !campaignEndsAt || campaignEndsAt.getTime() > Date.now(),
      attemptsLimit: setting.attemptsLimit,
      pauseMinutes: setting.pauseMinutes,
      questionSeconds: setting.questionSeconds,
    },
    attempts: {
      used: participant.attemptsUsed,
      remaining: Math.max(0, (setting.attemptsLimit || 12) - participant.attemptsUsed),
      limit: setting.attemptsLimit || 12,
    },
    blockedUntil: participant.blockedUntil
      ? new Date(participant.blockedUntil).toISOString()
      : null,
    groups: progress,
    amountGroups: await getConfiguredGroups(),
    exhaustedGroups: findExhaustedGroups(progress),
    game: gameToView(game),
    question,
    awaitingSeriesChoice: false,
    notice,
    history: await getGameHistory(participant.id, setting.attemptsLimit || 12),
    serverNow: new Date().toISOString(),
    attemptInGroup,
    difficulty: difficultyLabel(attemptInGroup),
    campaignReport: await buildReportIfEnded(
      participant.id,
      participant.attemptsUsed,
      !campaignEndsAt || campaignEndsAt.getTime() > Date.now(),
    ),
  };
}

export type AnswerResult = {
  correct: boolean;
  timedOut: boolean;
  correctDisplayIndex: number;
  selectedDisplayIndex: number | null;
  explanation: string;
  reference: string;
  potDelta: number;
  graceUsed: boolean;
  graceEarned: boolean;
  bonusAdded: number;
  /** Numéro global de l'essai (1..12) et s'il bénéficie de la grâce 7 bonnes. */
  attemptNumber: number;
  graceAllowed: boolean;
  game: GameView;
  question: QuestionView | null;
  awaitingSeriesChoice: boolean;
  finished: boolean;
};

export async function answerQuestion(
  token: string,
  gameQuestionId: number,
  selectedDisplayIndex: number | null,
): Promise<AnswerResult> {
  const participant = await getParticipantByToken(token);
  if (!participant) throw new GameRuleError("INVALID_TOKEN", "Lien invalide.", 404);
  const setting = await loadSettings();

  const rows = await db
    .select({ gq: gameQuestions, game: games })
    .from(gameQuestions)
    .innerJoin(games, eq(games.id, gameQuestions.gameId))
    .where(eq(gameQuestions.id, gameQuestionId))
    .limit(1);
  if (rows.length === 0) {
    throw new GameRuleError("QUESTION_NOT_FOUND", "Question introuvable.", 404);
  }
  const { gq, game } = rows[0];
  if (game.participantId !== participant.id) {
    throw new GameRuleError("FORBIDDEN", "Cette question ne vous appartient pas.", 403);
  }
  if (game.status !== "in_progress") {
    throw new GameRuleError(
      "GAME_NOT_ACTIVE",
      game.status === "paused"
        ? "Le jeu est en pause. Reprenez la partie pour répondre."
        : "Cette partie est terminée.",
      409,
    );
  }
  if (gq.answeredAt) {
    throw new GameRuleError("ALREADY_ANSWERED", "Cette question a déjà reçu une réponse.", 409);
  }

  const questionRows = await db
    .select()
    .from(questions)
    .where(eq(questions.id, gq.questionId))
    .limit(1);
  const question = questionRows[0];
  if (!question) throw new GameRuleError("QUESTION_NOT_FOUND", "Question introuvable.", 404);

  // Numéro global de l'essai (1..12) : la grâce des 7 bonnes réponses
  // n'est accordée qu'aux essais 10, 11 et 12.
  const attemptRows = await db
    .select({ total: count() })
    .from(games)
    .where(and(eq(games.participantId, participant.id), lte(games.id, game.id)));
  const attemptNumber = Math.max(1, Number(attemptRows[0]?.total ?? 1));
  const graceAllowed = isGraceAttempt(attemptNumber);

  const order = getShuffleOrder(game.id, gq.id, question.options.length);
  const seconds = setting.questionSeconds || RULES.questionSeconds;
  const servedAt = new Date(gq.servedAt);
  const elapsedMs = Date.now() - servedAt.getTime();
  const timedOut = elapsedMs > seconds * 1000 + 1500;

  let originalIndex: number | null = null;
  if (
    selectedDisplayIndex !== null &&
    Number.isInteger(selectedDisplayIndex) &&
    selectedDisplayIndex >= 0 &&
    selectedDisplayIndex < order.length
  ) {
    originalIndex = order[selectedDisplayIndex];
  }

  const correct = !timedOut && originalIndex === question.correctIndex;
  const correctDisplayIndex = order.indexOf(question.correctIndex);

  let {
    pot,
    streak,
    bestStreak,
    graceShields,
    gracesEarned,
    gracesUsed,
    correctCount,
    wrongCount,
    bonusQuestions,
    questionsTarget,
    answeredCount,
  } = game;

  let potDelta = 0;
  let graceUsed = false;
  let graceEarned = false;
  let bonusAdded = 0;

  if (correct) {
    // Règle : le montant initial du groupe ne peut pas augmenter.
    // Une bonne réponse laisse la cagnotte STABLE (aucun gain ajouté).
    correctCount += 1;
    streak += 1;
    bestStreak = Math.max(bestStreak, streak);
    if (graceAllowed && streak % RULES.graceThreshold === 0) {
      graceShields += RULES.graceShieldsPerGrant;
      gracesEarned += 1;
      graceEarned = true;
    }
    potDelta = 0;
  } else {
    wrongCount += 1;
    streak = 0;
    if (graceShields > 0) {
      graceShields -= 1;
      gracesUsed += 1;
      graceUsed = true;
    } else {
      pot = Math.max(0, pot - RULES.penaltyPerWrong);
      potDelta = -RULES.penaltyPerWrong;
    }
    if (bonusQuestions < RULES.maxBonusQuestions) {
      bonusAdded = Math.min(
        RULES.bonusPerMistake,
        RULES.maxBonusQuestions - bonusQuestions,
      );
      bonusQuestions += bonusAdded;
      questionsTarget += bonusAdded;
    }
  }
  answeredCount += 1;

  const finished = answeredCount >= questionsTarget;

  const updatedGq = await db
    .update(gameQuestions)
    .set({
      answeredAt: new Date(),
      selectedIndex: originalIndex,
      isCorrect: correct,
      timedOut,
      graceUsed,
      timeSpentMs: elapsedMs,
      potDelta,
    })
    .where(and(eq(gameQuestions.id, gq.id), isNull(gameQuestions.answeredAt)))
    .returning();
  if (updatedGq.length === 0) {
    throw new GameRuleError("ALREADY_ANSWERED", "Cette question a déjà reçu une réponse.", 409);
  }

  const updatedGameRows = await db
    .update(games)
    .set({
      pot,
      bestPot: Math.max(game.bestPot, pot),
      streak,
      bestStreak,
      graceShields,
      gracesEarned,
      gracesUsed,
      correctCount,
      wrongCount,
      bonusQuestions,
      questionsTarget,
      answeredCount,
      lastActivityAt: new Date(),
      status: finished ? "completed" : "in_progress",
      finishedAt: finished ? new Date() : null,
      closedReason: finished ? "completed" : null,
    })
    .where(eq(games.id, game.id))
    .returning();
  const updatedGame = updatedGameRows[0];

  // La question suivante n'est servie qu'après lecture du corrigé : le chrono
  // de 25 secondes ne commence donc jamais pendant que le participant lit.
  const awaitingSeriesChoice =
    !finished && answeredCount % RULES.answersPerSeries === 0;
  const nextQuestion: QuestionView | null = null;

  return {
    correct,
    timedOut,
    correctDisplayIndex,
    selectedDisplayIndex,
    explanation: question.explanation,
    reference: question.reference,
    potDelta,
    graceUsed,
    graceEarned,
    bonusAdded,
    attemptNumber,
    graceAllowed,
    game: gameToView(updatedGame),
    question: nextQuestion,
    awaitingSeriesChoice,
    finished,
  };
}

export async function pauseGame(token: string): Promise<{ pauseUntil: string; game: GameView }> {
  const participant = await getParticipantByToken(token);
  if (!participant) throw new GameRuleError("INVALID_TOKEN", "Lien invalide.", 404);
  const setting = await loadSettings();
  const active = await getActiveGame(participant.id);
  if (!active) throw new GameRuleError("NO_GAME", "Aucune partie en cours.", 404);
  if (active.status === "paused") {
    return {
      pauseUntil: new Date(active.pauseUntil ?? new Date()).toISOString(),
      game: gameToView(active),
    };
  }
  const pauseUntil = addMinutes(new Date(), setting.pauseMinutes || RULES.pauseMinutes);
  const updated = await db
    .update(games)
    .set({ status: "paused", pauseUntil, lastActivityAt: new Date() })
    .where(eq(games.id, active.id))
    .returning();
  return { pauseUntil: pauseUntil.toISOString(), game: gameToView(updated[0]) };
}

export async function resumeGame(token: string): Promise<PlayState> {
  const participant = await getParticipantByToken(token);
  if (!participant) throw new GameRuleError("INVALID_TOKEN", "Lien invalide.", 404);
  const setting = await loadSettings();
  const active = await getActiveGame(participant.id);
  if (!active) {
    return getPlayState(token);
  }
  if (active.status === "paused") {
    const until = toDate(active.pauseUntil);
    if (until && until.getTime() < Date.now()) {
      await enforcePauseExpiry(active);
      throw new GameRuleError(
        "PAUSE_EXPIRED",
        "La pause de 30 minutes est dépassée : cette partie est fermée et comptée comme épuisée.",
        410,
      );
    }
    const updated = await db
      .update(games)
      .set({ status: "in_progress", pauseUntil: null, lastActivityAt: new Date() })
      .where(eq(games.id, active.id))
      .returning();
    const served = await serveNextQuestion(updated[0], setting, participant.id);
    return getPlayStateWith(token, served.game, served.question, setting);
  }
  return getPlayState(token);
}

export async function continueGame(token: string): Promise<PlayState> {
  const participant = await getParticipantByToken(token);
  if (!participant) throw new GameRuleError("INVALID_TOKEN", "Lien invalide.", 404);
  const setting = await loadSettings();
  const active = await getActiveGame(participant.id);
  if (!active) {
    throw new GameRuleError("NO_GAME", "Aucune partie en cours.", 404);
  }
  if (active.status === "paused") {
    throw new GameRuleError("PAUSED", "Le jeu est en pause.", 409);
  }
  if (active.answeredCount >= active.questionsTarget) {
    throw new GameRuleError("FINISHED", "Cette partie est terminée.", 409);
  }
  const served = await serveNextQuestion(active, setting, participant.id);
  return getPlayStateWith(token, served.game, served.question, setting);
}

export async function getGameDetailForParticipant(participantId: number) {
  return db
    .select({
      gq: gameQuestions,
      question: questions,
    })
    .from(gameQuestions)
    .innerJoin(games, eq(games.id, gameQuestions.gameId))
    .innerJoin(questions, eq(questions.id, gameQuestions.questionId))
    .where(eq(games.participantId, participantId))
    .orderBy(asc(gameQuestions.id));
}

export async function countQuestions(): Promise<number> {
  await ensureSeeded();
  const rows = await db.select({ total: count() }).from(questions);
  return Number(rows[0]?.total ?? 0);
}

export async function sqlNow(): Promise<Date> {
  const result = await db.execute<{ now: string }>(sql`select now() as now`);
  const value = result.rows[0]?.now;
  return value ? new Date(value) : new Date();
}
