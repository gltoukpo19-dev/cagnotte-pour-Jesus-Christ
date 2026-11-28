const nf = new Intl.NumberFormat("fr-FR");
export const GAME_TIMEZONE = "Africa/Abidjan";

export function formatFcfa(value: number): string {
  return `${nf.format(Math.max(0, Math.round(value)))} FCFA`;
}

export function formatNumber(value: number): string {
  return nf.format(value);
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: GAME_TIMEZONE,
  });
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: GAME_TIMEZONE,
  });
}

export function relativeDays(target: Date | string): string {
  const date = typeof target === "string" ? new Date(target) : target;
  const diff = date.getTime() - Date.now();
  const days = Math.ceil(diff / 86_400_000);
  if (days > 1) return `dans ${days} jours`;
  if (days === 1) return "demain";
  if (days === 0) return "aujourd'hui";
  return `depuis ${Math.abs(days)} jours`;
}

/** Valeur pour un champ <input type="datetime-local">, stable côté serveur. */
export function toDatetimeLocal(value: Date | string | null): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: GAME_TIMEZONE,
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export function normalizeWhatsapp(raw: string): string {
  return raw.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
}

export function whatsappLink(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function maskWhatsapp(number: string): string {
  const digits = number.replace(/\s/g, "");
  if (digits.length < 5) return digits;
  return `${digits.slice(0, 4)} ••• •• ${digits.slice(-2)}`;
}

export function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}
