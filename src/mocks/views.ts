import type {
  Appointment,
  AppointmentView,
  AvailabilityDay,
  PatientSummary,
  Patient,
  Professional,
  ProfessionalSummary,
} from "@/lib/api/types";
import { addDays, businessNowTime, daysBetween, toMinutes, weekdayOf } from "@/lib/dates";
import { scheduleSlots } from "./data/appointments";
import type { MockDb } from "./db";

/** Arma las vistas que devuelve la API a partir del estado en memoria. */

export const ACTIVE_STATUSES = new Set<Appointment["status"]>(["pending", "confirmed", "checked-in"]);
export const ATTENDED_STATUSES = new Set<Appointment["status"]>(["completed", "checked-in"]);

export function indexDb(db: MockDb) {
  return {
    professional: new Map(db.professionals.map((item) => [item.id, item])),
    patient: new Map(db.patients.map((item) => [item.id, item])),
    specialty: new Map(db.specialties.map((item) => [item.id, item])),
    insurance: new Map(db.insurances.map((item) => [item.id, item])),
  };
}

export type DbIndex = ReturnType<typeof indexDb>;

export function toAppointmentView(item: Appointment, index: DbIndex): AppointmentView {
  const professional = index.professional.get(item.professionalId);
  const patient = index.patient.get(item.patientId);
  return {
    ...item,
    patientName: patient?.fullName ?? "Paciente",
    patientDni: patient?.dni ?? "",
    patientPhone: patient?.phone ?? "",
    professionalName: professional?.displayName ?? "Profesional",
    specialtyName: index.specialty.get(professional?.specialtyIds[0] ?? "")?.name ?? "",
    insuranceName: index.insurance.get(item.insuranceId)?.name ?? item.insuranceId,
    colorIndex: professional?.colorIndex ?? 0,
  };
}

/** Horarios libres de un profesional en una fecha (sin los que ya pasaron hoy). */
export function freeSlots(db: MockDb, professional: Professional, date: string) {
  if (professional.bookingMode !== "online") return [];
  const walkIn = professional.rules.some(
    (rule) => rule.kind === "walk-in-weekday" && rule.weekday === weekdayOf(date),
  );
  if (walkIn || date < db.today) return [];

  const taken = new Set(
    db.appointments
      .filter((item) => item.professionalId === professional.id && item.date === date && ACTIVE_STATUSES.has(item.status))
      .map((item) => item.time),
  );
  const now = toMinutes(businessNowTime());
  return scheduleSlots(professional, date).filter(
    (time) => !taken.has(time) && (date > db.today || toMinutes(time) > now + 15),
  );
}

export function availability(db: MockDb, professional: Professional, from: string, days: number): AvailabilityDay[] {
  const result: AvailabilityDay[] = [];
  for (let offset = 0; offset < days; offset++) {
    const date = addDays(from, offset);
    const slots = freeSlots(db, professional, date);
    if (slots.length) result.push({ date, slots });
  }
  return result;
}

export function toProfessionalSummary(db: MockDb, professional: Professional, index: DbIndex): ProfessionalSummary {
  const own = db.appointments.filter((item) => item.professionalId === professional.id);

  let nextAvailable: ProfessionalSummary["nextAvailable"] = null;
  for (let offset = 0; offset < 30 && !nextAvailable; offset++) {
    const date = addDays(db.today, offset);
    const [first] = freeSlots(db, professional, date);
    if (first) nextAvailable = { date, time: first };
  }

  const nextWeek = own.filter((item) => {
    const ahead = daysBetween(db.today, item.date);
    return ahead >= 0 && ahead < 7;
  });
  let capacity = 0;
  for (let offset = 0; offset < 7; offset++) {
    capacity += scheduleSlots(professional, addDays(db.today, offset)).length;
  }
  const booked = nextWeek.filter((item) => ACTIVE_STATUSES.has(item.status) || ATTENDED_STATUSES.has(item.status)).length;

  const last30 = own.filter((item) => {
    const ago = daysBetween(item.date, db.today);
    return ago > 0 && ago <= 30 && item.status !== "cancelled";
  });
  const noShows = last30.filter((item) => item.status === "no-show").length;
  const monthPrefix = db.today.slice(0, 7);

  return {
    ...professional,
    specialtyNames: professional.specialtyIds.map((id) => index.specialty.get(id)?.name ?? id),
    nextAvailable,
    occupancy: capacity ? Math.min(1, booked / capacity) : 0,
    noShowRate: last30.length ? noShows / last30.length : 0,
    appointmentsThisMonth: own.filter((item) => item.date.startsWith(monthPrefix) && item.status !== "cancelled").length,
  };
}

export function toPatientSummary(db: MockDb, patient: Patient, index: DbIndex): PatientSummary {
  const own = db.appointments.filter((item) => item.patientId === patient.id);
  const past = own.filter((item) => item.date < db.today || item.status === "completed");
  const visits = past.filter((item) => item.status === "completed").length;
  const noShows = past.filter((item) => item.status === "no-show").length;
  const lastVisit =
    past.filter((item) => item.status === "completed").map((item) => item.date).sort().at(-1) ?? null;
  const next = own
    .filter((item) => item.date >= db.today && ACTIVE_STATUSES.has(item.status))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];

  return {
    ...patient,
    insuranceName: index.insurance.get(patient.insuranceId)?.name ?? patient.insuranceId,
    visits,
    noShows,
    lastVisit,
    nextAppointment: next
      ? {
          date: next.date,
          time: next.time,
          professionalName: index.professional.get(next.professionalId)?.displayName ?? "",
        }
      : null,
  };
}

export const byDateTime = (a: Pick<Appointment, "date" | "time">, b: Pick<Appointment, "date" | "time">) =>
  `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
