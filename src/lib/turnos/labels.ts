import type {
  AppointmentKind,
  AppointmentStatus,
  Channel,
  ConversationStatus,
  ReminderStatus,
  WaitlistStatus,
} from "@/lib/api/types";

/**
 * Textos y variantes de badge de cada estado del dominio, definidos una sola
 * vez. Los usan las pantallas, la reserva del paciente y los reportes.
 */

export type BadgeTone = "neutral" | "outline" | "primary" | "accent" | "success" | "warning" | "danger";

export const APPOINTMENT_STATUS: Record<AppointmentStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Sin confirmar", tone: "warning" },
  confirmed: { label: "Confirmado", tone: "success" },
  "checked-in": { label: "En sala", tone: "primary" },
  completed: { label: "Atendido", tone: "neutral" },
  "no-show": { label: "Ausente", tone: "danger" },
  cancelled: { label: "Cancelado", tone: "outline" },
};

export const CHANNEL: Record<Channel, { label: string; short: string }> = {
  whatsapp: { label: "WhatsApp", short: "WA" },
  web: { label: "Web", short: "Web" },
  reception: { label: "Recepción", short: "Rec." },
  instagram: { label: "Instagram", short: "IG" },
};

export const APPOINTMENT_KIND: Record<AppointmentKind, string> = {
  "first-visit": "Primera vez",
  "follow-up": "Control",
  procedure: "Tratamiento",
};

export const CONVERSATION_STATUS: Record<ConversationStatus, { label: string; tone: BadgeTone }> = {
  assistant: { label: "Asistente", tone: "accent" },
  "needs-human": { label: "Necesita a alguien", tone: "warning" },
  human: { label: "Recepción", tone: "primary" },
  resolved: { label: "Resuelta", tone: "success" },
};

export const REMINDER_STATUS: Record<ReminderStatus, { label: string; tone: BadgeTone }> = {
  scheduled: { label: "Programado", tone: "outline" },
  sent: { label: "Enviado", tone: "neutral" },
  read: { label: "Leído", tone: "primary" },
  confirmed: { label: "Confirmó", tone: "success" },
  cancelled: { label: "Canceló", tone: "danger" },
  "no-answer": { label: "Sin respuesta", tone: "warning" },
};

export const WAITLIST_STATUS: Record<WaitlistStatus, { label: string; tone: BadgeTone }> = {
  waiting: { label: "Esperando", tone: "warning" },
  offered: { label: "Turno ofrecido", tone: "primary" },
  booked: { label: "Reservó", tone: "success" },
  expired: { label: "Venció", tone: "outline" },
};

/**
 * Paleta de las columnas de la agenda (índice `colorIndex` de cada
 * profesional). Son tonos suaves de fondo con texto `text-foreground`, así
 * cumplen contraste en claro y en oscuro.
 */
export const AGENDA_COLORS = [
  "bg-[color-mix(in_oklab,var(--primary)_16%,transparent)] border-l-primary",
  "bg-[color-mix(in_oklab,var(--secondary)_14%,transparent)] border-l-secondary",
  "bg-[color-mix(in_oklab,var(--success)_14%,transparent)] border-l-success",
  "bg-[color-mix(in_oklab,var(--accent)_26%,transparent)] border-l-accent",
  "bg-[color-mix(in_oklab,var(--warning)_14%,transparent)] border-l-warning",
  "bg-[color-mix(in_oklab,var(--secondary)_7%,transparent)] border-l-secondary/50",
  "bg-[color-mix(in_oklab,var(--brand-mark)_22%,transparent)] border-l-brand-mark",
  "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] border-l-foreground",
] as const;
