import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Paramètres de la campagne (une seule ligne, id = 1).
 * L'administrateur y fixe la date de fin des 12 parties.
 */
export const settings = pgTable("settings", {
  id: integer("id").primaryKey(),
  campaignLabel: text("campaign_label").notNull().default("Campagne Vino-Esvi"),
  campaignStartedAt: timestamp("campaign_started_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  campaignEndsAt: timestamp("campaign_ends_at", { withTimezone: true }),
  attemptsLimit: integer("attempts_limit").notNull().default(12),
  pauseMinutes: integer("pause_minutes").notNull().default(30),
  questionSeconds: integer("question_seconds").notNull().default(25),
  waitDaysAfterFailure: integer("wait_days_after_failure").notNull().default(40),
  /**
   * Groupes de montants configurés par l'administrateur pour les prochaines
   * campagnes : [{ amount, questions, title }].
   */
  amountGroups: jsonb("amount_groups").$type<
    { amount: number; questions: number; title?: string }[]
  >(),
  /** Index du thème actif (couleurs + polices), qui tourne à chaque campagne. */
  themeIndex: integer("theme_index").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Participants enregistrés par l'administrateur (nom, prénom, WhatsApp, lien). */
export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  whatsapp: text("whatsapp").notNull(),
  token: text("token").notNull().unique(),
  attemptsUsed: integer("attempts_used").notNull().default(0),
  blockedUntil: timestamp("blocked_until", { withTimezone: true }),
  linkSentAt: timestamp("link_sent_at", { withTimezone: true }),
  notes: text("notes"),
  /** Message affiché une fois au participant (ex. 4e essai annulé). */
  cancelledNotice: text("cancelled_notice"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Banque de questions bibliques (réflexion, image, verset). */
export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(), // reflexion | image | verset
  reference: text("reference").notNull(),
  prompt: text("prompt").notNull().unique(),
  options: jsonb("options").$type<string[]>().notNull(),
  correctIndex: integer("correct_index").notNull(),
  explanation: text("explanation").notNull(),
  imageUrl: text("image_url"),
  level: text("level").notNull().default("profonde"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Une partie = un essai (12 essais max, symbolisant les 12 tribus d'Israël).
 */
export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  participantId: integer("participant_id")
    .notNull()
    .references(() => participants.id, { onDelete: "cascade" }),
  groupAmount: integer("group_amount").notNull(),
  status: text("status").notNull().default("in_progress"), // in_progress | paused | completed | paused_expired | closed
  questionsTarget: integer("questions_target").notNull(),
  bonusQuestions: integer("bonus_questions").notNull().default(0),
  answeredCount: integer("answered_count").notNull().default(0),
  correctCount: integer("correct_count").notNull().default(0),
  wrongCount: integer("wrong_count").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  bestStreak: integer("best_streak").notNull().default(0),
  graceShields: integer("grace_shields").notNull().default(0),
  gracesEarned: integer("graces_earned").notNull().default(0),
  gracesUsed: integer("graces_used").notNull().default(0),
  pot: integer("pot").notNull(),
  bestPot: integer("best_pot").notNull(),
  pauseUntil: timestamp("pause_until", { withTimezone: true }),
  startedAt: timestamp("started_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  lastActivityAt: timestamp("last_activity_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  closedReason: text("closed_reason"),
});

/** Chaque question servie, sa réponse, son chrono et son impact financier. */
export const gameQuestions = pgTable("game_questions", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id")
    .notNull()
    .references(() => games.id, { onDelete: "cascade" }),
  questionId: integer("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  servedAt: timestamp("served_at", { withTimezone: true }).notNull().defaultNow(),
  answeredAt: timestamp("answered_at", { withTimezone: true }),
  selectedIndex: integer("selected_index"),
  isCorrect: boolean("is_correct"),
  timedOut: boolean("timed_out").notNull().default(false),
  graceUsed: boolean("grace_used").notNull().default(false),
  timeSpentMs: integer("time_spent_ms"),
  potDelta: integer("pot_delta").notNull().default(0),
});

/**
 * Transferts de récompenses effectués hors application (Ria, WU, MoneyGram…)
 * et lien individuel généré pour chaque gagnant d'une campagne clôturée.
 */
export const rewardTransfers = pgTable("reward_transfers", {
  id: serial("id").primaryKey(),
  participantId: integer("participant_id")
    .notNull()
    .references(() => participants.id, { onDelete: "cascade" }),
  campaignLabel: text("campaign_label").notNull(),
  campaignStartedAt: timestamp("campaign_started_at", { withTimezone: true }),
  campaignEndsAt: timestamp("campaign_ends_at", { withTimezone: true }),
  /** Montant officiel de la campagne (snapshot, non ressaisi). */
  amount: integer("amount").notNull(),
  company: text("company").notNull(),
  /** Nom du bénéficiaire exactement comme sur le transfert. */
  beneficiaryName: text("beneficiary_name").notNull(),
  /** Champs du transfert, selon la compagnie choisie. */
  fields: jsonb("fields").$type<Record<string, string>>().notNull(),
  /** Verset biblique personnalisé pour ce gagnant. */
  personalVerse: text("personal_verse").notNull(),
  token: text("token").notNull().unique(),
  status: text("status").notNull().default("link_generated"), // link_generated | sent
  linkSentAt: timestamp("link_sent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Setting = typeof settings.$inferSelect;
export type Participant = typeof participants.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Game = typeof games.$inferSelect;
export type GameQuestion = typeof gameQuestions.$inferSelect;
export type RewardTransfer = typeof rewardTransfers.$inferSelect;
