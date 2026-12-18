// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import type {
  AgendaDay,
  AppointmentView,
  AvailabilityDay,
  CreateAppointmentResult,
  OverviewStats,
  Paginated,
  ProfessionalSummary,
  ReportData,
  RuleCheck,
} from "@/lib/api/types";
import { addDays } from "@/lib/dates";
import { conRecta } from "@/mocks/data/centros/con-recta";
import { patientSubject } from "@/lib/session/users";
import { callAs, COMO, postAs } from "@/test/mock-api";
import { getDb, resetDb } from "./db";

/** Miércoles 25/11/2026, 11:30 en Córdoba. */
const NOW = new Date("2026-11-25T14:30:00Z").getTime();
const SECRETARIA = COMO.rectaSecretaria;
const call = <T>(path: string) => callAs<T>(SECRETARIA, path);
const post = <T>(path: string, body: unknown) => postAs<T>(SECRETARIA, path, body);

beforeEach(() => {
  resetDb(NOW);
});

describe("catálogo de Consultorios de la Recta", () => {
  it("tiene la cartilla que pasó el centro, sin la Dra. Bourdichon", async () => {
    const { body } = await call<ProfessionalSummary[]>("/professionals");
    const ids = body.map((item) => item.id);
    expect(ids).toHaveLength(conRecta.profesionales.length + conRecta.servicios.length);
    expect(ids).toContain("bilbao");
    expect(ids).toContain("mapeo-lunares");
    expect(ids).not.toContain("bourdichon");
  });

  it("todas las coberturas son únicas y todos atienden particular", async () => {
    const insurances = await call<{ id: string; name: string }[]>("/insurances");
    expect(new Set(insurances.body.map((item) => item.name)).size).toBe(insurances.body.length);
    const pros = await call<ProfessionalSummary[]>("/professionals");
    expect(pros.body.every((item) => item.insuranceIds.includes("particular"))).toBe(true);
  });

  it("busca profesionales por especialidad sin acentos", async () => {
    const { body } = await call<ProfessionalSummary[]>("/professionals?q=dermatologia");
    expect(body.map((item) => item.id)).toContain("bilbao");
  });
});

describe("turnos generados", () => {
  it("tiene un volumen realista para un centro de 43 profesionales", () => {
    const { appointments } = getDb("recta");
    expect(appointments.length).toBeGreaterThan(2000);
  });

  it("el inicio de la secretaría trae los indicadores del día", async () => {
    const { body } = await call<OverviewStats>("/overview");
    expect(body.today.total).toBeGreaterThan(0);
    expect(body.noShowRate30d).toBeLessThan(body.noShowRateBefore);
  });

  it("Francisco tiene su turno con el Dr. Bilbao", async () => {
    const { body } = await call<Paginated<AppointmentView>>("/appointments?q=ledesma");
    expect(body.data.some((item) => item.professionalId === "bilbao" && item.time === "10:15")).toBe(true);
  });

  it("los reportes devuelven todas las series", async () => {
    const { body } = await call<ReportData>("/reports?days=30");
    expect(body.daily).toHaveLength(30);
    expect(body.topProfessionals.length).toBeGreaterThan(0);
  });
});

describe("agenda y disponibilidad", () => {
  it("la agenda de hoy trae a quienes atienden los miércoles", async () => {
    const { body } = await call<AgendaDay>("/agenda");
    expect(body.date).toBe("2026-11-25");
    expect(body.professionals.some((item) => item.id === "mapeo-lunares")).toBe(true);
    expect(body.professionals.some((item) => item.id === "bilbao")).toBe(false);
  });

  it("el Dr. Bilbao solo ofrece turnos lunes, martes y jueves", async () => {
    const { body } = await call<AvailabilityDay[]>("/availability?professionalId=bilbao&days=21");
    expect(body.length).toBeGreaterThan(0);
    expect(body.every((day) => [1, 2, 4].includes(new Date(`${day.date}T00:00:00Z`).getUTCDay()))).toBe(true);
  });
});

describe("reservas con reglas", () => {
  const firstFree = async (professionalId: string) => {
    const { body } = await call<AvailabilityDay[]>(`/availability?professionalId=${professionalId}&days=30`);
    const [day] = body;
    return { date: day.date, time: day.slots[0] };
  };

  it("la secretaría y el profesional no dan turnos: los reserva el paciente", async () => {
    const slot = await firstFree("bilbao");
    const [adulto] = getDb("recta").patients.filter((item) => item.age >= 18);
    const input = { professionalId: "bilbao", ...slot, insuranceId: "particular", channel: "reception", patientId: adulto.id };
    const antes = getDb("recta").appointments.length;

    expect((await post("/appointments", input)).status).toBe(403);
    expect((await postAs(COMO.bilbao, "/appointments", input)).status).toBe(403);
    expect((await post("/booking/check", { professionalId: "bilbao", date: slot.date, insuranceId: "particular" })).status).toBe(403);
    expect(getDb("recta").appointments.length).toBe(antes);
  });

  it("bloquea al Dr. Bilbao para menores de 18", async () => {
    const slot = await firstFree("bilbao");
    const menor = getDb("recta").patients.find((item) => item.age < 18)!;
    const { status, body } = await postAs<{ checks: RuleCheck[] }>(patientSubject("recta", menor.id), "/appointments", {
      professionalId: "bilbao",
      ...slot,
      insuranceId: "particular",
      channel: "web",
    });

    expect(status).toBe(422);
    expect(body.checks.some((check) => check.kind === "min-age")).toBe(true);
  });

  it("no deja reservar dos veces el mismo horario", async () => {
    const slot = await firstFree("mapeo-lunares");
    const input = { professionalId: "mapeo-lunares", ...slot, insuranceId: "particular", channel: "web" };

    expect((await postAs(COMO.francisco, "/appointments", input)).status).toBe(201);
    expect((await postAs(COMO.francisco, "/appointments", input)).status).toBe(409);
  });

  it("valida las reglas antes de reservar, con los datos del paciente que reserva", async () => {
    const menor = getDb("recta").patients.find((item) => item.age < 18)!;
    const { body } = await postAs<RuleCheck[]>(patientSubject("recta", menor.id), "/booking/check", {
      professionalId: "bilbao",
      date: addDays("2026-11-25", 1),
      insuranceId: "particular",
    });
    expect(body.some((check) => check.kind === "min-age" && check.severity === "block")).toBe(true);
  });

  it("el paciente reserva solo para sí mismo y por la web", async () => {
    const slot = await firstFree("ayup");
    const otro = getDb("recta").patients.find((item) => item.id !== "p-francisco")!;
    const { status, body } = await postAs<CreateAppointmentResult>(COMO.francisco, "/appointments", {
      professionalId: "ayup",
      ...slot,
      insuranceId: "particular",
      channel: "reception",
      patientId: otro.id,
    });
    expect(status).toBe(201);
    expect(body.appointment.patientId).toBe("p-francisco");
    expect(body.appointment.channel).toBe("web");
  });
});
