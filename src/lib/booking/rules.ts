import type {
  Appointment,
  BookingRule,
  Insurance,
  Professional,
  RuleCheck,
} from "@/lib/api/types";
import { ageOn, weekdayOf } from "@/lib/dates";

/**
 * Reglas de atención de cada profesional. En el sistema anterior eran avisos
 * en rojo que el paciente tenía que leer; acá el sistema las aplica al dar el
 * turno (recepción, web y WhatsApp usan esta misma función).
 */

const WEEKDAYS = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];

/** Texto corto de una regla, para chips y fichas. */
export function describeRule(rule: BookingRule, insurances: Insurance[] = [], professionals: Professional[] = []) {
  const insuranceName = (id: string) => insurances.find((item) => item.id === id)?.name ?? id;
  switch (rule.kind) {
    case "min-age":
      return `Atiende desde los ${rule.years} años`;
    case "max-age-for-insurance":
      return `Por ${insuranceName(rule.insuranceId)}, solo menores de ${rule.years} años`;
    case "first-visit-private":
      return "La primera consulta es particular";
    case "new-patients-from":
      return `Pacientes nuevos desde el ${rule.date.split("-").reverse().join("/")}`;
    case "copay":
      return `Con ${insuranceName(rule.insuranceId)}, el paciente abona el ${rule.percent} %`;
    case "not-same-day-as": {
      const other = professionals.find((item) => item.id === rule.professionalId);
      const name = other ? other.displayName : "la consulta dermatológica";
      return rule.onlyWithInsurance
        ? `Por obra social, no el mismo día que ${name}`
        : `No el mismo día que ${name}`;
    }
    case "first-session-adult-only":
      return "La primera sesión es solo con el adulto responsable";
    case "walk-in-weekday":
      return `Los ${WEEKDAYS[rule.weekday]} atiende sin turno`;
  }
}

export type BookingContext = {
  professional: Professional;
  insurances: Insurance[];
  professionals?: Professional[];
  date: string;
  insuranceId: string;
  /** Fecha de nacimiento del paciente (si se conoce). */
  birthDate?: string;
  /** El paciente ya se atendió con este profesional. */
  isReturningPatient: boolean;
  /** Turnos del paciente (para reglas de "mismo día"). */
  patientAppointments?: Pick<Appointment, "date" | "professionalId" | "status" | "insuranceId">[];
};

const ACTIVE = new Set(["pending", "confirmed", "checked-in"]);

/** Evalúa todas las reglas. Si alguna es "block", el turno no se puede dar. */
export function checkBookingRules(context: BookingContext): RuleCheck[] {
  const { professional, date, insuranceId, birthDate } = context;
  const describe = (rule: BookingRule) =>
    describeRule(rule, context.insurances, context.professionals);
  const age = birthDate ? ageOn(birthDate, date) : undefined;
  const checks: RuleCheck[] = [];

  if (!professional.insuranceIds.includes(insuranceId)) {
    const name = context.insurances.find((item) => item.id === insuranceId)?.name ?? "esa cobertura";
    checks.push({
      kind: "copay",
      severity: "block",
      message: `${professional.displayName} no atiende por ${name}. Puede atenderse como particular.`,
    });
  }

  for (const rule of professional.rules) {
    switch (rule.kind) {
      case "min-age":
        if (age !== undefined && age < rule.years) {
          checks.push({ kind: rule.kind, severity: "block", message: `${describe(rule)}: el paciente tiene ${age}.` });
        }
        break;
      case "max-age-for-insurance":
        if (insuranceId === rule.insuranceId && age !== undefined && age >= rule.years) {
          checks.push({ kind: rule.kind, severity: "block", message: describe(rule) });
        }
        break;
      case "first-visit-private":
        if (!context.isReturningPatient && insuranceId !== "particular") {
          checks.push({ kind: rule.kind, severity: "warning", message: `${describe(rule)}. Se registra como particular.` });
        }
        break;
      case "new-patients-from":
        if (!context.isReturningPatient && date < rule.date) {
          checks.push({ kind: rule.kind, severity: "block", message: describe(rule) });
        }
        break;
      case "copay":
        if (insuranceId === rule.insuranceId) {
          checks.push({ kind: rule.kind, severity: "info", message: describe(rule) });
        }
        break;
      case "not-same-day-as": {
        const clash = context.patientAppointments?.some(
          (item) =>
            item.date === date &&
            item.professionalId === rule.professionalId &&
            ACTIVE.has(item.status) &&
            (!rule.onlyWithInsurance || item.insuranceId !== "particular"),
        );
        if (clash && (!rule.onlyWithInsurance || insuranceId !== "particular")) {
          checks.push({ kind: rule.kind, severity: "block", message: `${describe(rule)}. Elegí otro día.` });
        }
        break;
      }
      case "first-session-adult-only":
        if (!context.isReturningPatient) {
          checks.push({ kind: rule.kind, severity: "info", message: `${describe(rule)} y se abona como particular.` });
        }
        break;
      case "walk-in-weekday":
        if (weekdayOf(date) === rule.weekday) {
          checks.push({ kind: rule.kind, severity: "block", message: `${describe(rule)}: ese día no se dan turnos.` });
        }
        break;
    }
  }

  return checks;
}

export function isBlocked(checks: RuleCheck[]) {
  return checks.some((check) => check.severity === "block");
}
