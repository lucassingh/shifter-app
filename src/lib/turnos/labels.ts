import type {
  AppointmentKind,
  AppointmentStatus,
  Channel,
  InsuranceKind,
  SpecialtyArea,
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
  "bg-[color-mix(in_oklab,var(--muted-foreground)_14%,transparent)] border-l-muted-foreground",
  "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] border-l-foreground",
] as const;

/** Áreas de especialidades, en el orden en que se muestran. */
export const SPECIALTY_AREAS: { id: SpecialtyArea; label: string }[] = [
  { id: "estetica", label: "Dermatología y estética" },
  { id: "adultos", label: "Clínica y especialidades de adultos" },
  { id: "pediatria", label: "Pediatría" },
  { id: "salud-mental", label: "Terapias y salud mental" },
  { id: "odontologia", label: "Odontología" },
  { id: "estudios", label: "Estudios y vacunatorio" },
];

export const INSURANCE_KIND: Record<InsuranceKind, string> = {
  prepaga: "Prepaga",
  "obra-social": "Obra social",
  mutual: "Mutual",
  particular: "Particular",
};
