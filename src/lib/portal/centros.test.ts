// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getPortalCentro, sacarTurnoHref, slugsPublicados, slugValido } from "./centros";

describe("portal de un centro", () => {
  it("publica el portal de Consultorios de la Recta en /con-recta", () => {
    expect(slugsPublicados()).toContain("con-recta");
    const centro = getPortalCentro("con-recta");
    expect(centro?.nombre).toBe("Consultorios de la Recta");
  });

  it("respeta la cartilla que pasó el centro: 43 profesionales en 16 especialidades", () => {
    const centro = getPortalCentro("con-recta")!;
    expect(centro.totales.profesionales).toBe(43);
    expect(centro.totales.especialidades).toBe(16);
    expect(centro.totales.servicios).toBe(2);
    expect(centro.areas.every((area) => area.cantidad > 0)).toBe(true);
  });

  it("no incluye a la Dra. Bourdichon, que no atiende en la Recta", () => {
    const centro = getPortalCentro("con-recta")!;
    expect(centro.cartilla.some((item) => item.id === "bourdichon")).toBe(false);
  });

  it("cada profesional tiene consultorio y acepta particular", () => {
    const centro = getPortalCentro("con-recta")!;
    for (const item of centro.cartilla) {
      expect(item.consultorio).not.toBe("");
      expect(item.coberturaIds).toContain("particular");
    }
  });

  it("solo expone la oferta del centro, nunca pacientes ni turnos", () => {
    const centro = getPortalCentro("con-recta")!;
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

  it("arma el link al turnero con el profesional elegido", () => {
    expect(sacarTurnoHref("con-recta")).toBe("/con-recta/sacar-turno");
    expect(sacarTurnoHref("con-recta", "lazo")).toBe("/con-recta/sacar-turno?profesional=lazo");
  });
});
