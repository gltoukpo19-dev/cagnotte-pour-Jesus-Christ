"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { participants, questions, settings } from "@/db/schema";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MS,
  buildSessionValue,
  checkPin,
  isAdminAuthenticated,
} from "@/lib/admin-auth";
import { normalizeWhatsapp } from "@/lib/format";
import { generateParticipantToken } from "@/lib/tokens";

export type ActionState = { error?: string; success?: string } | null;

async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    throw new Error("Accès administrateur requis.");
  }
}

function refreshAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/questions");
  revalidatePath("/admin/groupes/25000");
  revalidatePath("/admin/groupes/50000");
  revalidatePath("/admin/groupes/75000");
  revalidatePath("/admin/groupes/100000");
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const pin = String(formData.get("pin") ?? "");
  if (!checkPin(pin)) {
    return { error: "Code administrateur incorrect. Réessayez." };
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, buildSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(ADMIN_SESSION_MS / 1000),
  });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export async function createParticipantAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const rawWhatsapp = String(formData.get("whatsapp") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (firstName.length < 2 || lastName.length < 2) {
    return { error: "Renseignez le nom et le prénom (2 caractères minimum)." };
  }
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  if (whatsapp.replace(/\D/g, "").length < 8) {
    return { error: "Numéro WhatsApp invalide. Exemple : +225 07 00 00 00 00." };
  }

  await db.insert(participants).values({
    firstName,
    lastName,
    whatsapp,
    token: generateParticipantToken(),
    notes: notes || null,
  });
  refreshAdmin();
  return {
    success: `Lien de jeu créé pour ${firstName} ${lastName}. Copiez-le et envoyez-le par WhatsApp.`,
  };
}

export async function updateParticipantAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("participantId"));
  if (!Number.isFinite(id)) return { error: "Participant introuvable." };
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const whatsapp = normalizeWhatsapp(String(formData.get("whatsapp") ?? ""));
  const notes = String(formData.get("notes") ?? "").trim();
  if (firstName.length < 2 || lastName.length < 2) {
    return { error: "Nom et prénom obligatoires." };
  }
  await db
    .update(participants)
    .set({ firstName, lastName, whatsapp, notes: notes || null })
    .where(eq(participants.id, id));
  revalidatePath(`/admin/participants/${id}`);
  refreshAdmin();
  return { success: "Fiche participant mise à jour." };
}

export async function resetParticipantAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("participantId"));
  if (!Number.isFinite(id)) return;
  await db
    .update(participants)
    .set({ attemptsUsed: 0, blockedUntil: null })
    .where(eq(participants.id, id));
  revalidatePath(`/admin/participants/${id}`);
  refreshAdmin();
}

export async function regenerateTokenAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("participantId"));
  if (!Number.isFinite(id)) return;
  await db
    .update(participants)
    .set({ token: generateParticipantToken(), linkSentAt: null })
    .where(eq(participants.id, id));
  revalidatePath(`/admin/participants/${id}`);
  refreshAdmin();
}

export async function markLinkSentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("participantId"));
  if (!Number.isFinite(id)) return;
  await db
    .update(participants)
    .set({ linkSentAt: new Date() })
    .where(eq(participants.id, id));
  revalidatePath(`/admin/participants/${id}`);
  refreshAdmin();
}

export async function deleteParticipantAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("participantId"));
  if (!Number.isFinite(id)) return;
  await db.delete(participants).where(eq(participants.id, id));
  refreshAdmin();
  redirect("/admin");
}

export async function saveCampaignAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const label = String(formData.get("campaignLabel") ?? "").trim();
  const rawEnd = String(formData.get("campaignEndsAt") ?? "").trim();
  const attemptsLimit = Number(formData.get("attemptsLimit") ?? 12);
  const pauseMinutes = Number(formData.get("pauseMinutes") ?? 30);

  if (!label) return { error: "Donnez un nom à la campagne." };
  // Le champ datetime-local est interprété en heure d'Abidjan (UTC+0), comme
  // l'affichage, afin d'éviter tout décalage entre le serveur et l'interface.
  const normalizedEnd = rawEnd
    ? new Date(/T\d{2}:\d{2}$/.test(rawEnd) ? `${rawEnd}:00Z` : `${rawEnd}Z`)
    : null;
  const endsAt = normalizedEnd;
  if (rawEnd && (!endsAt || Number.isNaN(endsAt.getTime()))) {
    return { error: "Date de fin invalide." };
  }

  await db
    .update(settings)
    .set({
      campaignLabel: label,
      campaignEndsAt: endsAt,
      attemptsLimit:
        Number.isFinite(attemptsLimit) && attemptsLimit > 0 ? attemptsLimit : 12,
      pauseMinutes:
        Number.isFinite(pauseMinutes) && pauseMinutes > 0 ? pauseMinutes : 30,
      updatedAt: new Date(),
    })
    .where(eq(settings.id, 1));
  refreshAdmin();
  return { success: "Paramètres de la campagne enregistrés." };
}

/** Ouvre une nouvelle campagne et remet les 12 essais à tous les participants. */
export async function newCampaignAction(): Promise<void> {
  await requireAdmin();
  const startedAt = new Date();
  const endsAt = new Date(startedAt.getTime() + 45 * 86_400_000);
  await db
    .update(settings)
    .set({
      campaignLabel: `Campagne Vino-Esvi — ${startedAt.toLocaleDateString("fr-FR")}`,
      campaignStartedAt: startedAt,
      campaignEndsAt: endsAt,
      updatedAt: startedAt,
    })
    .where(eq(settings.id, 1));
  await db
    .update(participants)
    .set({ attemptsUsed: 0, blockedUntil: null });
  refreshAdmin();
}

export async function toggleQuestionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("questionId"));
  const active = String(formData.get("active")) === "true";
  if (!Number.isFinite(id)) return;
  await db.update(questions).set({ active: !active }).where(eq(questions.id, id));
  revalidatePath("/admin/questions");
  refreshAdmin();
}

export async function createQuestionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const category = String(formData.get("category") ?? "reflexion");
  const reference = String(formData.get("reference") ?? "").trim();
  const prompt = String(formData.get("prompt") ?? "").trim();
  const explanation = String(formData.get("explanation") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const correctIndex = Number(formData.get("correctIndex") ?? 0);
  const options = [0, 1, 2, 3].map((index) =>
    String(formData.get(`option${index}`) ?? "").trim(),
  );

  if (!["reflexion", "image", "verset"].includes(category)) {
    return { error: "Catégorie invalide." };
  }
  if (!reference || prompt.length < 15) {
    return { error: "Renseignez la référence biblique et une question complète." };
  }
  if (options.some((option) => option.length < 1)) {
    return { error: "Les quatre propositions doivent être remplies." };
  }
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    return { error: "Indiquez la bonne réponse." };
  }
  if (explanation.length < 10) {
    return { error: "Ajoutez une explication biblique (10 caractères minimum)." };
  }

  const existing = await db
    .select({ id: questions.id })
    .from(questions)
    .where(eq(questions.prompt, prompt))
    .limit(1);
  if (existing.length > 0) {
    return { error: "Cette question existe déjà dans la banque." };
  }

  await db.insert(questions).values({
    category,
    reference,
    prompt,
    options,
    correctIndex,
    explanation,
    imageUrl: imageUrl || null,
    level: "profonde",
    active: true,
  });
  revalidatePath("/admin/questions");
  refreshAdmin();
  return { success: "Nouvelle question ajoutée à la banque." };
}

export async function latestParticipants(limit = 5) {
  await requireAdmin();
  return db.select().from(participants).orderBy(desc(participants.createdAt)).limit(limit);
}
