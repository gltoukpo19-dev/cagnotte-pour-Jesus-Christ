import { and, asc, count, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { gameQuestions, games, participants } from "@/db/schema";
import { RULES, findGroup } from "./constants";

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

/**
 * Annule tout 4e essai (et au-delà) enregistré dans un même groupe de
 * montant : la partie et ses questions sont supprimées, l'essai n'est plus
 * décompté, le blocage 40 jours est levé si besoin, et le participant
 * recevra un message l'informant qu'il a droit à seulement 3 essais par
 * groupe. Idempotent.
 */
export async function cancelFourthAttempts(): Promise<number> {
  const allGames = await db
    .select({
      id: games.id,
      participantId: games.participantId,
      groupAmount: games.groupAmount,
      startedAt: games.startedAt,
    })
    .from(games)
    .orderBy(asc(games.startedAt));

  const attemptCount = new Map<string, number>();
  const toCancel: { gameId: number; participantId: number; groupAmount: number }[] = [];
  for (const game of allGames) {
    const key = `${game.participantId}:${game.groupAmount}`;
    const number = (attemptCount.get(key) ?? 0) + 1;
    attemptCount.set(key, number);
    if (number > RULES.maxAttemptsPerGroup) {
      toCancel.push({
        gameId: game.id,
        participantId: game.participantId,
        groupAmount: game.groupAmount,
      });
    }
  }

  if (toCancel.length === 0) return 0;

  for (const item of toCancel) {
    await db.delete(gameQuestions).where(eq(gameQuestions.gameId, item.gameId));
    await db.delete(games).where(eq(games.id, item.gameId));
  }

  // Décrémenter les essais et informer chaque participant concerné.
  const byParticipant = new Map<number, { count: number; groups: Set<number> }>();
  for (const item of toCancel) {
    const entry = byParticipant.get(item.participantId) ?? {
      count: 0,
      groups: new Set<number>(),
    };
    entry.count += 1;
    entry.groups.add(item.groupAmount);
    byParticipant.set(item.participantId, entry);
  }

  for (const [participantId, entry] of byParticipant) {
    const labels = [...entry.groups]
      .map((amount) => findGroup(amount)?.label ?? `${amount} F`)
      .join(", ");
    const message =
      `Votre essai au-delà du 3ᵉ dans le groupe ${labels} a été annulé : ` +
      `vous avez droit à seulement ${RULES.maxAttemptsPerGroup} essais dans ce groupe de montant.`;
    await db
      .update(participants)
      .set({
        attemptsUsed: sql`greatest(0, attempts_used - ${entry.count})`,
        blockedUntil: sql`case when attempts_used - ${entry.count} < ${RULES.maxAttempts} then null else blocked_until end`,
        cancelledNotice: message,
      })
      .where(eq(participants.id, participantId));
  }

  return toCancel.length;
}
