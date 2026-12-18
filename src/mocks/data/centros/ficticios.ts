import type { ScheduleBlock, Weekday } from "@/lib/api/types";
import type { Cobertura, CoberturaTipo, CentroSeed, Consultorio, ProfesionalCentro } from "./types";

/**
 * Centros inventados para mostrar el producto. No son clientes: nombres,
 * profesionales y coberturas son ficticios y no se parecen a centros reales.
 *
 * - Centro Demo: el que se usa al entrar por /login. No cargó apariencia
 *   propia, así que su panel se ve con la marca de Nodo Salud.
 * - Consultorios Demo Sur: con el fee vencido y suspendido; sirve para mostrar
 *   cómo el superadmin inhabilita un centro.
 */

const c = (id: string, nombre: string, tipo: CoberturaTipo): Cobertura => ({ id, nombre, tipo });

const COBERTURAS: Cobertura[] = [
  c("particular", "Particular", "particular"),
  c("osde", "OSDE", "prepaga"),
  c("swiss-medical", "Swiss Medical", "prepaga"),
  c("galeno", "Galeno", "prepaga"),
  c("sancor", "Sancor Salud", "prepaga"),
  c("medife", "Medifé", "prepaga"),
  c("omint", "Omint", "prepaga"),
  c("prevencion", "Prevención Salud", "prepaga"),
  c("apross", "Apross", "obra-social"),
  c("pami", "PAMI", "obra-social"),
  c("iosfa", "IOSFA", "obra-social"),
];

const bloque = (dias: Weekday[], desde: string, hasta: string): ScheduleBlock[] =>
  dias.map((weekday) => ({ weekday, from: desde, to: hasta }));

const consultorios = (cantidad: number): Consultorio[] =>
  Array.from({ length: cantidad }, (_, i) => ({ id: `c${i + 1}`, nombre: `Consultorio ${i + 1}`, piso: "Planta baja" }));

type P = Omit<ProfesionalCentro, "modalidad" | "avisos" | "consultorioId"> & Partial<Pick<ProfesionalCentro, "avisos">>;

function armar(lista: P[], cantidadConsultorios: number): ProfesionalCentro[] {
  return lista.map((p, i) => ({
    ...p,
    consultorioId: `c${(i % cantidadConsultorios) + 1}`,
    modalidad: "turno-online",
    avisos: p.avisos ?? [],
  }));
}

/* ------------------------------------------------------------ Centro Demo */

const profesionalesDemo = armar(
  [
    { id: "herrera", titulo: "Dra.", nombre: "Lucía", apellido: "Herrera", areaId: "dermatologia", especialidad: "Dermatología", honorarioParticular: 38000, coberturaIds: ["particular", "osde", "swiss-medical", "galeno", "omint"] },
    { id: "quiroga", titulo: "Dr.", nombre: "Martín", apellido: "Quiroga", areaId: "dermatologia", especialidad: "Dermatología", honorarioParticular: 36000, coberturaIds: ["particular", "osde", "sancor", "apross"] },
    { id: "vidal", titulo: "Dra.", nombre: "Inés", apellido: "Vidal", areaId: "pediatria", especialidad: "Pediatría", honorarioParticular: 30000, coberturaIds: ["particular", "osde", "swiss-medical", "sancor", "apross", "medife"], avisos: ["Atiende hasta los 15 años"] },
    { id: "campos", titulo: "Dr.", nombre: "Tomás", apellido: "Campos", areaId: "pediatria", especialidad: "Pediatría", honorarioParticular: 30000, coberturaIds: ["particular", "galeno", "prevencion", "apross"] },
    { id: "ibarra", titulo: "Dr.", nombre: "Esteban", apellido: "Ibarra", areaId: "clinica-medica", especialidad: "Clínica médica", honorarioParticular: 28000, coberturaIds: ["particular", "osde", "swiss-medical", "galeno", "sancor", "pami", "apross"] },
    { id: "salas", titulo: "Dra.", nombre: "Verónica", apellido: "Salas", areaId: "cardiologia", especialidad: "Cardiología", honorarioParticular: 36000, coberturaIds: ["particular", "osde", "medife", "pami", "iosfa"] },
    { id: "navarro", titulo: "Lic.", nombre: "Julieta", apellido: "Navarro", areaId: "nutricion", especialidad: "Nutrición", honorarioParticular: 22000, coberturaIds: ["particular", "osde", "swiss-medical"] },
    { id: "arce", titulo: "Lic.", nombre: "Pablo", apellido: "Arce", areaId: "salud-mental", especialidad: "Psicología", honorarioParticular: 26000, coberturaIds: ["particular", "osde", "omint"] },
  ],
  6,
);

export const centroDemo: CentroSeed = {
  id: "demo",
  slug: "centro-demo",
  nombre: "Centro Demo",
  ciudad: "Córdoba",
  direccion: "Calle de la Demo 100, Córdoba",
  whatsapp: "+54 9 351 000-0000",
  estado: "activo",
  publicado: false,
  datosDeDemo: true,
  ficticio: true,
  alta: "2026-11-02",
  cuota: { estado: "al-dia", fecha: "2027-01-02" },
  marca: null,
  bienvenida: {
    titulo: "Turnos online en Centro Demo.",
    bajada: "Elegí profesional, día y horario, y confirmá por WhatsApp.",
  },
  areas: [
    { id: "clinica-medica", nombre: "Clínica médica", icono: "clinica", resumen: "Controles y chequeos." },
    { id: "pediatria", nombre: "Pediatría", icono: "pediatria", resumen: "Controles de niños y adolescentes." },
    { id: "dermatologia", nombre: "Dermatología", icono: "dermatologia", resumen: "Consulta dermatológica." },
    { id: "cardiologia", nombre: "Cardiología", icono: "cardiologia", resumen: "Corazón y circulación." },
    { id: "nutricion", nombre: "Nutrición", icono: "nutricion", resumen: "Planes de alimentación." },
    { id: "salud-mental", nombre: "Salud mental", icono: "salud-mental", resumen: "Psicología." },
  ],
  consultorios: consultorios(6),
  profesionales: profesionalesDemo,
  servicios: [],
  coberturas: COBERTURAS,
  agenda: {
    especialidades: [
      { id: "clinica-medica", nombre: "Clínica Médica", area: "adultos" },
      { id: "pediatria", nombre: "Pediatría", area: "pediatria" },
      { id: "dermatologia", nombre: "Dermatología", area: "estetica" },
      { id: "cardiologia", nombre: "Cardiología", area: "adultos" },
      { id: "nutricion", nombre: "Nutrición", area: "adultos" },
      { id: "psicologia", nombre: "Psicología", area: "salud-mental" },
    ],
    demandaAlta: ["herrera"],
    porProfesional: {
      herrera: { especialidadIds: ["dermatologia"], horarios: [...bloque([1, 3], "09:00", "13:00"), ...bloque([4], "15:00", "19:00")], duracion: 15 },
      quiroga: { especialidadIds: ["dermatologia"], horarios: bloque([2, 5], "14:00", "18:00"), duracion: 20 },
      vidal: { especialidadIds: ["pediatria"], horarios: bloque([1, 2, 4], "09:00", "12:00"), duracion: 20, reglas: [{ kind: "max-age-for-insurance", insuranceId: "apross", years: 15 }] },
      campos: { especialidadIds: ["pediatria"], horarios: bloque([3, 5], "15:00", "19:00"), duracion: 20 },
      ibarra: { especialidadIds: ["clinica-medica"], horarios: bloque([1, 2, 3, 4, 5], "08:00", "12:00"), duracion: 15 },
      salas: { especialidadIds: ["cardiologia"], horarios: bloque([2, 4], "15:00", "19:00"), duracion: 20, reglas: [{ kind: "min-age", years: 16 }] },
      navarro: { especialidadIds: ["nutricion"], horarios: bloque([3], "09:00", "13:00"), duracion: 30 },
      arce: { especialidadIds: ["psicologia"], horarios: bloque([1, 4], "14:00", "20:00"), duracion: 45, reglas: [{ kind: "first-visit-private" }] },
    },
  },
};

/* --------------------------------------------------- Consultorios Demo Sur */

const profesionalesSur = armar(
  [
    { id: "paz", titulo: "Dra.", nombre: "Carla", apellido: "Paz", areaId: "dermatologia", especialidad: "Dermatología", honorarioParticular: 35000, coberturaIds: ["particular", "osde", "galeno"] },
    { id: "mendez", titulo: "Dr.", nombre: "Rodrigo", apellido: "Méndez", areaId: "pediatria", especialidad: "Pediatría", honorarioParticular: 29000, coberturaIds: ["particular", "apross", "sancor"] },
    { id: "rivas", titulo: "Dr.", nombre: "Hugo", apellido: "Rivas", areaId: "traumatologia", especialidad: "Traumatología", honorarioParticular: 34000, coberturaIds: ["particular", "osde", "pami"] },
    { id: "lucero", titulo: "Dra.", nombre: "Analía", apellido: "Lucero", areaId: "odontologia", especialidad: "Odontología", honorarioParticular: 26000, coberturaIds: ["particular", "swiss-medical"] },
  ],
  4,
);

export const demoSur: CentroSeed = {
  id: "demo-sur",
  slug: "demo-sur",
  nombre: "Consultorios Demo Sur",
  ciudad: "Río Cuarto",
  direccion: "Av. Ficticia 2500, Río Cuarto",
  whatsapp: "+54 9 358 000-0000",
  estado: "suspendido",
  publicado: false,
  datosDeDemo: true,
  ficticio: true,
  alta: "2026-09-15",
  cuota: { estado: "vencida", fecha: "2026-11-10" },
  marca: null,
  bienvenida: { titulo: "Turnos online en Consultorios Demo Sur.", bajada: "Reservá tu turno en minutos." },
  areas: [
    { id: "dermatologia", nombre: "Dermatología", icono: "dermatologia", resumen: "Consulta dermatológica." },
    { id: "pediatria", nombre: "Pediatría", icono: "pediatria", resumen: "Controles de niños." },
    { id: "traumatologia", nombre: "Traumatología", icono: "traumatologia", resumen: "Huesos y articulaciones." },
    { id: "odontologia", nombre: "Odontología", icono: "odontologia", resumen: "Odontología general." },
  ],
  consultorios: consultorios(4),
  profesionales: profesionalesSur,
  servicios: [],
  coberturas: COBERTURAS.filter((item) => ["particular", "osde", "galeno", "apross", "sancor", "pami", "swiss-medical"].includes(item.id)),
  agenda: {
    especialidades: [
      { id: "dermatologia", nombre: "Dermatología", area: "estetica" },
      { id: "pediatria", nombre: "Pediatría", area: "pediatria" },
      { id: "traumatologia", nombre: "Traumatología", area: "adultos" },
      { id: "odontologia", nombre: "Odontología", area: "odontologia" },
    ],
    porProfesional: {
      paz: { especialidadIds: ["dermatologia"], horarios: bloque([1, 3], "09:00", "13:00"), duracion: 20 },
      mendez: { especialidadIds: ["pediatria"], horarios: bloque([2, 4], "15:00", "19:00"), duracion: 20 },
      rivas: { especialidadIds: ["traumatologia"], horarios: bloque([5], "09:00", "13:00"), duracion: 20 },
      lucero: { especialidadIds: ["odontologia"], horarios: bloque([1, 4], "14:00", "18:00"), duracion: 30 },
    },
  },
};
