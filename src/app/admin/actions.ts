"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { participants, questions, rewardTransfers, settings } from "@/db/schema";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MS,
  buildSessionValue,
  checkPin,
  isAdminAuthenticated,
} from "@/lib/admin-auth";
import { normalizeWhatsapp } from "@/lib/format";
import { generateParticipantToken } from "@/lib/tokens";
import { nextThemeIndex, THEMES } from "@/lib/themes";
import { getProvider } from "@/lib/rewards";
import sharp from "sharp";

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
  // À chaque nouvelle campagne, le thème (couleurs + polices) tourne
  // automatiquement pour offrir une nouvelle présentation aux participants.
  const current = await db
    .select({ themeIndex: settings.themeIndex })
    .from(settings)
    .where(eq(settings.id, 1))
    .limit(1);
  const nextTheme = nextThemeIndex(Number(current[0]?.themeIndex ?? 0));
  await db
    .update(settings)
    .set({
      campaignLabel: `Campagne Vino-Esvi — ${startedAt.toLocaleDateString("fr-FR")}`,
      campaignStartedAt: startedAt,
      campaignEndsAt: endsAt,
      themeIndex: nextTheme,
      updatedAt: startedAt,
    })
    .where(eq(settings.id, 1));
  await db
    .update(participants)
    .set({ attemptsUsed: 0, blockedUntil: null });
  refreshAdmin();
}

/**
 * Enregistre les groupes de montants pour les prochaines campagnes.
 * S'applique aux nouvelles parties ; les parties en cours gardent leur
 * montant initial.
 */
export async function saveGroupsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const raw = String(formData.get("groupsJson") ?? "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { error: "Format des groupes invalide." };
  }
  if (!Array.isArray(parsed) || parsed.length < 2 || parsed.length > 6) {
    return { error: "Prévoyez entre 2 et 6 groupes de montants." };
  }
  const seen = new Set<number>();
  const groups: { amount: number; questions: number; title?: string }[] = [];
  for (const item of parsed) {
    const amount = Math.floor(Number((item as { amount?: unknown }).amount));
    const questions = Math.floor(Number((item as { questions?: unknown }).questions));
    const title = String((item as { title?: unknown }).title ?? "").trim().slice(0, 60);
    if (!Number.isFinite(amount) || amount < 1000 || amount > 10_000_000) {
      return { error: `Montant invalide : ${String((item as { amount?: unknown }).amount)}.` };
    }
    if (seen.has(amount)) {
      return { error: `Le montant ${amount.toLocaleString("fr-FR")} FCFA est en double.` };
    }
    if (!Number.isFinite(questions) || questions < 5 || questions > 500) {
      return { error: `Nombre de questions invalide pour ${amount.toLocaleString("fr-FR")} F (5 à 500).` };
    }
    seen.add(amount);
    groups.push({ amount, questions, title: title || undefined });
  }
  groups.sort((a, b) => a.amount - b.amount);

  await db
    .update(settings)
    .set({ amountGroups: groups, updatedAt: new Date() })
    .where(eq(settings.id, 1));
  refreshAdmin();
  return {
    success: `${groups.length} groupes enregistrés pour les prochaines campagnes : ${groups
      .map((g) => `${g.amount.toLocaleString("fr-FR")} F (${g.questions} q.)`)
      .join(" · ")}.`,
  };
}

/** Change le thème (couleurs + polices) affiché aux participants. */
export async function saveThemeAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const index = Number(formData.get("themeIndex") ?? 0);
  if (!Number.isFinite(index)) return;
  await db
    .update(settings)
    .set({ themeIndex: ((index % THEMES.length) + THEMES.length) % THEMES.length, updatedAt: new Date() })
    .where(eq(settings.id, 1));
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
  let imageUrl = String(formData.get("imageUrl") ?? "").trim();
  // Upload d'un fichier image (catégorie « image à identifier ») : l'image est
  // embarquée en data-URI, donc affichée partout sans dépendre de /public.
  const imageFile = formData.get("imageFile");
  if (imageFile instanceof File && imageFile.size > 0) {
    if (!imageFile.type.startsWith("image/")) {
      return { error: "Le fichier doit être une image (png, jpg, webp…)." };
    }
    if (imageFile.size > 8 * 1024 * 1024) {
      return { error: "Image trop lourde (8 Mo maximum)." };
    }
    try {
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const optimized = await sharp(buffer)
        .resize(768, null, { withoutEnlargement: true })
        .webp({ quality: 72 })
        .toBuffer();
      imageUrl = `data:image/webp;base64,${optimized.toString("base64")}`;
    } catch {
      return { error: "Image illisible : choisissez un fichier image valide." };
    }
  }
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

/* ------------------------------------------------------------------ */
/* Distribution des récompenses (campagne clôturée)                   */
/* ------------------------------------------------------------------ */

export type RewardActionState = {
  error?: string;
  success?: string;
  token?: string;
  url?: string;
} | null;

/**
 * Génère (ou met à jour) le lien individuel de récompense d'un gagnant.
 * Enregistre les infos du transfert, associe le lien au participant et à la
 * campagne clôturée, et conserve le montant officiel de la campagne.
 */
export async function generateRewardLinkAction(
  _prev: RewardActionState,
  formData: FormData,
): Promise<RewardActionState> {
  await requireAdmin();
  const participantId = Number(formData.get("participantId"));
  if (!Number.isFinite(participantId)) return { error: "Participant introuvable." };

  const company = String(formData.get("company") ?? "");
  const provider = getProvider(company);
  if (!provider) return { error: "Choisissez une compagnie de transfert." };

  const beneficiaryName = String(formData.get("beneficiaryName") ?? "").trim();
  if (beneficiaryName.length < 2) {
    return { error: "Indiquez le nom du bénéficiaire exactement comme sur le transfert." };
  }

  let fields: Record<string, string> = {};
  try {
    fields = JSON.parse(String(formData.get("fieldsJson") ?? "{}")) as Record<string, string>;
  } catch {
    return { error: "Données du transfert invalides." };
  }
  for (const field of provider.fields) {
    if (field.required && !String(fields[field.key] ?? "").trim()) {
      return { error: `Champ requis pour ${provider.label} : ${field.label}.` };
    }
  }
  // On ne garde que les champs prévus pour cette compagnie.
  const cleanFields: Record<string, string> = {};
  for (const field of provider.fields) {
    const value = String(fields[field.key] ?? "").trim();
    if (value) cleanFields[field.key] = value;
  }

  const personalVerse = String(formData.get("personalVerse") ?? "").trim();
  if (personalVerse.length < 10) {
    return { error: "Choisissez ou écrivez un verset personnalisé pour ce gagnant." };
  }

  const amount = Number(formData.get("amount"));
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Montant de la campagne invalide." };
  }

  const [participant] = await db
    .select()
    .from(participants)
    .where(eq(participants.id, participantId))
    .limit(1);
  if (!participant) return { error: "Participant introuvable." };

  const setting = await db
    .select()
    .from(settings)
    .where(eq(settings.id, 1))
    .limit(1);
  const campaign = setting[0];

  const [existing] = await db
    .select()
    .from(rewardTransfers)
    .where(eq(rewardTransfers.participantId, participantId))
    .limit(1);
  if (existing?.status === "sent") {
    return { error: "La récompense a déjà été transmise : le lien est verrouillé." };
  }

  const token = existing?.token ?? generateParticipantToken();
  const values = {
    participantId,
    campaignLabel: campaign?.campaignLabel ?? "Campagne Vino-Esvi",
    campaignStartedAt: campaign?.campaignStartedAt ?? null,
    campaignEndsAt: campaign?.campaignEndsAt ?? null,
    amount,
    company,
    beneficiaryName,
    fields: cleanFields,
    personalVerse,
    token,
    status: "link_generated",
  };

  if (existing) {
    await db
      .update(rewardTransfers)
      .set({ ...values, createdAt: existing.createdAt })
      .where(eq(rewardTransfers.id, existing.id));
  } else {
    await db.insert(rewardTransfers).values(values);
  }

  revalidatePath("/admin/recompenses");
  return {
    success: `Lien de récompense généré pour ${participant.firstName} ${participant.lastName}.`,
    token,
  };
}

/** Marque la récompense comme transmise (bouton « Transmission de la récompense »). */
export async function markRewardSentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("transferId"));
  if (!Number.isFinite(id)) return;
  await db
    .update(rewardTransfers)
    .set({ status: "sent", linkSentAt: new Date() })
    .where(eq(rewardTransfers.id, id));
  revalidatePath("/admin/recompenses");
}
