import { count, isNull } from "drizzle-orm";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { participants, questions, settings } from "@/db/schema";
import { ensureTables } from "./bootstrap";
import { AMOUNT_GROUPS, RULES } from "./constants";
import { cancelFourthAttempts, migrateNiveauOnePots } from "./migrate";
import { bankQuestions } from "./questions";
import { QUESTION_IMAGES } from "./question-pools/images";

/** Jeton de démonstration : permet de tester le jeu immédiatement. */
export const DEMO_TOKEN = "demo-vino-esvi-2026";

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  // Auto-initialisation du schéma : fonctionne même sur une base vide
  // (Neon/Supabase neuf) sans exécuter drizzle-kit push au préalable.
  await ensureTables();
  // Nouvelle mise à jour en vigueur : recalcule les cagnottes du niveau 1
  // (1er essai de chaque groupe), parties écoulées comme en cours.
  try {
    const migrated = await migrateNiveauOnePots();
    if (migrated > 0) {
      console.log(`[vino-esvi] migration niveau 1 : ${migrated} partie(s) recalculée(s)`);
    }
  } catch (error) {
    console.error("[vino-esvi] migration niveau 1 différée :", error);
  }
  // Annule tout 4e essai dans un même groupe et prévient le participant.
  try {
    const cancelled = await cancelFourthAttempts();
    if (cancelled > 0) {
      console.log(`[vino-esvi] ${cancelled} essai(s) au-delà du 3ᵉ annulé(s)`);
    }
  } catch (error) {
    console.error("[vino-esvi] annulation des 4e essais différée :", error);
  }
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

  // Groupes de montants par défaut + thème initial, si jamais configurés.
  await db
    .update(settings)
    .set({
      amountGroups: AMOUNT_GROUPS.map((group) => ({
        amount: group.amount,
        questions: group.questions,
        title: group.title,
      })),
      themeIndex: 0,
    })
    .where(and(eq(settings.id, 1), isNull(settings.amountGroups)));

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

  // Les images des questions « à identifier » sont embarquées en data-URI :
  // on remplace les anciens chemins /images/... par les data-URI embarquées.
  const legacyImagePaths: Record<string, string> = {
    "/images/signe-buisson-ardent.jpg": QUESTION_IMAGES.buisson,
    "/images/signe-tables-loi.jpg": QUESTION_IMAGES.tables,
    "/images/signe-chandelier-or.jpg": QUESTION_IMAGES.chandelier,
    "/images/signe-arbre-moutarde.jpg": QUESTION_IMAGES.moutarde,
    "/images/signe-corbeille-roseaux.jpg": QUESTION_IMAGES.corbeille,
    "/images/signe-parchemin-seaux.jpg": QUESTION_IMAGES.parchemin,
  };
  for (const [path, uri] of Object.entries(legacyImagePaths)) {
    await db
      .update(questions)
      .set({ imageUrl: uri })
      .where(eq(questions.imageUrl, path));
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
