import { randomBytes, randomUUID } from "node:crypto";

export function generateParticipantToken(): string {
  return `vino-${randomBytes(9).toString("hex")}`;
}

export function generateAdminState(): string {
  return randomBytes(24).toString("hex");
}

export function generateId(): string {
  return randomUUID();
}
