import type {
  BookingRule,
  InsuranceKind,
  Professional,
  ProfessionalTitle,
  ScheduleBlock,
  SpecialtyArea,
  Weekday,
} from "@/lib/api/types";

/**
 * Catálogo de Bilbao + Bourdichon (dermatología y estética), relevado del
 * turnero actual de Consultorios de la Recta (LandaMed) el 25/11/2026: el
 * Dr. Bilbao, el mapeo de lunares y la Dra. Bourdichon, con sus avisos y
 * coberturas reales. Desde el 11/12/2026 la maqueta muestra solo a B+B, no al
 * resto del edificio. Los horarios son una estimación para la demo.
 */

export const specialtiesSeed: { id: string; name: string; area: SpecialtyArea }[] = [
  { id: "dermatologia", name: "Dermatología", area: "estetica" },
  { id: "medicina-estetica", name: "Medicina Estética", area: "estetica" },
];

/** Especialidades que atienden solo a chicos (para elegir pacientes de la demo). */
export const PEDIATRIC_SPECIALTIES = new Set(
  specialtiesSeed.filter((item) => item.area === "pediatria").map((item) => item.id).concat("odontopediatria"),
);

type InsuranceSeed = { id: string; name: string; kind: InsuranceKind; legacyNames: string[] };

const ins = (id: string, name: string, kind: InsuranceKind, ...legacyNames: string[]): InsuranceSeed => ({
  id,
  name,
  kind,
  legacyNames: legacyNames.length ? legacyNames : [name.toUpperCase()],
});

export const insurancesSeed: InsuranceSeed[] = [
  ins("particular", "Particular", "particular", "PARTICULAR"),
  ins("osde", "OSDE", "prepaga", "OSDE"),
  ins("swiss-medical", "Swiss Medical", "prepaga", "SWISS MEDICAL S.A."),
  ins("omint", "Omint", "prepaga", "OMINT SA DE SERV"),
  ins("galeno", "Galeno", "prepaga", "GALENO ARGENTINA"),
  ins("medife", "Medifé", "prepaga", "MEDIFE ASOCI"),
  ins("sancor", "Sancor Salud", "prepaga", "ASOCIACION MUTUAL SANCOR"),
  ins("prevencion", "Prevención Salud", "prepaga", "PREVENCION SALUD S.A."),
  ins("avalian", "Avalian", "prepaga", "AVALIAN SALUD Y BIENESTAR COOPERATIVA LTDA."),
  ins("jerarquicos", "Jerárquicos Salud", "prepaga", "JERARQUICOS SALUD"),
  ins("met", "MET Medicina Privada", "prepaga", "MET MEDICINA PRIVADA"),
  ins("premed", "Premed", "prepaga", "PREMED", "PREMED S.A."),
  ins("axesa", "Axesa", "prepaga", "AXESA"),
  ins("apross", "Apross", "obra-social", "APROSS"),
  ins("pami", "PAMI", "obra-social", "PAMI"),
  ins("iosfa", "IOSFA", "obra-social", "IOSFA"),
  ins("daspu", "DASPU", "obra-social", "DASPU"),
  ins("osapm", "OSAPM", "obra-social"),
  ins("cpce", "CPCE", "obra-social", "CPCE"),
];

const block = (weekdays: Weekday[], from: string, to: string): ScheduleBlock[] =>
  weekdays.map((weekday) => ({ weekday, from, to }));

type ProSeed = {
  id: string;
  title: ProfessionalTitle;
  firstName: string;
  lastName: string;
  specialtyIds: string[];
  schedule: ScheduleBlock[];
  slotMinutes: number;
  privateFee: number;
  bookingMode?: Professional["bookingMode"];
  insuranceIds: string[];
  rules?: BookingRule[];
  note?: string;
  legacyNote?: string;
  legacyWhatsapp?: string;
  /** Nombre visible cuando no es una persona (laboratorio, mapeo). */
  displayName?: string;
};

const pros: ProSeed[] = [
  {
    id: "bilbao", title: "Dr.", firstName: "Fernando", lastName: "Bilbao", specialtyIds: ["dermatologia"],
    schedule: [...block([2, 4], "09:00", "13:00"), ...block([1], "15:00", "19:00")], slotMinutes: 15, privateFee: 40000,
    insuranceIds: ["particular", "osde", "omint", "swiss-medical"],
    rules: [{ kind: "min-age", years: 18 }, { kind: "not-same-day-as", professionalId: "mapeo-lunares", onlyWithInsurance: true }],
    note: "Para control de lunares, reservá Mapeo de Lunares.",
    legacyNote: "Solo ATIENDE mayores de 18. Para CONTROL DE LUNARES dirigirse a la opcion MAPEO DE LUNARES.",
  },
  {
    id: "mapeo-lunares", title: "", firstName: "", lastName: "Mapeo de Lunares", displayName: "Mapeo de Lunares",
    specialtyIds: ["dermatologia"], schedule: block([3, 5], "09:00", "13:00"), slotMinutes: 30, privateFee: 85000,
    insuranceIds: ["particular", "osde", "omint", "swiss-medical"],
    rules: [{ kind: "not-same-day-as", professionalId: "bilbao", onlyWithInsurance: true }],
    note: "Mapeo corporal total con dermatoscopía digital.",
    legacyNote: "NO PUEDEN REALIZARSE CONSULTAS DERMATOLÓGICAS EL MISMO DÍA QUE EL MAPEO DE LUNARES SI ES POR OBRA SOCIAL, DEBEN SER DÍAS DISTINTOS.",
  },
  {
    id: "bourdichon", title: "Dra.", firstName: "Mercedes", lastName: "Bourdichon", specialtyIds: ["medicina-estetica"],
    schedule: block([1, 3, 5], "10:00", "18:00"), slotMinutes: 30, privateFee: 60000, insuranceIds: ["particular"],
    note: "Consulta de medicina estética. Los tratamientos se presupuestan en la consulta.",
    legacyNote: "Los turnos con la Dra. Bourdichon se solicitan directamente por whatsapp a su número de celular 351 6 779033",
    legacyWhatsapp: "351 677-9033",
  },
];

export const professionalsSeed: Professional[] = pros.map((seed, index) => {
  const displayName =
    seed.displayName ?? `${seed.title} ${seed.firstName} ${seed.lastName}`.trim();
  return {
    id: seed.id,
    title: seed.title,
    firstName: seed.firstName,
    lastName: seed.lastName,
    displayName,
    specialtyIds: seed.specialtyIds,
    license: seed.bookingMode === "walk-in" && seed.title === "" ? "—" : `MP ${18_400 + ((index * 733) % 21_000)}`,
    bookingMode: seed.bookingMode ?? "online",
    slotMinutes: seed.slotMinutes,
    schedule: seed.schedule,
    insuranceIds: seed.insuranceIds,
    rules: seed.rules ?? [],
    privateFee: seed.privateFee,
    room: `Consultorio ${1 + (index % 12)}`,
    note: seed.note,
    legacyNote: seed.legacyNote,
    legacyWhatsapp: seed.legacyWhatsapp,
    colorIndex: index % 8,
  };
});

/** Números de WhatsApp que usaba el sistema anterior (DOL-01). */
export const LEGACY_WHATSAPP_NUMBERS = [
  { label: "Turnos Consultorios de la Recta", number: "351 620-7090" },
  { label: "Bilbao + Bourdichon", number: "351 811-9909" },
  ...professionalsSeed
    .filter((item) => item.legacyWhatsapp)
    .map((item) => ({ label: item.displayName, number: item.legacyWhatsapp as string })),
];
