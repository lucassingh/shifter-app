import { siteConfig } from "@/config/site";
import type { DashboardStat, MetricFormat } from "@/lib/api/types";

const { locale } = siteConfig;
const MINUS = "−";

/** Usa el signo menos tipográfico (−) en lugar del guion. */
const withMinus = (value: string) => value.replace("-", MINUS);

export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale, options).format(value);
}

/** 0.124 → "12,4 %". */
export function formatPercent(value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
    ...options,
  }).format(value);
}

export function formatMetric(value: number, format: MetricFormat) {
  return format === "percent" ? formatPercent(value) : formatNumber(value);
}

/** Variación con signo: "+12,4 %", "−0,4 pp", "+18". */
export function formatDelta({ value, unit }: NonNullable<DashboardStat["delta"]>) {
  const signed = { signDisplay: "exceptZero", maximumFractionDigits: 1 } as const;
  if (unit === "percent") return withMinus(formatPercent(value, signed));
  if (unit === "points") return `${withMinus(formatNumber(value, signed))} pp`;
  return withMinus(formatNumber(value, signed));
}

/** Fechas sin hora (YYYY-MM-DD): se formatean en UTC para no correrse un día. */
export function formatDate(isoDate: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(
    new Date(isoDate),
  );
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

/** "hace 5 minutos", "ayer", "hace 2 semanas". */
export function formatRelativeTime(isoDateTime: string, now = Date.now()) {
  const seconds = Math.round((new Date(isoDateTime).getTime() - now) / 1000);
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.round(seconds / size), unit);
  }
  return formatter.format(0, "minute");
}
