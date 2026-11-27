import type { ChannelShare, DashboardStat, RecordStatus } from "@/lib/api/types";

/**
 * Datos semilla de la API simulada. Las fechas se expresan como "hace N
 * minutos" y se convierten a ISO al crear la base (ver db.ts).
 */

export const statsSeed: DashboardStat[] = [
  {
    id: "active-records",
    label: "Registros activos",
    value: 1284,
    format: "number",
    delta: { value: 0.124, unit: "percent", period: "vs. mes anterior", positive: true },
  },
  {
    id: "users",
    label: "Usuarios",
    value: 342,
    format: "number",
    delta: { value: 18, unit: "number", period: "esta semana", positive: true },
  },
  {
    id: "conversion",
    label: "Tasa de conversión",
    value: 0.032,
    format: "percent",
    delta: { value: -0.4, unit: "points", period: "vs. mes anterior", positive: false },
  },
  {
    id: "pending",
    label: "Pendientes",
    value: 18,
    format: "number",
    hint: "4 vencen hoy",
  },
];

/** Registros creados por día; el último valor es hoy. */
export const activitySeed = [
  4, 6, 3, 8, 5, 9, 7, 6, 10, 8, 12, 9, 7, 11, 13, 10, 8, 14, 12, 9, 15, 13, 11, 16,
  14, 12, 17, 15, 18, 16,
];

export const channelsSeed: ChannelShare[] = [
  { id: "web", label: "Canal web", value: 482 },
  { id: "app", label: "App móvil", value: 356 },
  { id: "direct", label: "Ventas directas", value: 214 },
  { id: "partners", label: "Partners", value: 148 },
  { id: "other", label: "Otros", value: 84 },
];

export const recordsSeed: {
  id: string;
  name: string;
  category: string;
  status: RecordStatus;
  owner: string;
  updatedMinutesAgo: number;
}[] = [
  { id: "1042", name: "Proyecto Atlas", category: "Implementación", status: "active", owner: "Sofía Herrera", updatedMinutesAgo: 12 },
  { id: "1041", name: "Campaña Q4", category: "Marketing", status: "review", owner: "Martín López", updatedMinutesAgo: 64 },
  { id: "1040", name: "Onboarding Norte", category: "Clientes", status: "active", owner: "Lucía Benítez", updatedMinutesAgo: 190 },
  { id: "1039", name: "Rediseño del sitio", category: "Producto", status: "paused", owner: "Tomás Acosta", updatedMinutesAgo: 1_380 },
  { id: "1038", name: "Integración ERP", category: "Tecnología", status: "done", owner: "Valentina Ruiz", updatedMinutesAgo: 2_900 },
  { id: "1037", name: "Portal de proveedores", category: "Tecnología", status: "active", owner: "Joaquín Méndez", updatedMinutesAgo: 4_200 },
  { id: "1036", name: "Plan de fidelización", category: "Marketing", status: "review", owner: "Camila Duarte", updatedMinutesAgo: 5_800 },
  { id: "1035", name: "Auditoría de seguridad", category: "Tecnología", status: "done", owner: "Nicolás Paz", updatedMinutesAgo: 7_100 },
  { id: "1034", name: "Expansión Córdoba", category: "Clientes", status: "active", owner: "Florencia Sosa", updatedMinutesAgo: 9_400 },
  { id: "1033", name: "Capacitación interna", category: "Operaciones", status: "paused", owner: "Agustín Romero", updatedMinutesAgo: 12_600 },
  { id: "1032", name: "Migración de datos", category: "Tecnología", status: "done", owner: "Valentina Ruiz", updatedMinutesAgo: 15_000 },
  { id: "1031", name: "Encuesta de satisfacción", category: "Clientes", status: "done", owner: "Lucía Benítez", updatedMinutesAgo: 20_200 },
];

export const notificationsSeed = [
  {
    id: "n-3",
    title: "Nuevo registro creado",
    description: "Proyecto Atlas fue agregado al espacio de trabajo.",
    minutesAgo: 5,
    read: false,
  },
  {
    id: "n-2",
    title: "Invitación aceptada",
    description: "Martina Gómez se unió al equipo.",
    minutesAgo: 125,
    read: false,
  },
  {
    id: "n-1",
    title: "Exportación lista",
    description: "El reporte mensual ya está disponible.",
    minutesAgo: 1_500,
    read: true,
  },
];
