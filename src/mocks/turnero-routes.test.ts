// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import type {
  AgendaDay,
  AppointmentView,
  AvailabilityDay,
  CreateAppointmentResult,
  OverviewStats,
  Paginated,
  PatientSummary,
  ProfessionalSummary,
  ReportData,
  RuleCheck,
} from "@/lib/api/types";
import { addDays } from "@/lib/dates";
import { getDb, resetDb } from "./db";
import { handleMockRequest, MOCK_API_PREFIX } from "./router";

/** Miércoles 25/11/2026, 11:30 en Córdoba. */
const NOW = new Date("2026-11-25T14:30:00Z").getTime();

async function call<T>(path: string, init?: RequestInit) {
  const response = await handleMockRequest(
    new Request(`http://test.local${MOCK_API_PREFIX}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json" },
    }),
  );
  return { status: response.status, body: (await response.json()) as T };
}

const post = <T>(path: string, body: unknown) => call<T>(path, { method: "POST", body: JSON.stringify(body) });

beforeEach(() => {
  resetDb(NOW);
});

describe("catálogo real", () => {
  it("tiene los 43 profesionales, 35 especialidades y 67 coberturas sin duplicados", async () => {
    const pros = await call<ProfessionalSummary[]>("/professionals");
    const specialties = await call<unknown[]>("/specialties");
    const insurances = await call<{ name: string }[]>("/insurances");

    expect(pros.body).toHaveLength(43);
    expect(specialties.body).toHaveLength(35);
    expect(insurances.body).toHaveLength(67);
    expect(new Set(insurances.body.map((item) => item.name)).size).toBe(67);
  });

  it("encuentra una cobertura por su nombre viejo con errores", async () => {
    const { body } = await call<{ id: string }[]>("/insurances?q=abogafos");
    expect(body.map((item) => item.id)).toEqual(["caja-abogados"]);
  });

  it("busca profesionales por especialidad sin acentos", async () => {
    const { body } = await call<ProfessionalSummary[]>("/professionals?q=dermatologia");
    expect(body.map((item) => item.id)).toEqual(
      expect.arrayContaining(["bilbao", "marechal", "soler", "mapeo-lunares"]),
    );
  });
});

describe("turnos generados", () => {
  it("cubre 12 semanas con un volumen realista", () => {
    const { appointments } = getDb();
    expect(appointments.length).toBeGreaterThan(2500);
    expect(appointments.length).toBeLessThan(15000);
  });

  it("el ausentismo actual está muy por debajo de la línea base", async () => {
    const { body } = await call<OverviewStats>("/overview");
    expect(body.noShowRateBefore).toBeCloseTo(0.19);
    expect(body.noShowRate30d).toBeLessThan(0.12);
    expect(body.afterHoursShare30d).toBeGreaterThan(0.3);
    expect(body.today.total).toBeGreaterThan(0);
  });

  it("Francisco tiene su turno reservado por WhatsApp", async () => {
    const { body } = await call<Paginated<AppointmentView>>("/appointments?q=francisco");
    expect(body.data[0]).toMatchObject({ professionalId: "bilbao", channel: "whatsapp", time: "10:15" });
  });

  it("los reportes devuelven todas las series", async () => {
    const { body } = await call<ReportData>("/reports?days=30");
    expect(body.daily).toHaveLength(30);
    expect(body.noShowByWeek).toHaveLength(8);
    expect(body.heatmap).toHaveLength(168);
    expect(body.topProfessionals.length).toBeGreaterThan(0);
  });
});

describe("agenda y disponibilidad", () => {
  it("la agenda de hoy trae a quienes atienden los miércoles", async () => {
    const { body } = await call<AgendaDay>("/agenda");
    expect(body.date).toBe("2026-11-25");
    expect(body.professionals.some((item) => item.id === "azocar")).toBe(true);
  });

  it("la Dra. Serra no ofrece turnos los miércoles (atiende sin turno)", async () => {
    const { body } = await call<AvailabilityDay[]>("/availability?professionalId=serra&days=14");
    expect(body.length).toBeGreaterThan(0);
    expect(body.every((day) => new Date(`${day.date}T00:00:00Z`).getUTCDay() !== 3)).toBe(true);
  });
});

describe("reservas con reglas", () => {
  const firstFree = async (professionalId: string, from?: string) => {
    const query = from ? `&from=${from}` : "";
    const { body } = await call<AvailabilityDay[]>(`/availability?professionalId=${professionalId}&days=30${query}`);
    const [day] = body;
    return { date: day.date, time: day.slots[0] };
  };

  it("da de alta al paciente nuevo y reserva en el momento", async () => {
    const slot = await firstFree("ayup");
    const { status, body } = await post<CreateAppointmentResult>("/appointments", {
      professionalId: "ayup",
      ...slot,
      insuranceId: "particular",
      channel: "web",
      patient: {
        dni: "38.555.111",
        firstName: "Ana",
        lastName: "Prueba",
        birthDate: "1994-05-02",
        sex: "F",
        phone: "351 555-0000",
        insuranceId: "particular",
      },
    });

    expect(status).toBe(201);
    expect(body.patientCreated).toBe(true);
    expect(body.appointment.patientName).toBe("Ana Prueba");

    const lookup = await call<PatientSummary>("/patients/lookup?dni=38555111");
    expect(lookup.status).toBe(200);
  });

  it("bloquea al Dr. Bilbao para menores de 18", async () => {
    const slot = await firstFree("bilbao");
    const { status, body } = await post<{ checks: RuleCheck[] }>("/appointments", {
      professionalId: "bilbao",
      ...slot,
      insuranceId: "particular",
      channel: "web",
      patient: {
        dni: "50111222",
        firstName: "Tomi",
        lastName: "Menor",
        birthDate: "2012-01-01",
        sex: "M",
        phone: "351 555-1111",
        insuranceId: "particular",
      },
    });

    expect(status).toBe(422);
    expect(body.checks.some((check) => check.kind === "min-age")).toBe(true);
  });

  it("no deja reservar dos veces el mismo horario", async () => {
    const slot = await firstFree("lazo");
    const [first] = getDb().patients.filter((item) => item.age >= 18);
    const input = { professionalId: "lazo", ...slot, insuranceId: "particular", channel: "reception", patientId: first.id };

    expect((await post("/appointments", input)).status).toBe(201);
    expect((await post("/appointments", input)).status).toBe(409);
  });

  it("valida las reglas antes de reservar", async () => {
    const { body } = await post<RuleCheck[]>("/booking/check", {
      professionalId: "luna",
      date: addDays("2026-11-25", 1),
      insuranceId: "particular",
      birthDate: "1990-01-01",
    });
    expect(body.some((check) => check.kind === "new-patients-from" && check.severity === "block")).toBe(true);
  });

  it("al cancelar un turno futuro se le ofrece a la lista de espera", async () => {
    const target = getDb().appointments.find(
      (item) => item.professionalId === "bilbao" && item.date > "2026-11-25" && item.status === "pending",
    );
    expect(target).toBeDefined();
    const { body } = await call<{ waitlistOffer: { status: string } | null }>(`/appointments/${target?.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "cancelled" }),
    });
    expect(body.waitlistOffer?.status).toBe("offered");
  });
});
