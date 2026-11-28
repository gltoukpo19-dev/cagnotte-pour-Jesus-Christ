import { count } from "drizzle-orm";
import { db } from "@/db";
import { participants, questions, settings } from "@/db/schema";
import { ensureTables } from "./bootstrap";
import { RULES } from "./constants";
import { bankQuestions } from "./questions";

/** Jeton de démonstration : permet de tester le jeu immédiatement. */
export const DEMO_TOKEN = "demo-vino-esvi-2026";

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  const endsAt = new Date(Date.now() + 45 * 86_400_000);
  await db
    .insert(settings)
    .values({
      id: 1,
      campaignLabel: "Campagne Vino-Esvi — Gloire à Dieu",
      campaignEndsAt: endsAt,
      attemptsLimit: RULES.maxAttempts,
      pauseMinutes: RULES.pauseMinutes,
      questionSeconds: RULES.questionSeconds,
      waitDaysAfterFailure: RULES.waitDaysAfterFailure,
    })
    .onConflictDoNothing();

  const questionCount = await db.select({ total: count() }).from(questions);
  if (Number(questionCount[0]?.total ?? 0) < bankQuestions.length) {
    await db
      .insert(questions)
      .values(
        bankQuestions.map((question) => ({
          category: question.category,
          reference: question.reference,
          prompt: question.prompt,
          options: question.options,
          correctIndex: question.correctIndex,
          explanation: question.explanation,
          imageUrl: question.imageUrl ?? null,
          level: question.level ?? "profonde",
          active: true,
        })),
      )
      .onConflictDoNothing();
  }

  const participantCount = await db.select({ total: count() }).from(participants);
  if (Number(participantCount[0]?.total ?? 0) === 0) {
    await db
      .insert(participants)
      .values([
        {
          firstName: "Grâce",
          lastName: "Démo",
          whatsapp: "+2250700000000",
          token: DEMO_TOKEN,
          notes: "Accès de démonstration — lien valable 12 parties.",
        },
        {
          firstName: "Emmanuel",
          lastName: "Koffi",
          whatsapp: "+2250555555555",
          token: "vino-demo-emmanuel",
          notes: "Participant de démonstration.",
        },
        {
          firstName: "Esther",
          lastName: "N'Guessan",
          whatsapp: "+2250123456789",
          token: "vino-demo-esther",
          notes: "Participante de démonstration.",
        },
      ])
      .onConflictDoNothing();
  }
}

/**
 * Initialise la base au premier accès (paramètres, banque de questions,
 * participants de démonstration). Idempotent.
 */
export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}
