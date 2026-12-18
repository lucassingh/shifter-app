import type { Channel, Patient, Sex } from "@/lib/api/types";
import { addDays, ageOn } from "@/lib/dates";

/** Generador pseudoaleatorio con semilla: la demo muestra siempre los mismos datos. */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  return {
    next,
    int: (min: number, max: number) => min + Math.floor(next() * (max - min + 1)),
    pick: <T>(list: readonly T[]) => list[Math.floor(next() * list.length)] as T,
    chance: (probability: number) => next() < probability,
    weighted: <T>(entries: readonly (readonly [T, number])[]) => {
      const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
      let roll = next() * total;
      for (const [value, weight] of entries) {
        roll -= weight;
        if (roll <= 0) return value;
      }
      return entries[entries.length - 1][0];
    },
  };
}

export type Random = ReturnType<typeof createRandom>;

const FEMALE = [
  "Sofía", "Valentina", "Camila", "Lucía", "Martina", "Julieta", "Florencia", "Agustina", "Carolina",
  "Paula", "Micaela", "Victoria", "Romina", "Natalia", "Gabriela", "Silvina", "Laura", "Mariana",
  "Andrea", "Verónica", "Cecilia", "Daniela", "Luciana", "Belén", "Milagros", "Rocío", "Antonella",
  "Guadalupe", "Josefina", "Delfina", "Candela", "Pilar", "Emilia", "Catalina", "Olivia", "Isabella",
  "Graciela", "Susana", "Norma", "Marta", "Liliana", "Patricia", "Claudia", "Mónica", "Alejandra",
];

const MALE = [
  "Mateo", "Santiago", "Juan", "Tomás", "Lucas", "Nicolás", "Martín", "Agustín", "Facundo", "Joaquín",
  "Ignacio", "Matías", "Federico", "Gonzalo", "Diego", "Pablo", "Sebastián", "Hernán", "Leandro",
  "Maximiliano", "Franco", "Lautaro", "Bautista", "Benjamín", "Thiago", "Valentín", "Felipe", "Bruno",
  "Ramiro", "Emiliano", "Gustavo", "Carlos", "Jorge", "Ricardo", "Roberto", "Eduardo", "Marcelo",
  "Daniel", "Alberto", "Oscar", "Raúl", "Sergio", "Andrés", "Esteban", "Germán",
];

const SURNAMES = [
  "González", "Rodríguez", "Gómez", "Fernández", "López", "Díaz", "Martínez", "Pérez", "García",
  "Sánchez", "Romero", "Sosa", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez",
  "Medina", "Suárez", "Herrera", "Aguirre", "Pereyra", "Gutiérrez", "Giménez", "Molina", "Silva",
  "Castro", "Rojas", "Ortiz", "Luna", "Juárez", "Cabrera", "Ríos", "Ferreyra", "Godoy", "Morales",
  "Domínguez", "Moreno", "Peralta", "Vega", "Carrizo", "Quiroga", "Ledesma", "Ponce", "Vera",
  "Bustos", "Heredia", "Moyano", "Olmedo", "Brizuela", "Bazán", "Ceballos", "Vélez", "Paz", "Arias",
  "Nieto", "Oviedo", "Villarreal", "Tissera", "Barrionuevo", "Maldonado", "Rivarola", "Allende",
];

/** Dominios reservados (.test): ningún mail de la demo puede ser de una persona real. */
const EMAIL_DOMAINS = ["correo.test", "correo.test", "mail.test", "email.test"];

/** Peso de cada cobertura entre los pacientes (Córdoba: muchas prepagas, Apross y particulares). */
const INSURANCE_WEIGHTS: (readonly [string, number])[] = [
  ["osde", 22], ["particular", 22], ["swiss-medical", 14], ["omint", 9], ["galeno", 5], ["apross", 12],
  ["sancor", 4], ["medife", 4], ["prevencion", 3], ["avalian", 2], ["jerarquicos", 2], ["pami", 2],
  ["daspu", 1], ["met", 1], ["premed", 1], ["iosfa", 1], ["axesa", 1], ["cpce", 1], ["osapm", 1],
];

const CHANNEL_MIX: (readonly [Channel, number])[] = [
  ["whatsapp", 45], ["web", 30], ["reception", 15], ["instagram", 10],
];

const stripAccents = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "");

function phone(random: Random) {
  return `351 ${random.int(150, 799)}-${String(random.int(0, 9999)).padStart(4, "0")}`;
}

/** DNI coherente con la edad: los más jóvenes tienen números más altos. */
function dniFor(birthYear: number, random: Random) {
  const base = 4_000_000 + (birthYear - 1935) * 640_000 + random.int(0, 520_000);
  return String(Math.min(base, 62_000_000));
}

/** Fecha y hora locales de Córdoba (UTC−3, sin horario de verano) → ISO en UTC. */
export function localIso(date: string, time: string) {
  return new Date(`${date}T${time}:00-03:00`).toISOString();
}

export function formatDni(dni: string) {
  return dni.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export type PatientDraft = Patient;

type PatientInput = {
  id: string;
  firstName: string;
  lastName: string;
  sex: Sex;
  birthDate: string;
  insuranceId: string;
  channel: Channel;
  createdAt: string;
  dni: string;
  phone: string;
  email: string;
  today: string;
  tags?: string[];
};

export function buildPatient(input: PatientInput): Patient {
  return {
    id: input.id,
    dni: input.dni,
    firstName: input.firstName,
    lastName: input.lastName,
    fullName: `${input.firstName} ${input.lastName}`,
    birthDate: input.birthDate,
    age: ageOn(input.birthDate, input.today),
    sex: input.sex,
    phone: input.phone,
    email: input.email,
    insuranceId: input.insuranceId,
    insuranceNumber:
      input.insuranceId === "particular" ? undefined : `${input.dni.slice(-6)}/${input.dni.length % 9}`,
    channel: input.channel,
    createdAt: input.createdAt,
    consent: true,
    tags: input.tags ?? [],
  };
}

/** Pacientes de la demo: chicos, adolescentes y adultos con las coberturas que acepta el centro. */
export function generatePatients(count: number, today: string, random: Random, insuranceIds: string[]): Patient[] {
  const usedDni = new Set<string>();
  const weights = new Map(INSURANCE_WEIGHTS);
  const mix = insuranceIds.map((id) => [id, weights.get(id) ?? 0.5] as const);
  const patients: Patient[] = [];

  for (let index = 0; index < count; index++) {
    const sex: Sex = random.chance(0.72) ? "F" : "M";
    const firstName = random.pick(sex === "F" ? FEMALE : MALE);
    const lastName = random.chance(0.12)
      ? `${random.pick(SURNAMES)} ${random.pick(SURNAMES)}`
      : random.pick(SURNAMES);
    // Un centro con pediatría: uno de cada cinco pacientes es chico.
    const age = random.weighted([
      [random.int(1, 14), 20],
      [random.int(15, 17), 4],
      [random.int(18, 34), 26],
      [random.int(35, 54), 30],
      [random.int(55, 85), 20],
    ] as const);
    const birthYear = Number(today.slice(0, 4)) - age - (random.chance(0.5) ? 1 : 0);
    const birthDate = `${birthYear}-${String(random.int(1, 12)).padStart(2, "0")}-${String(random.int(1, 28)).padStart(2, "0")}`;

    let dni = dniFor(birthYear, random);
    while (usedDni.has(dni)) dni = String(Number(dni) + 1);
    usedDni.add(dni);

    let insuranceId = random.weighted(mix);
    if (insuranceId === "pami" && age < 60) insuranceId = "particular";

    const createdDaysAgo = random.chance(0.15) ? random.int(0, 29) : random.int(30, 720);
    const email = `${stripAccents(firstName).toLowerCase()}.${stripAccents(lastName.split(" ")[0]).toLowerCase()}${random.int(1, 99)}@${random.pick(EMAIL_DOMAINS)}`;

    patients.push(
      buildPatient({
        id: `p-${String(index + 1).padStart(4, "0")}`,
        firstName,
        lastName,
        sex,
        birthDate,
        insuranceId,
        channel: random.weighted(CHANNEL_MIX),
        createdAt: localIso(
          addDays(today, -createdDaysAgo),
          `${String(random.int(8, 22)).padStart(2, "0")}:${String(random.int(0, 59)).padStart(2, "0")}`,
        ),
        dni,
        phone: phone(random),
        email: age < 15 ? `familia.${stripAccents(lastName.split(" ")[0]).toLowerCase()}@${random.pick(EMAIL_DOMAINS)}` : email,
        today,
        tags: createdDaysAgo < 30 ? ["Nuevo"] : [],
      }),
    );
  }

  return patients;
}
