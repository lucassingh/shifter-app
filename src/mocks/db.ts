import type {
  Apariencia,
  Appointment,
  Consultorio,
  Cuota,
  EstadoCentro,
  Insurance,
  Notification,
  Patient,
  Professional,
  Specialty,
} from "@/lib/api/types";
import { addDays, businessNowTime, businessToday } from "@/lib/dates";
import { resetStaffUsers } from "@/lib/session/users";
import { generateAppointments } from "./data/appointments";
import { catalogFor } from "./data/catalog";
import { centrosSeed, type CentroSeed, type MarcaCentro } from "./data/centros";
import { nextWorkingDateAt } from "./data/fechas";
import { PACIENTES_DEMO } from "./data/pacientes-demo";
import { buildPatient, createRandom, generatePatients } from "./data/people";

/**
 * Estado en memoria de la API simulada, separado por centro (tenant).
 *
 * - `plataforma`: el registro de centros que administra el superadmin (cuenta,
 *   URL, fee y apariencia). No tiene pacientes ni turnos.
 * - Una base por centro (`getDb(centroId)`): profesionales, pacientes, turnos y
 *   avisos de ese centro y de ningún otro. Es lo que en Postgres será el RLS por
 *   `centro_id`: nadie llega a la base de un centro sin pasar por su id, y ese id
 *   sale siempre de la sesión (src/mocks/scope.ts), nunca del navegador.
 */

export type CentroRegistro = {
  id: string;
  slug: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  whatsapp: string;
  estado: EstadoCentro;
  publicado: boolean;
  ficticio: boolean;
  alta: string;
  cuota: Cuota;
  apariencia: Apariencia;
  consultorios: Consultorio[];
};

/** Aviso del panel. Con `professionalId`, lo ve también ese profesional. */
export type MockNotification = Notification & { professionalId?: string };

export type MockDb = {
  centroId: string;
  /** Fecha y hora con que se generaron los datos (define "hoy"). */
  createdAt: number;
  today: string;
  specialties: Specialty[];
  insurances: Insurance[];
  professionals: Professional[];
  patients: Patient[];
  appointments: Appointment[];
  notifications: MockNotification[];
  nextAppointmentId: number;
  nextPatientId: number;
};

type Store = {
  now?: number;
  today: string;
  dbs: Map<string, MockDb>;
};

const minutesAgo = (minutes: number, now: number) => new Date(now - minutes * 60_000).toISOString();

/** Pacientes por centro: proporcional a su cartilla. */
const patientsFor = (professionals: number) => Math.max(120, professionals * 11);

function aparienciaDe(marca: MarcaCentro | null): Apariencia {
  if (!marca) return {};
  return {
    color: marca.color,
    colorOscuro: marca.colorOscuro,
    ink: marca.ink,
    accent: marca.accent,
    tint: marca.tint,
    logo: marca.logo,
    logoReverso: marca.logoReverso,
    isotipo: marca.isotipo,
    favicon: marca.favicon,
    tipografia: marca.tipografia,
  };
}

function registroDe(seed: CentroSeed): CentroRegistro {
  return {
    id: seed.id,
    slug: seed.slug,
    nombre: seed.nombre,
    ciudad: seed.ciudad,
    direccion: seed.direccion,
    whatsapp: seed.whatsapp,
    estado: seed.estado,
    publicado: seed.publicado,
    ficticio: seed.ficticio ?? false,
    alta: seed.alta,
    cuota: { ...seed.cuota },
    apariencia: aparienciaDe(seed.marca),
    consultorios: seed.consultorios.map((item) => ({ ...item })),
  };
}

/** Semilla estable por centro: cada uno tiene siempre los mismos pacientes y turnos. */
function seedOf(id: string) {
  let hash = 20261218;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash;
}

function createCentroDb(seed: CentroSeed | undefined, centroId: string, now: number): MockDb {
  const today = businessToday(new Date(now));
  const empty: MockDb = {
    centroId,
    createdAt: now,
    today,
    specialties: [],
    // Todo centro atiende particular: es la cobertura fija del sistema.
    insurances: [{ id: "particular", name: "Particular", kind: "particular", legacyNames: [], professionalCount: 0 }],
    professionals: [],
    patients: [],
    appointments: [],
    notifications: [],
    nextAppointmentId: 1,
    nextPatientId: 1,
  };
  // Un centro recién dado de alta arranca vacío.
  if (!seed) return empty;

  const random = createRandom(seedOf(centroId));
  const nowTime = businessNowTime(new Date(now));
  const catalog = catalogFor(seed);
  const professionals = structuredClone(catalog.professionals);
  const patients = generatePatients(
    patientsFor(professionals.length),
    today,
    random,
    catalog.insurances.map((item) => item.id),
  );

  const { appointments, nextId } = generateAppointments({
    professionals,
    patients,
    highDemand: catalog.highDemand,
    pediatric: catalog.pediatric,
    today,
    nowTime,
    nowMs: now,
    random,
  });
  let sequence = nextId;

  // El paciente de la demo: un turno ya reservado y una consulta anterior con el mismo profesional.
  const demo = PACIENTES_DEMO[centroId];
  const pro = demo && professionals.find((item) => item.id === demo.turno.professionalId);
  if (demo && pro) {
    const patient = buildPatient({
      ...demo,
      channel: "whatsapp",
      createdAt: minutesAgo(60 * 24 * 40, now),
      today,
      tags: [],
    });
    patients.unshift(patient);

    const date = nextWorkingDateAt(pro, today, demo.turno.minAhead, demo.turno.time);
    const past = nextWorkingDateAt(pro, addDays(today, -35), 0, demo.turno.time);
    for (const [when, status] of [[past, "completed"], [date, "confirmed"]] as const) {
      const taken = appointments.findIndex(
        (item) => item.professionalId === pro.id && item.date === when && item.time === demo.turno.time,
      );
      if (taken >= 0) appointments.splice(taken, 1);
      const insuranceId = pro.insuranceIds.includes(patient.insuranceId) ? patient.insuranceId : "particular";
      appointments.push({
        id: `t-${String(sequence++).padStart(5, "0")}`,
        professionalId: pro.id,
        patientId: patient.id,
        date: when,
        time: demo.turno.time,
        durationMinutes: pro.slotMinutes,
        status,
        channel: "whatsapp",
        kind: status === "completed" ? "first-visit" : "follow-up",
        insuranceId,
        amount: insuranceId === "particular" ? pro.privateFee : Math.round((pro.privateFee * 0.42) / 100) * 100,
        createdAt: status === "completed" ? minutesAgo(60 * 24 * 40, now) : minutesAgo(47, now),
        bookedAfterHours: true,
        reminder: "confirmed",
      });
    }
  }

  const specialties: Specialty[] = catalog.specialties.map((item) => ({
    ...item,
    professionalCount: professionals.filter((p) => p.specialtyIds.includes(item.id)).length,
  }));
  const insurances: Insurance[] = catalog.insurances.map((item) => ({
    ...item,
    professionalCount: professionals.filter((p) => p.insuranceIds.includes(item.id)).length,
  }));

  return {
    ...empty,
    specialties,
    insurances,
    professionals,
    patients,
    appointments,
    notifications: seedNotifications(appointments, patients, professionals, now),
    nextAppointmentId: sequence,
    nextPatientId: patients.length + 1,
  };
}

const CHANNEL_TEXT = { whatsapp: "por WhatsApp", web: "desde la web", reception: "en recepción", instagram: "por Instagram" };

/** Avisos iniciales: las últimas reservas y cancelaciones del centro. */
function seedNotifications(
  appointments: Appointment[],
  patients: Patient[],
  professionals: Professional[],
  now: number,
): MockNotification[] {
  const nowIso = new Date(now).toISOString();
  const patient = new Map(patients.map((item) => [item.id, item]));
  const pro = new Map(professionals.map((item) => [item.id, item]));
  return appointments
    .filter((item) => item.createdAt <= nowIso && item.channel !== "reception")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
    .map((item, index) => ({
      id: `n-${index + 1}`,
      title: item.status === "cancelled" ? "Turno cancelado" : "Turno nuevo",
      description: `${patient.get(item.patientId)?.fullName ?? "Un paciente"} ${item.status === "cancelled" ? "canceló" : "reservó"} ${CHANNEL_TEXT[item.channel]} con ${pro.get(item.professionalId)?.displayName ?? ""}.`,
      createdAt: item.createdAt,
      read: index > 2,
      professionalId: item.professionalId,
    }));
}

/*
 * Se guarda en globalThis para que el render de Server Components y el Route
 * Handler compartan el mismo estado (Next puede cargar el módulo dos veces).
 * Vive en memoria: se reinicia al reiniciar el servidor.
 *
 * Dos partes: el registro de centros (cuentas, URL, apariencia), que no
 * depende de la fecha y lo leen también los portales prerenderizados, y los
 * datos de cada centro (turnos, pacientes), que se regeneran si cambia el día
 * para que "hoy" siga siendo hoy durante la presentación.
 */
const global = globalThis as typeof globalThis & { __nodoStore?: Store; __nodoRegistro?: CentroRegistro[] };

function createStore(now?: number): Store {
  return {
    now,
    today: businessToday(new Date(now ?? Date.now())),
    dbs: new Map(),
  };
}

function registro(): CentroRegistro[] {
  global.__nodoRegistro ??= centrosSeed.map(registroDe);
  return global.__nodoRegistro;
}

function store(): Store {
  const current = global.__nodoStore;
  if (!current || (current.now === undefined && current.today !== businessToday())) {
    global.__nodoStore = createStore();
  }
  return global.__nodoStore as Store;
}

/** El registro de centros de la plataforma. */
export function getCentros() {
  return registro();
}

export function getCentro(id: string | null | undefined) {
  return id ? registro().find((item) => item.id === id) : undefined;
}

export function getCentroBySlug(slug: string) {
  return registro().find((item) => item.slug === slug);
}

/**
 * La base de un centro. Solo la llaman las rutas con el centro de la sesión
 * (scope.ts) y los tests: no hay forma de listar las bases de todos.
 */
export function getDb(centroId: string): MockDb {
  const current = store();
  let db = current.dbs.get(centroId);
  if (!db) {
    const seed = centrosSeed.find((item) => item.id === centroId);
    db = createCentroDb(seed, centroId, current.now ?? Date.now());
    current.dbs.set(centroId, db);
  }
  return db;
}

/** Vuelve a los datos semilla de todos los centros ("Reiniciar demo" y tests). */
export function resetDb(now?: number) {
  global.__nodoStore = createStore(now);
  global.__nodoRegistro = centrosSeed.map(registroDe);
  resetStaffUsers();
}
