import { siteConfig } from "@/config/site";
import type { Weekday } from "@/lib/api/types";

/**
 * Fechas del negocio. Los turnos usan fecha ("YYYY-MM-DD") y hora ("HH:mm")
 * locales del centro, así que la aritmética se hace en UTC sobre la fecha
 * "pura", sin zonas horarias en el medio.
 */

/** Fecha de hoy en la zona del centro. */
export function businessToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: siteConfig.timeZone }).format(now);
}

/** Hora actual "HH:mm" en la zona del centro. */
export function businessNowTime(now = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: siteConfig.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
}

export function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** 0 = domingo … 6 = sábado. */
export function weekdayOf(date: string): Weekday {
  return new Date(`${date}T00:00:00Z`).getUTCDay() as Weekday;
}

/** Diferencia en días entre dos fechas (b − a). */
export function daysBetween(a: string, b: string) {
  return Math.round(
    (new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / 86_400_000,
  );
}

/** Lunes de la semana de `date`. */
export function startOfWeek(date: string) {
  const weekday = weekdayOf(date);
  return addDays(date, weekday === 0 ? -6 : 1 - weekday);
}

export function toMinutes(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function fromMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Edad cumplida en `onDate`. */
export function ageOn(birthDate: string, onDate: string) {
  const [by, bm, bd] = birthDate.split("-").map(Number);
  const [y, m, d] = onDate.split("-").map(Number);
  let age = y - by;
  if (m < bm || (m === bm && d < bd)) age -= 1;
  return age;
}

const { locale } = siteConfig;

/** "martes 25 de noviembre" */
export function formatLongDate(date: string) {
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** "mar 25 nov" */
export function formatShortDate(date: string) {
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replaceAll(".", "");
}

/** "25/11/2026" */
export function formatNumericDate(date: string) {
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** "Hoy", "Mañana", "Ayer" o la fecha corta. */
export function formatRelativeDay(date: string, today = businessToday()) {
  const diff = daysBetween(today, date);
  if (diff === 0) return "Hoy";
  if (diff === 1) return "Mañana";
  if (diff === -1) return "Ayer";
  return formatShortDate(date);
}

/** Pesos argentinos sin decimales: "$ 40.000". */
export function formatCurrency(value: number) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

/** "$ 12,4 M" para montos grandes en tarjetas. */
export function formatCompactCurrency(value: number) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "ARS",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** 95 → "1 min 35 s", 40 → "40 s". */
export function formatDuration(seconds: number) {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  if (minutes < 60) return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}

/** Primera letra en mayúscula: "lunes 30 de noviembre" → "Lunes 30 de noviembre". */
export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
