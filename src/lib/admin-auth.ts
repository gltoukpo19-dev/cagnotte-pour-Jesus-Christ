import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "vino_admin_session";

/** Durée de validité d'une session administrateur (12 heures). */
export const ADMIN_SESSION_MS = 12 * 60 * 60 * 1000;

function adminPin(): string {
  return process.env.ADMIN_PIN ?? "gloire2026";
}

function secret(): string {
  const explicit = process.env.ADMIN_SECRET;
  if (explicit && explicit.length >= 16) return explicit;
  // Fallback local uniquement : en production, définir ADMIN_SECRET.
  return `vino-esvi-local-${adminPin()}-secret`;
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

/**
 * Valeur de session signée : `<issuedAt>.<signature HMAC>`.
 * La date d'émission permet d'expirer la session côté serveur et d'afficher
 * le temps restant à l'administrateur.
 */
export function buildSessionValue(now = Date.now()): string {
  const issuedAt = String(now);
  return `${issuedAt}.${sign(issuedAt)}`;
}

export function verifySessionValue(
  value: string | undefined,
  now = Date.now(),
): boolean {
  if (!value) return false;
  const [issuedAt, signature] = value.split(".");
  if (!issuedAt || !signature || !/^\d+$/.test(issuedAt)) return false;
  const expected = sign(issuedAt);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  let valid: boolean;
  try {
    valid = timingSafeEqual(a, b);
  } catch {
    return false;
  }
  if (!valid) return false;
  const age = now - Number(issuedAt);
  return age >= 0 && age <= ADMIN_SESSION_MS;
}

/** Date d'expiration d'une session valide (pour l'affichage), sinon null. */
export function adminSessionExpiry(
  value: string | undefined,
  now = Date.now(),
): Date | null {
  if (!verifySessionValue(value, now)) return null;
  return new Date(Number(value!.split(".")[0]) + ADMIN_SESSION_MS);
}

export function checkPin(candidate: string): boolean {
  const expected = adminPin();
  const a = Buffer.from(candidate.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionValue(store.get(COOKIE_NAME)?.value);
}

/** Expiration de la session courante, si elle est valide. */
export async function currentAdminSessionExpiry(): Promise<Date | null> {
  const store = await cookies();
  return adminSessionExpiry(store.get(COOKIE_NAME)?.value);
}

export const ADMIN_COOKIE = COOKIE_NAME;
