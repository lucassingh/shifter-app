import { toQueryString, type ApiRequest } from "./http";
import type {
  AgendaDay,
  Apariencia,
  AppointmentStatus,
  AppointmentView,
  AppointmentsQuery,
  AvailabilityDay,
  BookingCheckInput,
  CambiosCentro,
  CentroPlataforma,
  CentroPropio,
  Consultorio,
  CreateAppointmentInput,
  CreateAppointmentResult,
  Insurance,
  InsuranceInput,
  Notification,
  NuevoCentroInput,
  OverviewStats,
  Paginated,
  PatientSummary,
  PatientsQuery,
  PlataformaResumen,
  ProfesionalInput,
  ProfessionalSummary,
  ReportData,
  RuleCheck,
  Specialty,
  SpecialtyInput,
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
      /** Secretaría: alta, edición y baja (409 si algún profesional la tiene). */
      create: (input: SpecialtyInput) => request<Specialty>("/specialties", json(input)),
      update: (id: string, input: SpecialtyInput) =>
        request<Specialty>(`/specialties/${encodeURIComponent(id)}`, json(input, "PATCH")),
      remove: (id: string) => request<{ ok: true }>(`/specialties/${encodeURIComponent(id)}`, { method: "DELETE" }),
    },
    insurances: {
      list: (q?: string) => request<Insurance[]>(`/insurances${toQueryString({ q })}`),
      /** Secretaría: alta, edición y baja (409 si está en uso). */
      create: (input: InsuranceInput) => request<Insurance>("/insurances", json(input)),
      update: (id: string, input: InsuranceInput) =>
        request<Insurance>(`/insurances/${encodeURIComponent(id)}`, json(input, "PATCH")),
      remove: (id: string) => request<{ ok: true }>(`/insurances/${encodeURIComponent(id)}`, { method: "DELETE" }),
    },
    professionals: {
      list: (query: { q?: string; specialtyId?: string; insuranceId?: string } = {}) =>
        request<ProfessionalSummary[]>(`/professionals${toQueryString(query)}`),
      get: (id: string) => request<ProfessionalSummary>(`/professionals/${encodeURIComponent(id)}`),
      /** Secretaría: alta, edición y baja (409 si tiene turnos por delante). */
      create: (input: ProfesionalInput) => request<ProfessionalSummary>("/professionals", json(input)),
      update: (id: string, input: ProfesionalInput) =>
        request<ProfessionalSummary>(`/professionals/${encodeURIComponent(id)}`, json(input, "PATCH")),
      remove: (id: string) =>
        request<{ ok: true }>(`/professionals/${encodeURIComponent(id)}`, { method: "DELETE" }),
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
      /**
       * Cambia el estado, reprograma (date + time) o avisa "que pase" (call).
       * Lo que puede cambiar cada rol lo decide la API.
       */
      update: (
        id: string,
        changes: { status?: AppointmentStatus; notes?: string; call?: boolean; date?: string; time?: string },
      ) =>
        request<{ appointment: AppointmentView }>(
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
    notifications: {
      list: () => request<Notification[]>("/notifications"),
      markAllRead: () =>
        request<{ updated: number }>("/notifications/read-all", { method: "POST" }),
    },

    /** El centro de la sesión: datos, apariencia y consultorios. */
    centro: {
      get: () => request<CentroPropio>("/centro"),
      updateApariencia: (apariencia: Apariencia & { restablecer?: boolean }) =>
        request<CentroPropio>("/centro/apariencia", json(apariencia, "PATCH")),
      addConsultorio: (input: { nombre: string; piso?: string }) =>
        request<Consultorio>("/centro/consultorios", json(input)),
    },

    /** Superadmin: los centros como cuentas, sin datos de pacientes. */
    plataforma: {
      resumen: () => request<PlataformaResumen>("/plataforma/resumen"),
      centros: () => request<CentroPlataforma[]>("/plataforma/centros"),
      crear: (input: NuevoCentroInput) =>
        request<CentroPlataforma & { accesoSecretaria: string }>("/plataforma/centros", json(input)),
      actualizar: (id: string, cambios: CambiosCentro) =>
        request<CentroPlataforma>(`/plataforma/centros/${encodeURIComponent(id)}`, json(cambios, "PATCH")),
    },
  };
}

export type Api = ReturnType<typeof createApi>;
