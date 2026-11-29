import { and, asc, count, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { gameQuestions, games } from "@/db/schema";
import { RULES } from "./constants";

/**
 * Migration de la « nouvelle mise à jour en vigueur » :
 * recalcule la cagnotte de toutes les parties de NIVEAU 1 (1er essai dans
 * leur groupe), qu'elles soient déjà écoulées (terminées/fermées) ou en
 * cours, selon la règle actuelle : la cagnotte part du montant du groupe,
 * ne peut jamais augmenter, et diminue de 1 000 F par erreur non couverte
 * par une grâce.
 *
 * Idempotent : exécuté une fois par processus au démarrage.
 */
export async function migrateNiveauOnePots(): Promise<number> {
  const allGames = await db
    .select({
      id: games.id,
      participantId: games.participantId,
      groupAmount: games.groupAmount,
      pot: games.pot,
      bestPot: games.bestPot,
      status: games.status,
    })
    .from(games)
    .orderBy(asc(games.startedAt));

  // Numéro d'essai (1, 2, 3) par participant et par groupe.
  const attemptOf = new Map<number, number>();
  const byKey = new Map<string, number>();
  for (const game of allGames) {
    const key = `${game.participantId}:${game.groupAmount}`;
    const next = (byKey.get(key) ?? 0) + 1;
    byKey.set(key, next);
    attemptOf.set(game.id, next);
  }

  let updated = 0;
  for (const game of allGames) {
    if (attemptOf.get(game.id) !== 1) continue; // uniquement le niveau 1

    const penalties = await db
      .select({ total: count() })
      .from(gameQuestions)
      .where(
        and(
          eq(gameQuestions.gameId, game.id),
          eq(gameQuestions.isCorrect, false),
          eq(gameQuestions.graceUsed, false),
        ),
      );
    const errors = Number(penalties[0]?.total ?? 0);
    const newPot = Math.max(0, game.groupAmount - errors * RULES.penaltyPerWrong);
    // Nouvelle règle : la cagnotte ne peut pas dépasser le montant initial.
    const newBest = game.groupAmount;

    if (newPot !== game.pot || newBest !== game.bestPot) {
      await db
        .update(games)
        .set({ pot: newPot, bestPot: newBest })
        .where(eq(games.id, game.id));
      updated += 1;
    }
  }
  return updated;
}

/** Meilleur montant brut d'un participant (max des cagnottes de ses parties). */
export async function getRawBestPot(participantId: number): Promise<number> {
  const rows = await db
    .select({ best: sql<number>`coalesce(max(${games.pot}), 0)` })
    .from(games)
    .where(eq(games.participantId, participantId));
  return Number(rows[0]?.best ?? 0);
}

/** Montant cumulé d'un participant (somme des cagnottes). */
export async function getCumulativePot(participantId: number): Promise<number> {
  const rows = await db
    .select({ total: sql<number>`coalesce(sum(${games.pot}), 0)` })
    .from(games)
    .where(eq(games.participantId, participantId));
  return Number(rows[0]?.total ?? 0);
}
