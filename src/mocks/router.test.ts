// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import type {
  AppointmentView,
  CentroPlataforma,
  Notification,
  Paginated,
  PatientSummary,
  ProfessionalSummary,
} from "@/lib/api/types";
import { callAs, COMO, postAs } from "@/test/mock-api";
import { getDb, resetDb } from "./db";

/**
 * Aislamiento entre centros: lo crucial del producto. Cada pedido se resuelve
 * con la sesión de la cookie; ningún rol lee ni escribe datos de otro centro.
 */

beforeEach(() => {
  resetDb();
});

describe("sesión", () => {
  it("sin sesión responde 401", async () => {
    expect((await callAs(null, "/professionals")).status).toBe(401);
    expect((await callAs(null, "/plataforma/centros")).status).toBe(401);
  });

  it("una cookie adulterada no vale", async () => {
    const { status } = await callAs(null, "/professionals", { headers: { Cookie: "ns_session=eyJzdWIiOiJ1LWx1Y2FzIn0.firma" } });
    expect(status).toBe(401);
  });
});

describe("aislamiento entre centros", () => {
  it("cada secretaría ve solo los profesionales de su centro", async () => {
    const recta = await callAs<ProfessionalSummary[]>(COMO.rectaSecretaria, "/professionals");
    const demo = await callAs<ProfessionalSummary[]>(COMO.demoSecretaria, "/professionals");
    const rectaIds = new Set(recta.body.map((item) => item.id));

    expect(rectaIds.has("bilbao")).toBe(true);
    expect(rectaIds.has("herrera")).toBe(false);
    expect(demo.body.map((item) => item.id)).toContain("herrera");
    expect(demo.body.some((item) => rectaIds.has(item.id))).toBe(false);
  });

  it("los pacientes y turnos de un centro no aparecen en otro", async () => {
    const recta = await callAs<Paginated<PatientSummary>>(COMO.rectaSecretaria, "/patients?q=ledesma");
    const demo = await callAs<Paginated<PatientSummary>>(COMO.demoSecretaria, "/patients?q=ledesma");
    expect(recta.body.data.some((item) => item.dni === "40123456")).toBe(true);
    expect(demo.body.data.some((item) => item.dni === "40123456")).toBe(false);

    const turnos = await callAs<Paginated<AppointmentView>>(COMO.demoSecretaria, "/appointments?q=francisco&pageSize=100");
    expect(turnos.body.data.some((item) => item.patientDni === "40123456")).toBe(false);
  });

  it("no se puede leer ni modificar un turno de otro centro por su id", async () => {
    // Los ids son por centro: se elige uno que solo existe en la Recta.
    const propios = new Set(getDb("demo").appointments.map((item) => item.id));
    const ajeno = getDb("recta").appointments.find((item) => !propios.has(item.id) && (item.status === "confirmed" || item.status === "pending"))!;
    expect(ajeno).toBeDefined();
    const leer = await callAs(COMO.demoSecretaria, `/appointments/${ajeno.id}`);
    expect([403, 404]).toContain(leer.status);

    const cancelar = await postAs(COMO.demoSecretaria, `/appointments/${ajeno.id}`, { status: "cancelled" }, "PATCH");
    expect([403, 404]).toContain(cancelar.status);
    expect(getDb("recta").appointments.find((item) => item.id === ajeno.id)?.status).toBe(ajeno.status);
  });

  it("no se puede reservar con un profesional de otro centro", async () => {
    const { status } = await postAs(COMO.camila, "/appointments", {
      professionalId: "bilbao",
      date: getDb("demo").today,
      time: "10:00",
      insuranceId: "particular",
      channel: "web",
    });
    expect(status).toBe(404);
    expect(getDb("recta").appointments.some((item) => item.patientId === "p-camila")).toBe(false);
  });

  it("un centro suspendido no entra", async () => {
    expect((await callAs(COMO.surSecretaria, "/professionals")).status).toBe(401);
  });
});

describe("roles dentro de un centro", () => {
  it("el profesional ve solo sus turnos", async () => {
    const { body } = await callAs<Paginated<AppointmentView>>(COMO.bilbao, "/appointments?pageSize=200");
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((item) => item.professionalId === "bilbao")).toBe(true);
  });

  it("el profesional no ve las notificaciones de otros profesionales", async () => {
    const mias = await callAs<Notification[]>(COMO.bilbao, "/notifications");
    expect(mias.status).toBe(200);
    for (const item of mias.body) expect(item).not.toHaveProperty("professionalId");
  });

  it("el paciente ve solo sus turnos y no puede listar pacientes", async () => {
    const turnos = await callAs<Paginated<AppointmentView>>(COMO.francisco, "/appointments?pageSize=100");
    expect(turnos.body.data.length).toBeGreaterThan(0);
    expect(turnos.body.data.every((item) => item.patientId === "p-francisco")).toBe(true);
    expect((await callAs(COMO.francisco, "/patients")).status).toBe(403);
  });

  it("solo la secretaría ve los reportes y cambia la apariencia", async () => {
    expect((await callAs(COMO.bilbao, "/reports?days=30")).status).toBe(403);
    expect((await postAs(COMO.bilbao, "/centro/apariencia", { color: "#123456" }, "PATCH")).status).toBe(403);
    expect((await callAs(COMO.rectaSecretaria, "/reports?days=30")).status).toBe(200);
  });

  it("el profesional no llega a la ficha de un paciente que no atiende", async () => {
    const db = getDb("recta");
    const suyos = new Set(db.appointments.filter((item) => item.professionalId === "bilbao").map((item) => item.patientId));
    const ajeno = db.patients.find((item) => !suyos.has(item.id))!;
    expect((await callAs(COMO.bilbao, `/patients/${ajeno.id}`)).status).toBe(404);
    expect((await callAs(COMO.rectaSecretaria, `/patients/${ajeno.id}`)).status).toBe(200);
  });
});

describe("acciones sobre un turno, según quién las pide", () => {
  /** Un turno de hoy con Bilbao, en el estado pedido, de un paciente que no es Francisco (salvo que se pida). */
  function turnoDeHoy(status: AppointmentView["status"], patientId?: string) {
    const db = getDb("recta");
    const base = db.appointments.find((row) => row.professionalId === "bilbao")!;
    const otro = db.patients.find((row) => row.id !== "p-francisco")!;
    const item = { ...base, id: `t-test-${db.appointments.length}`, date: db.today, status, calledAt: undefined, patientId: patientId ?? otro.id };
    db.appointments.push(item);
    return item;
  }

  it("la secretaría marca la llegada, pero no atiende ni hace pasar", async () => {
    const item = turnoDeHoy("confirmed");
    expect((await postAs(COMO.rectaSecretaria, `/appointments/${item.id}`, { status: "checked-in" }, "PATCH")).status).toBe(200);
    expect((await postAs(COMO.rectaSecretaria, `/appointments/${item.id}`, { call: true }, "PATCH")).status).toBe(403);
    expect((await postAs(COMO.rectaSecretaria, `/appointments/${item.id}`, { status: "completed" }, "PATCH")).status).toBe(403);
  });

  it("el profesional hace pasar y atiende sus turnos, pero no los cancela ni marca llegadas", async () => {
    const item = turnoDeHoy("confirmed");
    expect((await postAs(COMO.bilbao, `/appointments/${item.id}`, { status: "checked-in" }, "PATCH")).status).toBe(403);
    expect((await postAs(COMO.bilbao, `/appointments/${item.id}`, { status: "cancelled" }, "PATCH")).status).toBe(403);
    item.status = "checked-in";
    expect((await postAs(COMO.bilbao, `/appointments/${item.id}`, { call: true }, "PATCH")).status).toBe(200);
    expect((await postAs(COMO.bilbao, `/appointments/${item.id}`, { status: "completed" }, "PATCH")).status).toBe(200);
  });

  it("una acción fuera de su momento se rechaza aunque haya permiso", async () => {
    const item = turnoDeHoy("completed");
    expect((await postAs(COMO.rectaSecretaria, `/appointments/${item.id}`, { status: "cancelled" }, "PATCH")).status).toBe(409);
    expect((await postAs(COMO.rectaSecretaria, `/appointments/${item.id}`, { status: "pending" }, "PATCH")).status).toBe(422);
  });

  it("el paciente no marca su propia llegada ni la de otro", async () => {
    const propio = turnoDeHoy("confirmed", "p-francisco");
    expect((await postAs(COMO.francisco, `/appointments/${propio.id}`, { status: "checked-in" }, "PATCH")).status).toBe(403);
    const ajeno = turnoDeHoy("confirmed");
    expect((await postAs(COMO.francisco, `/appointments/${ajeno.id}`, { status: "cancelled" }, "PATCH")).status).toBe(404);
  });
});

describe("superadmin", () => {
  it("administra los centros pero no entra a sus datos (Ley 25.326)", async () => {
    expect((await callAs(COMO.lucas, "/professionals")).status).toBe(403);
    expect((await callAs(COMO.lucas, "/patients")).status).toBe(403);
    expect((await callAs(COMO.lucas, "/appointments")).status).toBe(403);

    const centros = await callAs<CentroPlataforma[]>(COMO.lucas, "/plataforma/centros");
    expect(centros.status).toBe(200);
    expect(centros.body.map((item) => item.id).sort()).toEqual(["demo", "demo-sur", "recta"]);
    const json = JSON.stringify(centros.body).toLowerCase();
    expect(json).not.toContain("ledesma");
    expect(json).not.toContain("40123456");
  });

  it("nadie más administra la plataforma", async () => {
    expect((await callAs(COMO.rectaSecretaria, "/plataforma/centros")).status).toBe(403);
    expect((await callAs(COMO.francisco, "/plataforma/resumen")).status).toBe(403);
  });

  it("suspender un centro corta el acceso de su gente al instante", async () => {
    expect((await callAs(COMO.demoSecretaria, "/professionals")).status).toBe(200);
    expect((await postAs(COMO.lucas, "/plataforma/centros/demo", { estado: "suspendido" }, "PATCH")).status).toBe(200);
    expect((await callAs(COMO.demoSecretaria, "/professionals")).status).toBe(401);
    expect((await callAs(COMO.camila, "/appointments")).status).toBe(401);
  });

  it("no deja usar una URL reservada ni la de otro centro", async () => {
    expect((await postAs(COMO.lucas, "/plataforma/centros/demo", { slug: "dashboard" }, "PATCH")).status).toBe(422);
    expect((await postAs(COMO.lucas, "/plataforma/centros/demo", { slug: "nodo-recta" }, "PATCH")).status).toBe(422);
  });

  it("da de alta un centro nuevo, vacío y con la cuenta de su secretaría", async () => {
    const { status, body } = await postAs<CentroPlataforma & { accesoSecretaria: string }>(COMO.lucas, "/plataforma/centros", {
      nombre: "Consultorios del Parque",
      slug: "del-parque",
      ciudad: "Córdoba",
      apariencia: { color: "#7a1f5c" },
    });
    expect(status).toBe(201);
    expect(body).toMatchObject({ slug: "del-parque", publicado: false, estado: "activo", licencias: 0 });
    expect(body.accesoSecretaria).toBe("secretaria@delparque.test");
    expect(getDb(body.id).patients).toHaveLength(0);
  });

  it("rechaza un color de marca sin contraste con texto blanco", async () => {
    const { status } = await postAs(COMO.lucas, "/plataforma/centros", { nombre: "Centro Claro", slug: "centro-claro", ciudad: "Córdoba", apariencia: { color: "#ffe066" } });
    expect(status).toBe(422);
  });
});
