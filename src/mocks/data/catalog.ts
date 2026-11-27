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
 * Catálogo real de Consultorios de la Recta, relevado del turnero actual
 * (LandaMed) el 25/11/2026: 43 profesionales, 35 especialidades y 70 obras
 * sociales (67 sin duplicados). Nombres y avisos son los del sistema; los
 * horarios, salvo el del Dr. Skrie, son una estimación para la demo.
 */

export const specialtiesSeed: { id: string; name: string; area: SpecialtyArea }[] = [
  { id: "alergia", name: "Alergia e Inmunología", area: "adultos" },
  { id: "cardiologia", name: "Cardiología", area: "adultos" },
  { id: "cardiologia-infantil", name: "Cardiología Infantil", area: "pediatria" },
  { id: "clinica-medica", name: "Clínica Médica", area: "adultos" },
  { id: "dermatologia", name: "Dermatología", area: "estetica" },
  { id: "diabetologia", name: "Diabetología", area: "adultos" },
  { id: "endocrinologia", name: "Endocrinología Adultos", area: "adultos" },
  { id: "espirometria", name: "Espirometría", area: "estudios" },
  { id: "kinesio-respiratoria", name: "Fisioterapia y Kinesiología Respiratoria", area: "pediatria" },
  { id: "flebologia", name: "Flebología", area: "adultos" },
  { id: "fonoaudiologia", name: "Fonoaudiología", area: "salud-mental" },
  { id: "ginecologia", name: "Ginecología y Obstetricia", area: "adultos" },
  { id: "kinesiologia", name: "Kinesiología y Fisioterapia", area: "adultos" },
  { id: "laboratorio", name: "Laboratorio de Análisis Clínicos", area: "estudios" },
  { id: "medicina-estetica", name: "Medicina Estética", area: "estetica" },
  { id: "nefrologia-infantil", name: "Nefrología Infantil", area: "pediatria" },
  { id: "neumonologia", name: "Neumonología Adultos", area: "adultos" },
  { id: "neurologia-infantil", name: "Neurología Infantil", area: "pediatria" },
  { id: "nutricion", name: "Nutrición", area: "adultos" },
  { id: "obstetricia-puericultura", name: "Obstetricia, Puericultura y Doulas", area: "adultos" },
  { id: "odontologia", name: "Odontología Adultos", area: "odontologia" },
  { id: "odontopediatria", name: "Odontopediatría", area: "odontologia" },
  { id: "oftalmologia", name: "Oftalmología", area: "adultos" },
  { id: "oftalmologia-adultos", name: "Oftalmología Adultos", area: "adultos" },
  { id: "oftalmologia-pediatrica", name: "Oftalmología Pediátrica", area: "pediatria" },
  { id: "orl", name: "Otorrinolaringología", area: "adultos" },
  { id: "orl-pediatrica", name: "Otorrinolaringología Pediátrica", area: "pediatria" },
  { id: "ortodoncia", name: "Ortodoncia", area: "odontologia" },
  { id: "pediatria", name: "Pediatría", area: "pediatria" },
  { id: "psicologia", name: "Psicología", area: "salud-mental" },
  { id: "psicopedagogia", name: "Psicopedagogía", area: "salud-mental" },
  { id: "psiquiatria", name: "Psiquiatría", area: "salud-mental" },
  { id: "traumatologia", name: "Traumatología", area: "adultos" },
  { id: "urologia", name: "Urología", area: "adultos" },
  { id: "vacunatorio", name: "Vacunatorio", area: "estudios" },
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
  ins("omint-consolidar", "Omint Consolidar Salud", "prepaga", "OMINT CONSOLIDAR SALUD"),
  ins("galeno", "Galeno", "prepaga", "GALENO ARGENTINA"),
  ins("medife", "Medifé", "prepaga", "MEDIFE ASOCI"),
  ins("sancor", "Sancor Salud", "prepaga", "ASOCIACION MUTUAL SANCOR"),
  ins("prevencion", "Prevención Salud", "prepaga", "PREVENCION SALUD S.A."),
  ins("avalian", "Avalian", "prepaga", "AVALIAN SALUD Y BIENESTAR COOPERATIVA LTDA."),
  ins("jerarquicos", "Jerárquicos Salud", "prepaga", "JERARQUICOS SALUD"),
  ins("met", "MET Medicina Privada", "prepaga", "MET MEDICINA PRIVADA"),
  ins("premed", "Premed", "prepaga", "PREMED", "PREMED S.A."),
  ins("premedical", "Premedical", "prepaga", "PREMEDICAL"),
  ins("medicus", "Medicus", "prepaga", "MEDICUS"),
  ins("nobis", "Nobis", "prepaga", "NOBIS SA"),
  ins("sume", "Sume Salud", "prepaga", "SUME SALUD"),
  ins("parque-salud", "Parque Salud", "prepaga", "PARQUE SALUD"),
  ins("hospital-privado", "Hospital Privado Centro Médico de Córdoba", "prepaga", "HOSPITAL PRIVADO CEN"),
  ins("docthos", "Docthos", "prepaga", "DOCTHOS"),
  ins("amma", "Amma Salud", "prepaga", "AMMA SALUD"),
  ins("unimed", "Unimed", "prepaga", "UNIMED"),
  ins("axesa", "Axesa", "prepaga", "AXESA"),
  ins("gea", "GEA", "prepaga", "GEA S.A."),
  ins("dimsa", "DIMSA", "prepaga", "DIMSA S.A."),
  ins("gilsa", "Gilsa", "prepaga", "GILSA SRL"),
  ins("nativus", "Nativus", "prepaga", "NATIVUS S.R.L"),
  ins("sanarte", "Sanarte", "prepaga", "SANARTE S.R.L."),
  ins("crs", "CRS Prestadores de Salud", "prepaga", "CRS PRESTADORES DE SALUD"),
  ins("apross", "Apross", "obra-social", "APROSS"),
  ins("pami", "PAMI", "obra-social", "PAMI"),
  ins("iosfa", "IOSFA", "obra-social", "IOSFA"),
  ins("daspu", "DASPU", "obra-social", "DASPU"),
  ins("dasuten", "DASUTEN", "obra-social", "DASUTEN"),
  ins("arsa", "Administración de Recursos para la Salud", "obra-social", "ADMINISTRACION DE RECURSOS PARA LA ", "ADMINISTRACION DE RECURSOS PARA LA "),
  ins("ospes", "OSPES", "obra-social", "O.S.P.E.S.", "O.S.P.E.S."),
  ins("osadef", "OSADEF", "obra-social"),
  ins("osalara", "OSALARA", "obra-social"),
  ins("osapm", "OSAPM", "obra-social"),
  ins("osccptac", "OSCCPTAC", "obra-social"),
  ins("osfatun", "OSFATUN", "obra-social"),
  ins("ositac", "OSITAC", "obra-social"),
  ins("osmata", "OSMATA", "obra-social"),
  ins("ospacarp", "OSPACARP", "obra-social"),
  ins("ospe", "OSPE", "obra-social"),
  ins("ospegap", "OSPEGAP", "obra-social"),
  ins("ospejtap", "OSPEJTAP", "obra-social"),
  ins("ospia", "OSPIA", "obra-social"),
  ins("ospoce", "OSPOCE", "obra-social"),
  ins("asimra", "ASIMRA", "obra-social"),
  ins("smata", "SMATA", "obra-social"),
  ins("sadaic", "SADAIC", "obra-social"),
  ins("surrbac", "SURRBAC", "obra-social", "SURRBAC-OSSURRBAC"),
  ins("choferes", "Choferes y Camioneros", "obra-social", "CHOFERES Y CAMIONEROS"),
  ins("caja-abogados", "Caja de Abogados", "obra-social", "CAJA DE ABOGAFOS"),
  ins("cpce", "CPCE", "obra-social", "CPCE"),
  ins("bancor", "Banco de Córdoba", "obra-social", "BCO CBA"),
  ins("andar", "Andar", "mutual", "ANDAR"),
  ins("amur", "AMUR", "mutual", "AMUR"),
  ins("mutual-25-junio", "Mutual Federada 25 de Junio", "mutual", "MUTUAL FEDERADA 25 DE JUNIO SOCIEDA"),
  ins("hercules", "Hércules", "mutual", "HERCULES"),
  ins("luis-pasteur", "Luis Pasteur", "mutual", "LUIS PASTEUR"),
  ins("mys", "M y S", "mutual", "M Y S"),
  ins("poeta-lugones", "Poeta Lugones", "mutual", "POETA LUGONES"),
  ins("ras", "RAS", "mutual", "RAS"),
  ins("scis", "SCIS", "mutual", "SCIS"),
  ins("sipssa", "SIPSSA", "mutual", "SIPSSA"),
];

/** Coberturas más comunes: se reparten entre los profesionales de la demo. */
const MAIN_PLANS = [
  "osde", "swiss-medical", "omint", "galeno", "medife", "sancor", "prevencion", "avalian",
  "jerarquicos", "met", "premed", "apross", "daspu", "iosfa", "axesa", "cpce", "osapm",
  "nobis", "sume", "hospital-privado", "pami", "medicus", "ospe", "caja-abogados",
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
  insuranceIds?: string[];
  rules?: BookingRule[];
  note?: string;
  legacyNote?: string;
  legacyWhatsapp?: string;
  /** Nombre visible cuando no es una persona (laboratorio, mapeo). */
  displayName?: string;
};

const pros: ProSeed[] = [
  { id: "andreotto", title: "Dr.", firstName: "Carlos", lastName: "Andreotto", specialtyIds: ["cardiologia-infantil"], schedule: block([1, 3], "15:00", "19:00"), slotMinutes: 20, privateFee: 38000 },
  { id: "ayup", title: "Dr.", firstName: "Fabián", lastName: "Ayup", specialtyIds: ["clinica-medica"], schedule: block([2, 4], "09:00", "13:00"), slotMinutes: 15, privateFee: 32000 },
  { id: "azocar", title: "Dr.", firstName: "Santiago Joaquín", lastName: "Azócar", specialtyIds: ["psiquiatria"], schedule: block([3], "14:00", "19:20"), slotMinutes: 40, privateFee: 45000 },
  { id: "bazan", title: "Dra.", firstName: "Marta", lastName: "Bazán", specialtyIds: ["nefrologia-infantil"], schedule: block([5], "09:00", "12:00"), slotMinutes: 30, privateFee: 38000 },
  { id: "bean", title: "Dra.", firstName: "Lorena", lastName: "Bean", specialtyIds: ["cardiologia"], schedule: block([2], "15:00", "19:00"), slotMinutes: 20, privateFee: 38000 },
  {
    id: "bilbao", title: "Dr.", firstName: "Fernando", lastName: "Bilbao", specialtyIds: ["dermatologia"],
    schedule: [...block([2, 4], "09:00", "13:00"), ...block([1], "15:00", "19:00")], slotMinutes: 15, privateFee: 40000,
    insuranceIds: ["particular", "osde", "omint", "swiss-medical"],
    rules: [{ kind: "min-age", years: 18 }, { kind: "not-same-day-as", professionalId: "mapeo-lunares", onlyWithInsurance: true }],
    note: "Para control de lunares, reservá Mapeo de Lunares.",
    legacyNote: "Solo ATIENDE mayores de 18. Para CONTROL DE LUNARES dirigirse a la opcion MAPEO DE LUNARES.",
  },
  {
    id: "bourdichon", title: "Dra.", firstName: "Mercedes", lastName: "Bourdichon", specialtyIds: ["medicina-estetica"],
    schedule: block([1, 3, 5], "10:00", "18:00"), slotMinutes: 30, privateFee: 60000, insuranceIds: ["particular"],
    note: "Consulta de medicina estética. Los tratamientos se presupuestan en la consulta.",
    legacyNote: "Los turnos con la Dra. Bourdichon se solicitan directamente por whatsapp a su número de celular 351 6 779033",
    legacyWhatsapp: "351 677-9033",
  },
  { id: "carrica", title: "Dra.", firstName: "Fernanda", lastName: "Carrica", specialtyIds: ["orl"], schedule: block([1, 4], "16:00", "19:00"), slotMinutes: 20, privateFee: 36000 },
  { id: "carrizo-martinez", title: "Lic.", firstName: "Lautaro", lastName: "Carrizo Martínez", specialtyIds: ["kinesiologia"], schedule: block([1, 3, 5], "08:00", "12:30"), slotMinutes: 45, privateFee: 22000 },
  { id: "caruso", title: "Dr.", firstName: "Nicolás", lastName: "Caruso", specialtyIds: ["traumatologia"], schedule: block([2, 5], "15:00", "19:00"), slotMinutes: 20, privateFee: 38000 },
  { id: "commisso", title: "Dra.", firstName: "Sofía", lastName: "Commisso", specialtyIds: ["orl-pediatrica"], schedule: block([3], "09:00", "12:00"), slotMinutes: 20, privateFee: 36000 },
  {
    id: "esterellas", title: "Lic.", firstName: "Carolina", lastName: "Esterellas", specialtyIds: ["fonoaudiologia"],
    schedule: block([2, 4], "14:00", "18:00"), slotMinutes: 40, privateFee: 26000,
    legacyNote: "Consultas por mensajes de Whatsapp al 3516313511", legacyWhatsapp: "351 631-3511",
  },
  {
    id: "fili", title: "Dra.", firstName: "Mariela", lastName: "Fili", specialtyIds: ["odontopediatria", "ortodoncia"],
    schedule: block([1, 3], "14:00", "19:00"), slotMinutes: 30, privateFee: 30000,
    legacyNote: "Solicitar turnos al ws 3516137136 (solo mensajes)", legacyWhatsapp: "351 613-7136",
  },
  { id: "fuentes", title: "Dr.", firstName: "Claudio", lastName: "Fuentes", specialtyIds: ["flebologia"], schedule: block([4], "15:00", "19:00"), slotMinutes: 20, privateFee: 38000 },
  { id: "grinblat", title: "Dr.", firstName: "Víctor", lastName: "Grinblat", specialtyIds: ["pediatria"], schedule: block([1, 3, 5], "09:00", "12:00"), slotMinutes: 20, privateFee: 32000 },
  {
    id: "indiveri", title: "Dr.", firstName: "Daniel", lastName: "Indiveri", specialtyIds: ["pediatria"],
    schedule: block([2, 4], "15:00", "19:00"), slotMinutes: 20, privateFee: 32000, rules: [{ kind: "first-visit-private" }],
    legacyNote: "CONSULTA PRIMERA VEZ SE REALIZA DE FORMA PARTICULAR",
  },
  {
    id: "laboratorio", title: "", firstName: "", lastName: "Laboratorio de Análisis Clínicos", displayName: "Laboratorio de Análisis Clínicos",
    specialtyIds: ["laboratorio"], schedule: block([1, 2, 3, 4, 5], "08:00", "10:00"), slotMinutes: 10, privateFee: 18000, bookingMode: "walk-in",
    note: "Por orden de llegada, de lunes a viernes de 8 a 10 h. Dra. Carolina Ocaño y Dr. Adrián Corti.",
    legacyNote: "Se atiende por orden de llegada de L a V de 8 a 10 h. Dra. Ocano Carolina - Dr. Corti Adrian",
  },
  { id: "lahoz", title: "Dra.", firstName: "María José", lastName: "Lahoz", specialtyIds: ["oftalmologia", "oftalmologia-pediatrica", "oftalmologia-adultos"], schedule: block([1, 4], "09:00", "13:00"), slotMinutes: 15, privateFee: 36000 },
  { id: "lazo", title: "Dra.", firstName: "Gabriela", lastName: "Lazo", specialtyIds: ["clinica-medica"], schedule: block([1, 3, 5], "14:00", "18:00"), slotMinutes: 15, privateFee: 32000 },
  { id: "leiva", title: "Dr.", firstName: "Jorge", lastName: "Leiva", specialtyIds: ["neumonologia", "espirometria"], schedule: block([2], "09:00", "13:00"), slotMinutes: 20, privateFee: 38000 },
  {
    id: "linzoain", title: "Dr.", firstName: "Javier", lastName: "Linzoain", specialtyIds: ["neurologia-infantil"],
    schedule: block([3], "15:00", "19:00"), slotMinutes: 30, privateFee: 40000,
    rules: [{ kind: "max-age-for-insurance", insuranceId: "omint", years: 15 }],
    legacyNote: "POR OMINT SOLO SE ATIENDEN MENORES DE 15 AÑOS",
  },
  {
    id: "liotta", title: "Dr.", firstName: "Ignacio", lastName: "Liotta", specialtyIds: ["ginecologia"], schedule: block([1, 4], "15:00", "19:00"), slotMinutes: 20, privateFee: 38000,
    note: "Especialista en embarazo de alto riesgo, menopausia y climaterio.",
  },
  {
    id: "luna", title: "Lic.", firstName: "María Belén", lastName: "Luna", specialtyIds: ["psicologia"],
    schedule: block([2, 4], "14:00", "20:00"), slotMinutes: 45, privateFee: 28000,
    rules: [{ kind: "new-patients-from", date: "2026-12-01" }],
    legacyNote: "Cualquier cambio o consulta me informan al 351 3971151 PACIENTES NUEVOS AGENDARSE A PARTIR DE DICIEMBRE",
    legacyWhatsapp: "351 397-1151",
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
    id: "marchena", title: "Lic.", firstName: "María Daniela", lastName: "Marchena", specialtyIds: ["nutricion"],
    schedule: block([4], "16:00", "19:00"), slotMinutes: 30, privateFee: 24000,
    legacyNote: "Para solicitar turnos DIAS JUEVES de 16 a 19hs, enviar mensaje por WhatsApp al telefono: 3512435655",
    legacyWhatsapp: "351 243-5655",
  },
  { id: "marechal", title: "Dra.", firstName: "Flavia", lastName: "Marechal", specialtyIds: ["dermatologia"], schedule: block([1, 3], "15:00", "19:00"), slotMinutes: 15, privateFee: 38000 },
  {
    id: "martinez", title: "Lic.", firstName: "Lorena", lastName: "Martínez", specialtyIds: ["vacunatorio"],
    schedule: block([1, 2, 3, 4, 5], "09:00", "12:00"), slotMinutes: 10, privateFee: 0, bookingMode: "walk-in",
    note: "Vacunatorio por orden de llegada, de lunes a viernes de 9 a 12 h.",
    legacyNote: "ATENCION POR ORDEN DE LLEGADA. TEL: (351) 3804004", legacyWhatsapp: "351 380-4004",
  },
  { id: "melchior", title: "Dra.", firstName: "Agustina", lastName: "Melchior", specialtyIds: ["obstetricia-puericultura"], schedule: block([5], "10:00", "14:00"), slotMinutes: 45, privateFee: 30000 },
  { id: "montes", title: "Dr.", firstName: "Diego", lastName: "Montes", specialtyIds: ["cardiologia"], schedule: block([4], "09:00", "13:00"), slotMinutes: 20, privateFee: 38000 },
  {
    id: "moreno", title: "Dr.", firstName: "Dardo", lastName: "Moreno", specialtyIds: ["pediatria"],
    schedule: block([2, 3], "16:00", "19:00"), slotMinutes: 20, privateFee: 32000,
    rules: [{ kind: "copay", insuranceId: "apross", percent: 50 }],
    legacyNote: "EL DR. MORENO DARDO NO ATIENDE APROSS PERO PRESENTANDO LA CRED ABONA EL 50% DE LA CONSULTA",
  },
  { id: "obregon", title: "Lic.", firstName: "Ricardo", lastName: "Obregón", specialtyIds: ["kinesio-respiratoria"], schedule: block([1, 3, 5], "15:00", "19:00"), slotMinutes: 30, privateFee: 22000 },
  { id: "ortiz", title: "Dra.", firstName: "Guiliana Soledad", lastName: "Ortiz", specialtyIds: ["diabetologia"], schedule: block([2], "14:00", "18:00"), slotMinutes: 20, privateFee: 36000 },
  { id: "peralta", title: "Lic.", firstName: "Carolina", lastName: "Peralta", specialtyIds: ["nutricion"], schedule: block([1, 3], "09:00", "13:00"), slotMinutes: 30, privateFee: 24000 },
  {
    id: "pereyra-funes", title: "Lic.", firstName: "María Soledad", lastName: "Pereyra Funes", specialtyIds: ["psicopedagogia"],
    schedule: block([2, 4], "15:00", "19:30"), slotMinutes: 45, privateFee: 26000,
    rules: [{ kind: "first-session-adult-only" }, { kind: "first-visit-private" }],
    legacyNote: "LES RECORDAMOS QUE LA PRIMERA SESION ES SOLO PARA EL ADULTO RESPONSABLE Y SE ABONA DE MANERA PARTICULAR",
  },
  { id: "roldan", title: "Dr.", firstName: "Javier Omar", lastName: "Roldán", specialtyIds: ["orl"], schedule: block([2, 5], "09:00", "12:00"), slotMinutes: 20, privateFee: 36000 },
  {
    id: "rotondo", title: "Dr.", firstName: "Diego", lastName: "Rotondo", specialtyIds: ["odontologia"],
    schedule: block([1, 4], "15:00", "20:00"), slotMinutes: 30, privateFee: 30000,
    legacyNote: "Solo mensajes por Whatsapp 3515922453", legacyWhatsapp: "351 592-2453",
  },
  { id: "saliva", title: "Dr.", firstName: "Juan Marcelo", lastName: "Saliva", specialtyIds: ["orl"], schedule: block([3], "15:00", "19:00"), slotMinutes: 20, privateFee: 36000 },
  { id: "santo", title: "Dr.", firstName: "Rolando", lastName: "Santo", specialtyIds: ["urologia"], schedule: block([1], "09:00", "13:00"), slotMinutes: 20, privateFee: 38000 },
  {
    id: "serra", title: "Dra.", firstName: "María Fernanda", lastName: "Serra", specialtyIds: ["pediatria"],
    schedule: block([1, 2, 4, 5], "09:00", "12:00"), slotMinutes: 20, privateFee: 32000,
    rules: [{ kind: "first-visit-private" }, { kind: "walk-in-weekday", weekday: 3 }],
    note: "Los miércoles atiende solo sin turno.",
    legacyNote: "CONSULTA PRIMERA VEZ SE REALIZA DE FORMA PARTICULAR MIECOLES SOLO ATENCION SIN TURNO, RESTO DE LOS DÍAS CON TURNO Y SIN TURNO.",
  },
  {
    id: "skrie", title: "Dr.", firstName: "Víctor", lastName: "Skrie", specialtyIds: ["alergia"],
    schedule: block([1, 4], "16:30", "18:45"), slotMinutes: 15, privateFee: 38000,
    insuranceIds: ["particular", "axesa", "cpce", "met", "omint", "osapm", "osde", "swiss-medical"],
  },
  { id: "soler", title: "Dra.", firstName: "María Eugenia", lastName: "Soler", specialtyIds: ["dermatologia"], schedule: block([2, 5], "15:00", "19:00"), slotMinutes: 15, privateFee: 38000 },
  { id: "sosa", title: "Dra.", firstName: "Gabriela", lastName: "Sosa", specialtyIds: ["endocrinologia"], schedule: block([3], "09:00", "13:00"), slotMinutes: 20, privateFee: 36000 },
  {
    id: "zalazar", title: "Dra.", firstName: "María N.", lastName: "Zalazar", specialtyIds: ["ginecologia"], schedule: block([3, 5], "15:00", "19:00"), slotMinutes: 20, privateFee: 38000,
    note: "Especialista en niñez y adolescencia. Obstetricia de alto riesgo. Cirujana.",
  },
];

/** Subconjunto determinista de coberturas para cada profesional. */
function plansFor(index: number) {
  const count = 7 + (index % 9);
  const start = (index * 5) % MAIN_PLANS.length;
  const plans = Array.from({ length: count }, (_, i) => MAIN_PLANS[(start + i) % MAIN_PLANS.length]);
  return ["particular", ...new Set(plans)];
}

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
    insuranceIds: seed.insuranceIds ?? plansFor(index),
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
