import { describe, expect, it } from "vitest";
import { usuarioDePrueba } from "@/test/usuarios";
import { alcanzaTodo, aviso, defineAbilityFor, paciente, PERMISOS, profesional, turno } from ".";

const como = (role: Parameters<typeof usuarioDePrueba>[0]) => defineAbilityFor(usuarioDePrueba(role));
const DE_BILBAO = turno({ professionalId: "bilbao", patientId: "p-1" });
const DE_OTRO = turno({ professionalId: "ayup", patientId: "p-francisco" });

describe("permisos: una sola tabla", () => {
  it("solo el paciente saca turnos, y solo para sí", () => {
    expect(como("admin").can("create", "Appointment")).toBe(false);
    expect(como("professional").can("create", "Appointment")).toBe(false);
    expect(como("superadmin").can("create", "Appointment")).toBe(false);
    expect(como("patient").can("create", turno({ professionalId: "ayup", patientId: "p-francisco" }))).toBe(true);
    expect(como("patient").can("create", turno({ professionalId: "ayup", patientId: "p-otro" }))).toBe(false);
  });

  it("el superadmin no tiene ningún permiso sobre datos de un centro", () => {
    const ability = como("superadmin");
    for (const sujeto of ["Appointment", "Patient", "Professional", "Agenda", "Report", "Notification", "MiCentro"] as const) {
      expect(ability.can("read", sujeto)).toBe(false);
      expect(ability.can("list", sujeto)).toBe(false);
    }
    expect(ability.can("create", "Centro")).toBe(true);
    expect(ability.can("reset", "Demo")).toBe(true);
  });

  it("la demo la reinicia solo el superadmin", () => {
    for (const role of ["admin", "professional", "patient"] as const) expect(como(role).can("reset", "Demo")).toBe(false);
  });

  it("el profesional actúa solo sobre sus turnos, sus pacientes y sus avisos", () => {
    const ability = como("professional");
    expect(ability.can("call", DE_BILBAO)).toBe(true);
    expect(ability.can("attend", DE_BILBAO)).toBe(true);
    expect(ability.can("read", DE_OTRO)).toBe(false);
    expect(ability.can("cancel", DE_BILBAO)).toBe(false);
    expect(ability.can("check-in", DE_BILBAO)).toBe(false);
    expect(ability.can("read", paciente("p-1", ["bilbao"]))).toBe(true);
    expect(ability.can("read", paciente("p-2", ["ayup"]))).toBe(false);
    expect(ability.can("read", profesional("bilbao"))).toBe(true);
    expect(ability.can("read", profesional("ayup"))).toBe(false);
    expect(ability.can("list", "Professional")).toBe(false);
    expect(ability.can("read", aviso({ professionalId: "bilbao" }))).toBe(true);
    expect(ability.can("read", aviso({}))).toBe(false);
    expect(alcanzaTodo(ability, "read", "Appointment")).toBe(false);
  });

  it("la secretaría ve todo su centro pero no atiende ni hace pasar", () => {
    const ability = como("admin");
    expect(alcanzaTodo(ability, "read", "Appointment")).toBe(true);
    expect(ability.can("check-in", DE_OTRO)).toBe(true);
    expect(ability.can("call", DE_OTRO)).toBe(false);
    expect(ability.can("attend", DE_OTRO)).toBe(false);
    expect(ability.can("update", "Apariencia")).toBe(true);
    expect(ability.can("update", "Centro")).toBe(false);
  });

  it("el paciente solo ve y mueve sus turnos", () => {
    const ability = como("patient");
    expect(ability.can("cancel", DE_OTRO)).toBe(true);
    expect(ability.can("cancel", DE_BILBAO)).toBe(false);
    expect(ability.can("check-in", DE_OTRO)).toBe(false);
    expect(ability.can("list", "Patient")).toBe(false);
  });

  it("sin la identidad completa no hay permisos", () => {
    expect(defineAbilityFor(usuarioDePrueba("professional", { professionalId: undefined })).rules).toEqual([]);
    expect(defineAbilityFor(usuarioDePrueba("admin", { centroId: null })).rules).toEqual([]);
    expect(defineAbilityFor(usuarioDePrueba("superadmin", { centroId: "recta" })).rules).toEqual([]);
    expect(defineAbilityFor(null).rules).toEqual([]);
  });

  it("cada permiso tiene su frase para el perfil", () => {
    for (const permisos of Object.values(PERMISOS)) {
      for (const permiso of permisos) {
        expect(permiso.texto.length).toBeGreaterThan(10);
        expect(permiso.reglas.length).toBeGreaterThan(0);
      }
    }
  });
});
