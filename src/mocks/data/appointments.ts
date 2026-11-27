import type {
  Appointment,
  AppointmentKind,
  AppointmentStatus,
  Channel,
  Patient,
  Professional,
  ReminderState,
} from "@/lib/api/types";
import { addDays, daysBetween, fromMinutes, toMinutes, weekdayOf } from "@/lib/dates";
import { PEDIATRIC_SPECIALTIES } from "./catalog";
import { localIso, type Random } from "./people";

/** Días hacia atrás y hacia adelante que cubre la demo. */
export const HISTORY_DAYS = 56;
export const FUTURE_DAYS = 28;

/**
 * Ausentismo por semana (0 = la actual). La línea base, 19 %, es la del
 * sistema anterior; baja a medida que entran los recordatorios automáticos.
 */
export const NO_SHOW_BY_WEEKS_AGO = [0.06, 0.065, 0.075, 0.09, 0.11, 0.14, 0.17, 0.19];
export const NO_SHOW_BASELINE = 0.19;

const HIGH_DEMAND = new Set(["bilbao", "mapeo-lunares", "bourdichon", "grinblat", "luna", "serra"]);
const PROCEDURE_HEAVY = new Set(["bourdichon", "mapeo-lunares"]);

const CHANNEL_MIX: (readonly [Channel, number])[] = [
  ["whatsapp", 46], ["web", 36], ["reception", 13], ["instagram", 5],
];

/** A qué hora reservan los pacientes (0 a 23 h): mucho fuera del horario de atención. */
const BOOKING_HOURS: (readonly [number, number])[] = [
  [0, 2], [1, 1], [2, 0.5], [6, 0.6], [7, 1.5], [8, 3], [9, 6], [10, 8], [11, 8], [12, 7],
  [13, 6], [14, 5], [15, 5], [16, 5], [17, 5], [18, 6], [19, 7], [20, 9], [21, 11], [22, 12], [23, 8],
];

const LEAD_DAYS: (readonly [number, number])[] = [
  [0, 10], [1, 14], [2, 12], [3, 9], [4, 8], [5, 7], [6, 6], [7, 6], [9, 6], [11, 5], [14, 6], [18, 4], [24, 3],
];

export type GeneratedSchedule = {
  appointments: Appointment[];
  /** Turnos por profesional y fecha, para armar la agenda rápido. */
  nextId: number;
};

type GenerateInput = {
  professionals: Professional[];
  patients: Patient[];
  today: string;
  nowTime: string;
  nowMs: number;
  random: Random;
};

function slotsOf(professional: Professional, date: string) {
  const weekday = weekdayOf(date);
  return professional.schedule
    .filter((item) => item.weekday === weekday)
    .flatMap((item) => {
      const times: string[] = [];
      for (let t = toMinutes(item.from); t + professional.slotMinutes <= toMinutes(item.to); t += professional.slotMinutes) {
        times.push(fromMinutes(t));
      }
      return times;
    });
}

export { slotsOf as scheduleSlots };

function amountFor(professional: Professional, insuranceId: string, kind: AppointmentKind, random: Random) {
  if (kind === "procedure") return Math.round((professional.privateFee * (2.4 + random.next() * 2)) / 1000) * 1000;
  if (insuranceId === "particular") return professional.privateFee;
  return Math.round((professional.privateFee * 0.42) / 100) * 100;
}

/** Genera turnos realistas: ocupación, canales, horarios de reserva y estados. */
export function generateAppointments(input: GenerateInput): GeneratedSchedule {
  const { professionals, patients, today, nowTime, nowMs, random } = input;
  const kids = patients.filter((item) => item.age < 15);
  const adults = patients.filter((item) => item.age >= 18);
  const everyone = patients.filter((item) => item.age >= 15);
  const appointments: Appointment[] = [];
  let seq = 1;

  for (const professional of professionals) {
    if (professional.bookingMode === "walk-in") continue;

    const pediatric = professional.specialtyIds.some((id) => PEDIATRIC_SPECIALTIES.has(id));
    const adultOnly = professional.rules.some((rule) => rule.kind === "min-age");
    const pool = pediatric ? kids : adultOnly ? adults : everyone;
    const panelSize = Math.min(pool.length, random.int(50, 110));
    const panel = Array.from({ length: panelSize }, () => random.pick(pool));
    const seen = new Set<string>();
    const baseOccupancy = HIGH_DEMAND.has(professional.id) ? 0.94 : 0.58 + random.next() * 0.3;
    const walkInDays = new Set(
      professional.rules.flatMap((rule) => (rule.kind === "walk-in-weekday" ? [rule.weekday] : [])),
    );

    for (let offset = -HISTORY_DAYS; offset <= FUTURE_DAYS; offset++) {
      const date = addDays(today, offset);
      if (walkInDays.has(weekdayOf(date))) continue;
      const slots = slotsOf(professional, date);
      if (slots.length === 0) continue;

      const ahead = daysBetween(today, date);
      const decay = ahead <= 0 ? 1 : Math.max(HIGH_DEMAND.has(professional.id) ? 0.35 : 0.12, 1 - ahead / (HIGH_DEMAND.has(professional.id) ? 34 : 24));
      const occupancy = baseOccupancy * decay;
      const weeksAgo = Math.min(7, Math.floor(-Math.min(ahead, 0) / 7));
      const noShowRate = NO_SHOW_BY_WEEKS_AGO[weeksAgo];

      for (const time of slots) {
        if (!random.chance(occupancy)) continue;

        const patient = random.chance(0.78) ? random.pick(panel) : random.pick(pool);
        const firstTime = !seen.has(patient.id);
        seen.add(patient.id);
        const insuranceId = professional.insuranceIds.includes(patient.insuranceId)
          ? patient.insuranceId
          : "particular";
        const kind: AppointmentKind =
          PROCEDURE_HEAVY.has(professional.id) && random.chance(0.45)
            ? "procedure"
            : firstTime
              ? "first-visit"
              : "follow-up";
        const channel = random.weighted(CHANNEL_MIX);

        // Cuándo se reservó: nunca después de "ahora".
        let lead = random.weighted(LEAD_DAYS);
        let createdDate = addDays(date, -lead);
        if (createdDate > today) createdDate = addDays(today, -random.int(0, 2));
        let hour = channel === "reception" ? random.int(9, 12) : random.weighted(BOOKING_HOURS);
        if (createdDate === today && hour * 60 > toMinutes(nowTime)) {
          hour = Math.max(0, Math.floor(toMinutes(nowTime) / 60) - random.int(0, 2));
        }
        lead = daysBetween(createdDate, date);
        const createdAt = localIso(createdDate, `${String(hour).padStart(2, "0")}:${String(random.int(0, 59)).padStart(2, "0")}`);
        const createdWeekday = weekdayOf(createdDate);
        const bookedAfterHours =
          channel !== "reception" && (hour < 9 || hour >= 13 || createdWeekday === 0 || createdWeekday === 6);

        let status: AppointmentStatus;
        let reminder: ReminderState = "not-sent";
        if (ahead < 0 || (ahead === 0 && toMinutes(time) + professional.slotMinutes <= toMinutes(nowTime))) {
          const roll = random.next();
          status = roll < 0.05 ? "cancelled" : roll < 0.05 + noShowRate ? "no-show" : "completed";
          reminder = weeksAgo >= 6 ? "not-sent" : status === "no-show" ? "no-answer" : "confirmed";
        } else if (ahead === 0 && toMinutes(time) <= toMinutes(nowTime)) {
          status = "checked-in";
          reminder = "confirmed";
        } else if (ahead <= 2) {
          const roll = random.next();
          status = roll < 0.03 ? "cancelled" : roll < 0.7 ? "confirmed" : "pending";
          reminder = status === "confirmed" ? "confirmed" : random.chance(0.25) ? "no-answer" : "sent";
        } else {
          status = random.chance(0.03) ? "cancelled" : channel === "web" && random.chance(0.4) ? "confirmed" : "pending";
        }

        appointments.push({
          id: `t-${String(seq++).padStart(5, "0")}`,
          professionalId: professional.id,
          patientId: patient.id,
          date,
          time,
          durationMinutes: professional.slotMinutes,
          status,
          channel,
          kind,
          insuranceId,
          amount: amountFor(professional, insuranceId, kind, random),
          createdAt,
          bookedAfterHours,
          reminder,
          fromWaitlist: ahead >= 0 && HIGH_DEMAND.has(professional.id) && random.chance(0.06) ? true : undefined,
        });
      }
    }
  }

  // Si el dato de "ahora" quedó antes de algún createdAt por redondeo, se corrige.
  const nowIso = new Date(nowMs).toISOString();
  for (const item of appointments) {
    if (item.createdAt > nowIso) item.createdAt = nowIso;
  }

  return { appointments, nextId: seq };
}
