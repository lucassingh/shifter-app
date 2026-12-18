import { agendaRecta } from "./recta-agenda";
import type { Cobertura, CoberturaTipo, Consultorio, CentroSeed, ProfesionalCentro, ServicioCentro } from "./types";

/**
 * Consultorios Médicos La Recta (Córdoba), primer centro de Nodo Salud.
 *
 * Fuente de la cartilla: la lista que pasó el equipo del centro el 17/12/2026
 * (docs/comercial/nueva-propuesta-final, "Flujo del paciente"): 43 profesionales
 * en 16 especialidades, más los servicios de mapeo de lunares y laboratorio.
 * Los avisos son las reglas que ya usa el turnero actual (LandaMed).
 *
 * Son DATOS DE DEMO: los honorarios particulares, los consultorios y la mayoría
 * de las coberturas por profesional son estimados. Solo las coberturas del
 * Dr. Bilbao, el Dr. Skrie y el mapeo de lunares son las reales.
 */

const c = (id: string, nombre: string, tipo: CoberturaTipo): Cobertura => ({ id, nombre, tipo });

const coberturas: Cobertura[] = [
  c("particular", "Particular", "particular"),
  c("osde", "OSDE", "prepaga"),
  c("swiss-medical", "Swiss Medical", "prepaga"),
  c("omint", "Omint", "prepaga"),
  c("galeno", "Galeno", "prepaga"),
  c("medife", "Medifé", "prepaga"),
  c("sancor", "Sancor Salud", "prepaga"),
  c("prevencion", "Prevención Salud", "prepaga"),
  c("avalian", "Avalian", "prepaga"),
  c("jerarquicos", "Jerárquicos Salud", "prepaga"),
  c("met", "MET Medicina Privada", "prepaga"),
  c("premed", "Premed", "prepaga"),
  c("premedical", "Premedical", "prepaga"),
  c("medicus", "Medicus", "prepaga"),
  c("nobis", "Nobis", "prepaga"),
  c("sume", "Sume Salud", "prepaga"),
  c("parque-salud", "Parque Salud", "prepaga"),
  c("hospital-privado", "Hospital Privado Centro Médico", "prepaga"),
  c("docthos", "Docthos", "prepaga"),
  c("amma", "Amma Salud", "prepaga"),
  c("unimed", "Unimed", "prepaga"),
  c("axesa", "Axesa", "prepaga"),
  c("gea", "GEA", "prepaga"),
  c("dimsa", "DIMSA", "prepaga"),
  c("gilsa", "Gilsa", "prepaga"),
  c("nativus", "Nativus", "prepaga"),
  c("sanarte", "Sanarte", "prepaga"),
  c("crs", "CRS Prestadores de Salud", "prepaga"),
  c("apross", "Apross", "obra-social"),
  c("pami", "PAMI", "obra-social"),
  c("iosfa", "IOSFA", "obra-social"),
  c("daspu", "DASPU", "obra-social"),
  c("dasuten", "DASUTEN", "obra-social"),
  c("arsa", "Administración de Recursos para la Salud", "obra-social"),
  c("ospes", "OSPES", "obra-social"),
  c("osadef", "OSADEF", "obra-social"),
  c("osalara", "OSALARA", "obra-social"),
  c("osapm", "OSAPM", "obra-social"),
  c("osccptac", "OSCCPTAC", "obra-social"),
  c("osfatun", "OSFATUN", "obra-social"),
  c("ositac", "OSITAC", "obra-social"),
  c("osmata", "OSMATA", "obra-social"),
  c("ospacarp", "OSPACARP", "obra-social"),
  c("ospe", "OSPE", "obra-social"),
  c("ospegap", "OSPEGAP", "obra-social"),
  c("ospejtap", "OSPEJTAP", "obra-social"),
  c("ospia", "OSPIA", "obra-social"),
  c("ospoce", "OSPOCE", "obra-social"),
  c("asimra", "ASIMRA", "obra-social"),
  c("smata", "SMATA", "obra-social"),
  c("sadaic", "SADAIC", "obra-social"),
  c("surrbac", "SURRBAC", "obra-social"),
  c("choferes", "Choferes y Camioneros", "obra-social"),
  c("caja-abogados", "Caja de Abogados", "obra-social"),
  c("cpce", "CPCE", "obra-social"),
  c("bancor", "Banco de Córdoba", "obra-social"),
  c("andar", "Andar", "mutual"),
  c("amur", "AMUR", "mutual"),
  c("mutual-25-junio", "Mutual Federada 25 de Junio", "mutual"),
  c("hercules", "Hércules", "mutual"),
  c("luis-pasteur", "Luis Pasteur", "mutual"),
  c("mys", "M y S", "mutual"),
  c("poeta-lugones", "Poeta Lugones", "mutual"),
  c("ras", "RAS", "mutual"),
  c("scis", "SCIS", "mutual"),
  c("sipssa", "SIPSSA", "mutual"),
];

/** Coberturas más frecuentes: se reparten entre los profesionales de la demo. */
const PRINCIPALES = [
  "osde", "swiss-medical", "omint", "galeno", "medife", "sancor", "prevencion", "avalian",
  "jerarquicos", "met", "premed", "apross", "daspu", "iosfa", "axesa", "cpce", "osapm",
  "nobis", "sume", "hospital-privado", "pami", "medicus", "ospe", "caja-abogados",
];

/** Subconjunto estable de coberturas para cada profesional (demo). */
function coberturasDemo(indice: number) {
  const cantidad = 7 + (indice % 9);
  const desde = (indice * 5) % PRINCIPALES.length;
  const elegidas = Array.from({ length: cantidad }, (_, i) => PRINCIPALES[(desde + i) % PRINCIPALES.length]);
  return ["particular", ...new Set(elegidas)];
}

const consultorios: Consultorio[] = Array.from({ length: 12 }, (_, i) => ({
  id: `c${i + 1}`,
  nombre: `Consultorio ${i + 1}`,
  piso: i < 6 ? "Planta baja" : "Primer piso",
}));

type P = Omit<ProfesionalCentro, "consultorioId" | "coberturaIds" | "modalidad" | "avisos"> &
  Partial<Pick<ProfesionalCentro, "coberturaIds" | "modalidad" | "avisos">>;

const lista: P[] = [
  // Clínica médica
  { id: "ayup", titulo: "Dr.", nombre: "Fabián", apellido: "Ayup", areaId: "clinica-medica", especialidad: "Clínica médica", honorarioParticular: 32000 },
  { id: "lazo", titulo: "Dra.", nombre: "Gabriela", apellido: "Lazo", areaId: "clinica-medica", especialidad: "Clínica médica", honorarioParticular: 32000 },
  // Pediatría y especialidades infantiles
  { id: "andreotto", titulo: "Dr.", nombre: "Carlos", apellido: "Andreotto", areaId: "pediatria", especialidad: "Cardiología infantil", honorarioParticular: 38000 },
  { id: "bazan", titulo: "Dra.", nombre: "Marta", apellido: "Bazán", areaId: "pediatria", especialidad: "Nefrología infantil", honorarioParticular: 38000 },
  { id: "linzoain", titulo: "Dr.", nombre: "Javier", apellido: "Linzoain", areaId: "pediatria", especialidad: "Neurología infantil", honorarioParticular: 40000, avisos: ["Por Omint, solo menores de 15 años"] },
  { id: "commisso", titulo: "Dra.", nombre: "Sofía", apellido: "Commisso", areaId: "pediatria", especialidad: "Otorrinolaringología pediátrica", honorarioParticular: 36000 },
  { id: "grinblat", titulo: "Dr.", nombre: "Víctor", apellido: "Grinblat", areaId: "pediatria", especialidad: "Pediatría", honorarioParticular: 32000 },
  { id: "indiveri", titulo: "Dr.", nombre: "Daniel", apellido: "Indiveri", areaId: "pediatria", especialidad: "Pediatría", honorarioParticular: 32000, avisos: ["La primera consulta es particular"] },
  { id: "moreno", titulo: "Dr.", nombre: "Dardo", apellido: "Moreno", areaId: "pediatria", especialidad: "Pediatría", honorarioParticular: 32000, avisos: ["Apross: con la credencial abonás el 50 % de la consulta"] },
  { id: "serra", titulo: "Dra.", nombre: "María Fernanda", apellido: "Serra", areaId: "pediatria", especialidad: "Pediatría", honorarioParticular: 32000, avisos: ["La primera consulta es particular", "Los miércoles atiende sin turno"] },
  // Cardiología y flebología
  { id: "bean", titulo: "Dra.", nombre: "Lorena", apellido: "Bean", areaId: "cardiologia", especialidad: "Cardiología", honorarioParticular: 38000 },
  { id: "montes", titulo: "Dr.", nombre: "Diego", apellido: "Montes", areaId: "cardiologia", especialidad: "Cardiología", honorarioParticular: 38000 },
  { id: "fuentes", titulo: "Dr.", nombre: "Claudio", apellido: "Fuentes", areaId: "cardiologia", especialidad: "Flebología", honorarioParticular: 38000 },
  // Dermatología
  {
    id: "bilbao", titulo: "Dr.", nombre: "Fernando", apellido: "Bilbao", areaId: "dermatologia", especialidad: "Dermatología", honorarioParticular: 40000,
    coberturaIds: ["particular", "osde", "omint", "swiss-medical"],
    avisos: ["Solo mayores de 18 años", "Para control de lunares, reservá Mapeo de lunares"],
  },
  { id: "marechal", titulo: "Dra.", nombre: "Flavia", apellido: "Marechal", areaId: "dermatologia", especialidad: "Dermatología", honorarioParticular: 38000 },
  { id: "salomon", titulo: "Dra.", nombre: "Esperanza", apellido: "Salomón", areaId: "dermatologia", especialidad: "Dermatología", honorarioParticular: 38000, avisos: ["Atiende desde los 14 años"] },
  { id: "soler", titulo: "Dra.", nombre: "María Eugenia", apellido: "Soler", areaId: "dermatologia", especialidad: "Dermatología", honorarioParticular: 38000 },
  // Otorrinolaringología
  { id: "carrica", titulo: "Dra.", nombre: "Fernanda", apellido: "Carrica", areaId: "orl", especialidad: "Otorrinolaringología", honorarioParticular: 36000 },
  { id: "roldan", titulo: "Dr.", nombre: "Javier Omar", apellido: "Roldán", areaId: "orl", especialidad: "Otorrinolaringología", honorarioParticular: 36000 },
  { id: "saliva", titulo: "Dr.", nombre: "Juan Marcelo", apellido: "Saliva", areaId: "orl", especialidad: "Otorrinolaringología", honorarioParticular: 36000 },
  // Odontología
  { id: "fili", titulo: "Dra.", nombre: "Mariela", apellido: "Fili", areaId: "odontologia", especialidad: "Odontopediatría y ortodoncia", honorarioParticular: 30000 },
  { id: "rotondo", titulo: "Dr.", nombre: "Diego", apellido: "Rotondo", areaId: "odontologia", especialidad: "Odontología adultos", honorarioParticular: 30000 },
  // Ginecología y obstetricia
  { id: "liotta", titulo: "Dr.", nombre: "Ignacio", apellido: "Liotta", areaId: "ginecologia", especialidad: "Ginecología y obstetricia", honorarioParticular: 38000, perfil: "Embarazo de alto riesgo, menopausia y climaterio." },
  { id: "zalazar", titulo: "Dra.", nombre: "María N.", apellido: "Zalazar", areaId: "ginecologia", especialidad: "Ginecología y obstetricia", honorarioParticular: 38000, perfil: "Niñez y adolescencia. Obstetricia de alto riesgo." },
  { id: "melchior", titulo: "Dra.", nombre: "Agustina", apellido: "Melchior", areaId: "ginecologia", especialidad: "Obstetricia, puericultura y doulas", honorarioParticular: 30000 },
  // Oftalmología
  { id: "lahoz", titulo: "Dra.", nombre: "María José", apellido: "Lahoz", areaId: "oftalmologia", especialidad: "Oftalmología adultos y pediátrica", honorarioParticular: 36000 },
  // Traumatología
  { id: "caruso", titulo: "Dr.", nombre: "Nicolás", apellido: "Caruso", areaId: "traumatologia", especialidad: "Traumatología", honorarioParticular: 38000 },
  // Urología
  { id: "santo", titulo: "Dr.", nombre: "Rolando", apellido: "Santo", areaId: "urologia", especialidad: "Urología", honorarioParticular: 38000 },
  // Neumonología y alergia
  { id: "leiva", titulo: "Dr.", nombre: "Jorge", apellido: "Leiva", areaId: "neumonologia", especialidad: "Neumonología adultos y espirometría", honorarioParticular: 38000 },
  {
    id: "skrie", titulo: "Dr.", nombre: "Víctor", apellido: "Skrie", areaId: "neumonologia", especialidad: "Alergia e inmunología", honorarioParticular: 38000,
    coberturaIds: ["particular", "axesa", "cpce", "met", "omint", "osapm", "osde", "swiss-medical"],
  },
  // Endocrinología y diabetes
  { id: "sosa", titulo: "Dra.", nombre: "Gabriela", apellido: "Sosa", areaId: "endocrinologia", especialidad: "Endocrinología adultos", honorarioParticular: 36000 },
  { id: "ortiz", titulo: "Dra.", nombre: "Guiliana Soledad", apellido: "Ortiz", areaId: "endocrinologia", especialidad: "Diabetología", honorarioParticular: 36000 },
  // Salud mental
  { id: "azocar", titulo: "Dr.", nombre: "Santiago Joaquín", apellido: "Azócar", areaId: "salud-mental", especialidad: "Psiquiatría", honorarioParticular: 45000 },
  { id: "luna", titulo: "Lic.", nombre: "María Belén", apellido: "Luna", areaId: "salud-mental", especialidad: "Psicología", honorarioParticular: 28000 },
  { id: "pereyra-funes", titulo: "Lic.", nombre: "María Soledad", apellido: "Pereyra Funes", areaId: "salud-mental", especialidad: "Psicopedagogía", honorarioParticular: 26000, avisos: ["La primera sesión es solo con el adulto responsable y es particular"] },
  // Nutrición
  { id: "marchena", titulo: "Lic.", nombre: "María Daniela", apellido: "Marchena", areaId: "nutricion", especialidad: "Nutrición", honorarioParticular: 24000 },
  { id: "peralta", titulo: "Lic.", nombre: "Carolina", apellido: "Peralta", areaId: "nutricion", especialidad: "Nutrición", honorarioParticular: 24000 },
  // Kinesiología, fisioterapia y fonoaudiología
  { id: "carrizo-martinez", titulo: "Lic.", nombre: "Lautaro", apellido: "Carrizo Martínez", areaId: "kinesiologia", especialidad: "Kinesiología y fisioterapia", honorarioParticular: 22000 },
  { id: "obregon", titulo: "Lic.", nombre: "Ricardo", apellido: "Obregón", areaId: "kinesiologia", especialidad: "Fisioterapia y kinesiología respiratoria", honorarioParticular: 22000 },
  { id: "esterellas", titulo: "Lic.", nombre: "Carolina", apellido: "Esterellas", areaId: "kinesiologia", especialidad: "Fonoaudiología", honorarioParticular: 26000 },
  // Vacunatorio
  {
    id: "martinez", titulo: "Lic.", nombre: "Lorena", apellido: "Martínez", areaId: "vacunatorio-laboratorio", especialidad: "Vacunatorio", honorarioParticular: null,
    modalidad: "orden-de-llegada", avisos: ["Por orden de llegada, de lunes a viernes de 9 a 12 h"],
  },
];

const profesionales: ProfesionalCentro[] = lista.map((p, i) => ({
  ...p,
  consultorioId: consultorios[i % consultorios.length].id,
  modalidad: p.modalidad ?? "turno-online",
  coberturaIds: p.coberturaIds ?? coberturasDemo(i),
  avisos: p.avisos ?? [],
}));

const servicios: ServicioCentro[] = [
  {
    id: "mapeo-lunares",
    nombre: "Mapeo de lunares",
    areaId: "dermatologia",
    consultorioId: "c7",
    modalidad: "turno-online",
    coberturaIds: ["particular", "osde", "omint", "swiss-medical"],
    honorarioParticular: 85000,
    descripcion: "Mapeo corporal total con dermatoscopía digital.",
    avisos: ["Por obra social, no puede ser el mismo día que una consulta dermatológica"],
    integrantes: [],
  },
  {
    id: "laboratorio",
    nombre: "Laboratorio de análisis clínicos",
    areaId: "vacunatorio-laboratorio",
    consultorioId: "c1",
    modalidad: "orden-de-llegada",
    coberturaIds: ["particular", ...PRINCIPALES],
    honorarioParticular: null,
    descripcion: "Extracciones y análisis clínicos.",
    avisos: ["Por orden de llegada, de lunes a viernes de 8 a 10 h"],
    integrantes: ["Dra. Carolina Ocaño", "Dr. Adrián Corti"],
  },
];

export const conRecta: CentroSeed = {
  id: "recta",
  slug: "nodo-recta",
  nombre: "Consultorios Médicos La Recta",
  ciudad: "Córdoba",
  direccion: "Av. Recta Martinoli, Córdoba",
  whatsapp: "+54 9 3516 20-7090",
  estado: "activo",
  publicado: true,
  datosDeDemo: true,
  alta: "2026-12-18",
  cuota: { estado: "al-dia", fecha: "2027-01-10" },
  marca: {
    color: "#0E7A63",
    deep: "#0A4C3F",
    ink: "#0A3A30",
    accent: "#2CC4A0",
    tint: "#E4F6F0",
    logo: "/centros/recta/logo.svg",
    logoReverso: "/centros/recta/logo-reverso.svg",
    isotipo: "/centros/recta/isotipo.svg",
    favicon: "/centros/recta/favicon.svg",
    colorOscuro: "#5DDBB9",
    // Manual de marca de La Recta: Fraunces para títulos, Figtree para el resto.
    tipografia: "fraunces-figtree",
    // El pie va en verde noche (manual, 06 · Color).
    pie: { fondo: "#0A2A22", linea: "#1A4337", texto: "#E6F3EE", suave: "#A7C5BB" },
    portada: {
      src: "/centros/recta/fotos/pasillo-clinica.jpg",
      alt: "Sala de espera luminosa, con plantas y sillones verdes (foto ilustrativa)",
    },
  },
  bienvenida: {
    titulo: "Tus profesionales de siempre, ahora con turno online.",
    bajada:
      "Elegí especialidad, profesional y cobertura, y reservá en un par de minutos. Te confirmamos por WhatsApp y el día del turno te anunciás en recepción, como siempre.",
  },
  areas: [
    { id: "clinica-medica", nombre: "Clínica médica", icono: "clinica", resumen: "Controles, chequeos y la primera consulta cuando no sabés por dónde empezar." },
    { id: "pediatria", nombre: "Pediatría y especialidades infantiles", icono: "pediatria", resumen: "Pediatras y especialistas en cardiología, nefrología, neurología y ORL infantil." },
    { id: "cardiologia", nombre: "Cardiología y flebología", icono: "cardiologia", resumen: "Corazón y circulación, con consulta y seguimiento." },
    { id: "dermatologia", nombre: "Dermatología", icono: "dermatologia", resumen: "Consulta dermatológica y mapeo de lunares con dermatoscopía digital." },
    { id: "orl", nombre: "Otorrinolaringología", icono: "orl", resumen: "Oído, nariz y garganta, para adultos y chicos." },
    { id: "odontologia", nombre: "Odontología", icono: "odontologia", resumen: "Odontología de adultos, odontopediatría y ortodoncia." },
    { id: "ginecologia", nombre: "Ginecología y obstetricia", icono: "ginecologia", resumen: "Ginecología, embarazo, puericultura y acompañamiento de doulas." },
    { id: "oftalmologia", nombre: "Oftalmología", icono: "oftalmologia", resumen: "Control visual de adultos y chicos." },
    { id: "traumatologia", nombre: "Traumatología", icono: "traumatologia", resumen: "Huesos, articulaciones y lesiones." },
    { id: "urologia", nombre: "Urología", icono: "urologia", resumen: "Consulta urológica de adultos." },
    { id: "neumonologia", nombre: "Neumonología y alergia", icono: "neumonologia", resumen: "Pulmones, espirometría, alergias e inmunología." },
    { id: "endocrinologia", nombre: "Endocrinología y diabetes", icono: "endocrinologia", resumen: "Tiroides, metabolismo y seguimiento de la diabetes." },
    { id: "salud-mental", nombre: "Salud mental", icono: "salud-mental", resumen: "Psiquiatría, psicología y psicopedagogía." },
    { id: "nutricion", nombre: "Nutrición", icono: "nutricion", resumen: "Planes de alimentación y seguimiento." },
    { id: "kinesiologia", nombre: "Kinesiología, fisioterapia y fonoaudiología", icono: "kinesiologia", resumen: "Rehabilitación, kinesiología respiratoria y fonoaudiología." },
    { id: "vacunatorio-laboratorio", nombre: "Vacunatorio y laboratorio", icono: "vacunatorio", resumen: "Vacunas y análisis clínicos, por orden de llegada." },
  ],
  consultorios,
  profesionales,
  servicios,
  coberturas,
  agenda: agendaRecta,
};
