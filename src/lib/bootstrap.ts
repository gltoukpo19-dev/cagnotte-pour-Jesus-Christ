import { sql } from "drizzle-orm";
import { db } from "@/db";

/**
 * Création automatique (idempotente) des tables.
 *
 * But : rendre le déploiement "zéro erreur" sur une base neuve (Neon,
 * Supabase…) même si `npx drizzle-kit push` n'a pas été exécuté : au
 * premier démarrage, l'application crée elle-même son schéma.
 * Si `drizzle-kit push` a déjà été utilisé, ces requêtes sont des no-op.
 */

const DDL_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS settings (
    id integer PRIMARY KEY,
    campaign_label text NOT NULL DEFAULT 'Campagne Vino-Esvi',
    campaign_started_at timestamptz NOT NULL DEFAULT now(),
    campaign_ends_at timestamptz,
    attempts_limit integer NOT NULL DEFAULT 12,
    pause_minutes integer NOT NULL DEFAULT 30,
    question_seconds integer NOT NULL DEFAULT 25,
    wait_days_after_failure integer NOT NULL DEFAULT 40,
    amount_groups jsonb,
    theme_index integer NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  // Bases créées avant ces colonnes :
  `ALTER TABLE settings ADD COLUMN IF NOT EXISTS amount_groups jsonb`,
  `ALTER TABLE settings ADD COLUMN IF NOT EXISTS theme_index integer NOT NULL DEFAULT 0`,
  `CREATE TABLE IF NOT EXISTS participants (
    id serial PRIMARY KEY,
    first_name text NOT NULL,
    last_name text NOT NULL,
    whatsapp text NOT NULL,
    token text NOT NULL,
    attempts_used integer NOT NULL DEFAULT 0,
    blocked_until timestamptz,
    link_sent_at timestamptz,
    notes text,
    cancelled_notice text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  // Pour les bases créées avant l'ajout de la colonne :
  `ALTER TABLE participants ADD COLUMN IF NOT EXISTS cancelled_notice text`,
  `CREATE UNIQUE INDEX IF NOT EXISTS participants_token_unique ON participants (token)`,
  `CREATE TABLE IF NOT EXISTS questions (
    id serial PRIMARY KEY,
    category text NOT NULL,
    reference text NOT NULL,
    prompt text NOT NULL,
    options jsonb NOT NULL,
    correct_index integer NOT NULL,
    explanation text NOT NULL,
    image_url text,
    level text NOT NULL DEFAULT 'profonde',
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS questions_prompt_unique ON questions (prompt)`,
  `CREATE TABLE IF NOT EXISTS games (
    id serial PRIMARY KEY,
    participant_id integer NOT NULL REFERENCES participants (id) ON DELETE CASCADE,
    group_amount integer NOT NULL,
    status text NOT NULL DEFAULT 'in_progress',
    questions_target integer NOT NULL,
    bonus_questions integer NOT NULL DEFAULT 0,
    answered_count integer NOT NULL DEFAULT 0,
    correct_count integer NOT NULL DEFAULT 0,
    wrong_count integer NOT NULL DEFAULT 0,
    streak integer NOT NULL DEFAULT 0,
    best_streak integer NOT NULL DEFAULT 0,
    grace_shields integer NOT NULL DEFAULT 0,
    graces_earned integer NOT NULL DEFAULT 0,
    graces_used integer NOT NULL DEFAULT 0,
    pot integer NOT NULL,
    best_pot integer NOT NULL,
    pause_until timestamptz,
    started_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz,
    last_activity_at timestamptz NOT NULL DEFAULT now(),
    closed_reason text
  )`,
  `CREATE TABLE IF NOT EXISTS game_questions (
    id serial PRIMARY KEY,
    game_id integer NOT NULL REFERENCES games (id) ON DELETE CASCADE,
    question_id integer NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
    position integer NOT NULL,
    served_at timestamptz NOT NULL DEFAULT now(),
    answered_at timestamptz,
    selected_index integer,
    is_correct boolean,
    timed_out boolean NOT NULL DEFAULT false,
    grace_used boolean NOT NULL DEFAULT false,
    time_spent_ms integer,
    pot_delta integer NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS game_questions_game_id_idx ON game_questions (game_id)`,
  `CREATE INDEX IF NOT EXISTS games_participant_id_idx ON games (participant_id)`,
];

/** Erreurs PostgreSQL bénignes en cas de création concurrente. */
const BENIGN_CODES = new Set([
  "42P07", // duplicate_table
  "42710", // duplicate_object
  "23505", // unique_violation (index pg_type en concurrence)
]);

let bootstrapPromise: Promise<void> | null = null;

async function runBootstrap(): Promise<void> {
  for (const statement of DDL_STATEMENTS) {
    try {
      await db.execute(sql.raw(statement));
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code && BENIGN_CODES.has(code)) continue;
      throw error;
    }
  }
}

/**
 * Crée les tables si elles n'existent pas encore. Exécuté une seule fois par
 * processus serveur ; sans effet si le schéma est déjà en place.
 */
export function ensureTables(): Promise<void> {
  if (!bootstrapPromise) {
    bootstrapPromise = runBootstrap().catch((error) => {
      bootstrapPromise = null;
      throw error;
    });
  }
  return bootstrapPromise;
}

// Table des récompenses (ajoutée après coup sur les bases existantes)
DDL_STATEMENTS.push(
  `CREATE TABLE IF NOT EXISTS reward_transfers (
    id serial PRIMARY KEY,
    participant_id integer NOT NULL REFERENCES participants (id) ON DELETE CASCADE,
    campaign_label text NOT NULL,
    campaign_started_at timestamptz,
    campaign_ends_at timestamptz,
    amount integer NOT NULL,
    company text NOT NULL,
    beneficiary_name text NOT NULL,
    fields jsonb NOT NULL,
    personal_verse text NOT NULL,
    token text NOT NULL,
    status text NOT NULL DEFAULT 'link_generated',
    link_sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS reward_transfers_token_unique ON reward_transfers (token)`,
);
