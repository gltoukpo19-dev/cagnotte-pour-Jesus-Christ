import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "vino_admin_session";

function adminPin(): string {
  return process.env.ADMIN_PIN ?? "gloire2026";
}

function secret(): string {
  return process.env.ADMIN_SECRET ?? `vino-esvi-${adminPin()}-secret`;
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export function buildSessionValue(): string {
  const nonce = sign(`vino-esvi-admin-${Date.now()}`).slice(0, 32);
  return `${nonce}.${sign(nonce)}`;
}

export function verifySessionValue(value: string | undefined): boolean {
  if (!value) return false;
  const [nonce, signature] = value.split(".");
  if (!nonce || !signature) return false;
  const expected = sign(nonce);
  try {
    return timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(signature, "utf8"));
  } catch {
    return false;
  }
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

export const ADMIN_COOKIE = COOKIE_NAME;
