import { toQueryString, type ApiRequest } from "./http";
import type {
  ActivityPoint,
  AgendaDay,
  AppointmentStatus,
  AppointmentView,
  AppointmentsQuery,
  AvailabilityDay,
  BookingCheckInput,
  ChannelShare,
  ChatMessage,
  Conversation,
  ConversationStatus,
  ConversationSummary,
  CreateAppointmentInput,
  CreateAppointmentResult,
  DashboardStat,
  Insurance,
  Notification,
  OverviewStats,
  Paginated,
  PatientSummary,
  PatientsQuery,
  ProfessionalSummary,
  RecordItem,
  RecordsQuery,
  Reminder,
  ReminderStats,
  ReportData,
  RuleCheck,
  Specialty,
  WaitlistEntry,
} from "./types";

const json = (body: unknown, method = "POST"): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

/**
 * Endpoints de la API, definidos una sola vez. `server.ts` y `browser.ts` los
 * exponen con el transporte que corresponde a cada entorno.
 */
export function createApi(request: ApiRequest) {
  return {
    overview: () => request<OverviewStats>("/overview"),
    reports: (days = 30) => request<ReportData>(`/reports${toQueryString({ days })}`),

    specialties: {
      list: () => request<Specialty[]>("/specialties"),
    },
    insurances: {
      list: (q?: string) => request<Insurance[]>(`/insurances${toQueryString({ q })}`),
    },
    professionals: {
      list: (query: { q?: string; specialtyId?: string; insuranceId?: string } = {}) =>
        request<ProfessionalSummary[]>(`/professionals${toQueryString(query)}`),
      get: (id: string) => request<ProfessionalSummary>(`/professionals/${encodeURIComponent(id)}`),
      availability: (professionalId: string, from?: string, days = 21) =>
        request<AvailabilityDay[]>(`/availability${toQueryString({ professionalId, from, days })}`),
    },
    agenda: {
      day: (date?: string, specialtyId?: string) =>
        request<AgendaDay>(`/agenda${toQueryString({ date, specialtyId })}`),
    },
    appointments: {
      list: (query: AppointmentsQuery = {}) =>
        request<Paginated<AppointmentView>>(`/appointments${toQueryString(query)}`),
      get: (id: string) => request<AppointmentView>(`/appointments/${encodeURIComponent(id)}`),
      /** Cambia el estado. Si se cancela un turno futuro, se ofrece a la lista de espera. */
      update: (id: string, changes: { status?: AppointmentStatus; notes?: string }) =>
        request<{ appointment: AppointmentView; waitlistOffer: WaitlistEntry | null }>(
          `/appointments/${encodeURIComponent(id)}`,
          json(changes, "PATCH"),
        ),
      /** Reserva. Responde 422 con `checks` si una regla lo bloquea y 409 si el horario se ocupó. */
      create: (input: CreateAppointmentInput) =>
        request<CreateAppointmentResult>("/appointments", json(input)),
      check: (input: BookingCheckInput) => request<RuleCheck[]>("/booking/check", json(input)),
    },
    patients: {
      list: (query: PatientsQuery = {}) =>
        request<Paginated<PatientSummary>>(`/patients${toQueryString(query)}`),
      get: (id: string) => request<PatientSummary>(`/patients/${encodeURIComponent(id)}`),
      /** 404 si el DNI no está registrado. */
      lookup: (dni: string) => request<PatientSummary>(`/patients/lookup${toQueryString({ dni })}`),
    },
    waitlist: {
      list: () => request<WaitlistEntry[]>("/waitlist"),
      offer: (id: string) =>
        request<WaitlistEntry>(`/waitlist/${encodeURIComponent(id)}/offer`, { method: "POST" }),
    },
    conversations: {
      list: () => request<ConversationSummary[]>("/conversations"),
      get: (id: string) => request<Conversation>(`/conversations/${encodeURIComponent(id)}`),
      reply: (id: string, text: string) =>
        request<ChatMessage>(`/conversations/${encodeURIComponent(id)}/messages`, json({ text })),
      setStatus: (id: string, status: ConversationStatus) =>
        request<Conversation>(`/conversations/${encodeURIComponent(id)}/status`, json({ status })),
    },
    reminders: {
      list: (status?: Reminder["status"], limit?: number) =>
        request<Reminder[]>(`/reminders${toQueryString({ status, limit })}`),
      stats: () => request<ReminderStats>("/reminders/stats"),
    },
    notifications: {
      list: () => request<Notification[]>("/notifications"),
      markAllRead: () =>
        request<{ updated: number }>("/notifications/read-all", { method: "POST" }),
    },

    /** Datos de ejemplo del starter: se retiran cuando el Inicio nuevo los reemplaza. */
    dashboard: {
      stats: () => request<DashboardStat[]>("/dashboard/stats"),
      activity: (days = 30) =>
        request<ActivityPoint[]>(`/dashboard/activity${toQueryString({ days })}`),
      channels: () => request<ChannelShare[]>("/dashboard/channels"),
    },
    records: {
      list: (query: RecordsQuery = {}) =>
        request<Paginated<RecordItem>>(`/records${toQueryString(query)}`),
      get: (id: string) => request<RecordItem>(`/records/${encodeURIComponent(id)}`),
    },
  };
}

export type Api = ReturnType<typeof createApi>;
