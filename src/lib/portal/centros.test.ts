// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { getCentro, resetDb } from "@/mocks/db";
import { getPortalCentro, sacarTurnoHref, slugsPublicados, slugValido } from "./centros";

afterEach(() => {
  resetDb();
});

describe("portal de un centro", () => {
  it("publica el portal de Consultorios Médicos La Recta en /nodo-recta", () => {
    expect(slugsPublicados()).toContain("nodo-recta");
    const centro = getPortalCentro("nodo-recta");
    expect(centro?.nombre).toBe("Consultorios Médicos La Recta");
  });

  it("respeta la cartilla que pasó el centro: 43 profesionales en 16 especialidades", () => {
    const centro = getPortalCentro("nodo-recta")!;
    expect(centro.totales.profesionales).toBe(43);
    expect(centro.totales.especialidades).toBe(16);
    expect(centro.totales.servicios).toBe(2);
    expect(centro.areas.every((area) => area.cantidad > 0)).toBe(true);
  });

  it("no incluye a la Dra. Bourdichon, que no atiende en la Recta", () => {
    const centro = getPortalCentro("nodo-recta")!;
    expect(centro.cartilla.some((item) => item.id === "bourdichon")).toBe(false);
  });

  it("cada profesional tiene consultorio y acepta particular", () => {
    const centro = getPortalCentro("nodo-recta")!;
    for (const item of centro.cartilla) {
      expect(item.consultorio).not.toBe("");
      expect(item.coberturaIds).toContain("particular");
    }
  });

  it("solo expone la oferta del centro, nunca pacientes ni turnos", () => {
    const centro = getPortalCentro("nodo-recta")!;
    const json = JSON.stringify(centro).toLowerCase();
    for (const clave of ["paciente", "dni", "turnos\":", "appointments"]) {
      expect(json).not.toContain(`"${clave}`);
    }
  });

  it("devuelve null para slugs desconocidos o reservados", () => {
    expect(getPortalCentro("no-existe")).toBeNull();
    expect(getPortalCentro("dashboard")).toBeNull();
    expect(slugValido("login")).toBe(false);
    expect(slugValido("Con Recta")).toBe(false);
    expect(slugValido("centro-norte")).toBe(true);
  });

  it("sigue lo que define el superadmin: URL, suspensión y publicación", () => {
    const recta = getCentro("recta")!;
    recta.slug = "la-recta";
    expect(getPortalCentro("nodo-recta")).toBeNull();
    expect(getPortalCentro("la-recta")?.nombre).toBe("Consultorios Médicos La Recta");

    recta.estado = "suspendido";
    expect(getPortalCentro("la-recta")?.suspendido).toBe(true);

    recta.publicado = false;
    expect(getPortalCentro("la-recta")).toBeNull();
    expect(slugsPublicados()).not.toContain("la-recta");
  });

  it("un centro sin su sitio cargado no tiene portal aunque esté publicado", () => {
    getCentro("demo")!.publicado = true;
    expect(getPortalCentro("centro-demo")).toBeNull();
  });

  it("arma el link al turnero con el profesional elegido", () => {
    expect(sacarTurnoHref("nodo-recta")).toBe("/nodo-recta/sacar-turno");
    expect(sacarTurnoHref("nodo-recta", "lazo")).toBe("/nodo-recta/sacar-turno?profesional=lazo");
  });
});
