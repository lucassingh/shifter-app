import type { Insurance, Professional, Specialty } from "@/lib/api/types";
import type { CentroSeed } from "./centros";

/**
 * Catálogo del turnero de un centro (especialidades, coberturas y
 * profesionales con su agenda), armado desde la semilla del centro. Es la
 * misma fuente que el portal público: lo que se ve en la landing y lo que usa
 * el panel no se pueden desincronizar.
 */

export type CentroCatalog = {
  specialties: Omit<Specialty, "professionalCount">[];
  insurances: Omit<Insurance, "professionalCount">[];
  professionals: Professional[];
  /** Ids con agendas casi llenas en la demo. */
  highDemand: Set<string>;
  /** Especialidades que atienden solo a chicos (para elegir pacientes de la demo). */
  pediatric: Set<string>;
};

export function catalogFor(centro: CentroSeed): CentroCatalog {
  const { agenda } = centro;
  const consultorio = new Map(centro.consultorios.map((item) => [item.id, item.nombre]));

  const insurances = centro.coberturas.map((item) => ({
    id: item.id,
    name: item.nombre,
    kind: item.tipo,
    legacyNames: agenda.nombresAnteriores?.[item.id] ?? [item.nombre.toUpperCase()],
  }));

  const personas: Professional[] = centro.profesionales.map((seed, index) => {
    const turnero = agenda.porProfesional[seed.id];
    return {
      id: seed.id,
      title: seed.titulo,
      firstName: seed.nombre,
      lastName: seed.apellido,
      displayName: `${seed.titulo} ${seed.nombre} ${seed.apellido}`,
      specialtyIds: turnero?.especialidadIds ?? [],
      license: `MP ${18_400 + ((index * 733) % 21_000)}`,
      bookingMode: seed.modalidad === "orden-de-llegada" ? "walk-in" : "online",
      slotMinutes: turnero?.duracion ?? 20,
      schedule: turnero?.horarios ?? [],
      insuranceIds: seed.coberturaIds,
      rules: turnero?.reglas ?? [],
      privateFee: seed.honorarioParticular ?? 0,
      room: consultorio.get(seed.consultorioId) ?? "",
      note: turnero?.nota ?? seed.avisos[0],
      legacyNote: turnero?.notaAnterior,
      legacyWhatsapp: turnero?.whatsappAnterior,
      colorIndex: index % 8,
    };
  });

  // Servicios (mapeo de lunares, laboratorio): se reservan o se atienden como un profesional más.
  const servicios: Professional[] = centro.servicios.map((seed, index) => {
    const turnero = agenda.porProfesional[seed.id];
    return {
      id: seed.id,
      title: "",
      firstName: "",
      lastName: seed.nombre,
      displayName: seed.nombre,
      specialtyIds: turnero?.especialidadIds ?? [],
      license: "—",
      bookingMode: seed.modalidad === "orden-de-llegada" ? "walk-in" : "online",
      slotMinutes: turnero?.duracion ?? 30,
      schedule: turnero?.horarios ?? [],
      insuranceIds: seed.coberturaIds,
      rules: turnero?.reglas ?? [],
      privateFee: seed.honorarioParticular ?? 0,
      room: consultorio.get(seed.consultorioId) ?? "",
      note: turnero?.nota ?? seed.descripcion,
      legacyNote: turnero?.notaAnterior,
      legacyWhatsapp: turnero?.whatsappAnterior,
      colorIndex: (personas.length + index) % 8,
    };
  });

  const specialties = agenda.especialidades.map((item) => ({ id: item.id, name: item.nombre, area: item.area }));

  return {
    specialties,
    insurances,
    professionals: [...personas, ...servicios].sort((a, b) => a.lastName.localeCompare(b.lastName, "es")),
    highDemand: new Set(agenda.demandaAlta ?? []),
    pediatric: new Set(
      specialties.filter((item) => item.area === "pediatria").map((item) => item.id).concat("odontopediatria"),
    ),
  };
}
