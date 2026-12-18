import type { ScheduleBlock, Weekday } from "@/lib/api/types";
import type { AgendaCentro } from "./types";

/**
 * Cómo atiende cada profesional de Consultorios Médicos La Recta en el turnero.
 *
 * Fuente: el relevamiento del turnero anterior (LandaMed) del 25/11/2026, que
 * estaba en el primer commit de shifter-app. Las especialidades, las reglas y
 * los textos en rojo son los del sistema; los horarios, salvo el del Dr. Skrie,
 * son una estimación para la demo. La Dra. Bourdichon no es de la Recta y no
 * está.
 */

const bloque = (dias: Weekday[], desde: string, hasta: string): ScheduleBlock[] =>
  dias.map((weekday) => ({ weekday, from: desde, to: hasta }));

export const agendaRecta: AgendaCentro = {
  especialidades: [
    { id: "alergia", nombre: "Alergia e Inmunología", area: "adultos" },
    { id: "cardiologia", nombre: "Cardiología", area: "adultos" },
    { id: "cardiologia-infantil", nombre: "Cardiología Infantil", area: "pediatria" },
    { id: "clinica-medica", nombre: "Clínica Médica", area: "adultos" },
    { id: "dermatologia", nombre: "Dermatología", area: "estetica" },
    { id: "diabetologia", nombre: "Diabetología", area: "adultos" },
    { id: "endocrinologia", nombre: "Endocrinología Adultos", area: "adultos" },
    { id: "espirometria", nombre: "Espirometría", area: "estudios" },
    { id: "kinesio-respiratoria", nombre: "Fisioterapia y Kinesiología Respiratoria", area: "pediatria" },
    { id: "flebologia", nombre: "Flebología", area: "adultos" },
    { id: "fonoaudiologia", nombre: "Fonoaudiología", area: "salud-mental" },
    { id: "ginecologia", nombre: "Ginecología y Obstetricia", area: "adultos" },
    { id: "kinesiologia", nombre: "Kinesiología y Fisioterapia", area: "adultos" },
    { id: "laboratorio", nombre: "Laboratorio de Análisis Clínicos", area: "estudios" },
    { id: "mapeo", nombre: "Mapeo de Lunares", area: "estudios" },
    { id: "nefrologia-infantil", nombre: "Nefrología Infantil", area: "pediatria" },
    { id: "neumonologia", nombre: "Neumonología Adultos", area: "adultos" },
    { id: "neurologia-infantil", nombre: "Neurología Infantil", area: "pediatria" },
    { id: "nutricion", nombre: "Nutrición", area: "adultos" },
    { id: "obstetricia-puericultura", nombre: "Obstetricia, Puericultura y Doulas", area: "adultos" },
    { id: "odontologia", nombre: "Odontología Adultos", area: "odontologia" },
    { id: "odontopediatria", nombre: "Odontopediatría", area: "odontologia" },
    { id: "oftalmologia", nombre: "Oftalmología", area: "adultos" },
    { id: "oftalmologia-pediatrica", nombre: "Oftalmología Pediátrica", area: "pediatria" },
    { id: "orl", nombre: "Otorrinolaringología", area: "adultos" },
    { id: "orl-pediatrica", nombre: "Otorrinolaringología Pediátrica", area: "pediatria" },
    { id: "ortodoncia", nombre: "Ortodoncia", area: "odontologia" },
    { id: "pediatria", nombre: "Pediatría", area: "pediatria" },
    { id: "psicologia", nombre: "Psicología", area: "salud-mental" },
    { id: "psicopedagogia", nombre: "Psicopedagogía", area: "salud-mental" },
    { id: "psiquiatria", nombre: "Psiquiatría", area: "salud-mental" },
    { id: "traumatologia", nombre: "Traumatología", area: "adultos" },
    { id: "urologia", nombre: "Urología", area: "adultos" },
    { id: "vacunatorio", nombre: "Vacunatorio", area: "estudios" },
  ],
  demandaAlta: ["bilbao", "mapeo-lunares"],
  // Los teléfonos de las notas anteriores van enmascarados: son números reales y el repo es público.
  porProfesional: {
    andreotto: { especialidadIds: ["cardiologia-infantil"], horarios: bloque([1, 3], "15:00", "19:00"), duracion: 20 },
    ayup: { especialidadIds: ["clinica-medica"], horarios: bloque([2, 4], "09:00", "13:00"), duracion: 15 },
    azocar: { especialidadIds: ["psiquiatria"], horarios: bloque([3], "14:00", "19:20"), duracion: 40 },
    bazan: { especialidadIds: ["nefrologia-infantil"], horarios: bloque([5], "09:00", "12:00"), duracion: 30 },
    bean: { especialidadIds: ["cardiologia"], horarios: bloque([2], "15:00", "19:00"), duracion: 20 },
    bilbao: {
      especialidadIds: ["dermatologia"],
      horarios: [...bloque([2, 4], "09:00", "13:00"), ...bloque([1], "15:00", "19:00")],
      duracion: 15,
      reglas: [{ kind: "min-age", years: 18 }, { kind: "not-same-day-as", professionalId: "mapeo-lunares", onlyWithInsurance: true }],
      nota: "Para control de lunares, reservá Mapeo de lunares.",
      notaAnterior: "Solo ATIENDE mayores de 18. Para CONTROL DE LUNARES dirigirse a la opcion MAPEO DE LUNARES.",
    },
    carrica: { especialidadIds: ["orl"], horarios: bloque([1, 4], "16:00", "19:00"), duracion: 20 },
    "carrizo-martinez": { especialidadIds: ["kinesiologia"], horarios: bloque([1, 3, 5], "08:00", "12:30"), duracion: 45 },
    caruso: { especialidadIds: ["traumatologia"], horarios: bloque([2, 5], "15:00", "19:00"), duracion: 20 },
    commisso: { especialidadIds: ["orl-pediatrica"], horarios: bloque([3], "09:00", "12:00"), duracion: 20 },
    esterellas: {
      especialidadIds: ["fonoaudiologia"], horarios: bloque([2, 4], "14:00", "18:00"), duracion: 40,
      notaAnterior: "Consultas por mensajes de Whatsapp al 351 ••• ••11", whatsappAnterior: "351 •••-••11",
    },
    fili: {
      especialidadIds: ["odontopediatria", "ortodoncia"], horarios: bloque([1, 3], "14:00", "19:00"), duracion: 30,
      notaAnterior: "Solicitar turnos al ws 351 ••• ••36 (solo mensajes)", whatsappAnterior: "351 •••-••36",
    },
    fuentes: { especialidadIds: ["flebologia"], horarios: bloque([4], "15:00", "19:00"), duracion: 20 },
    grinblat: { especialidadIds: ["pediatria"], horarios: bloque([1, 3, 5], "09:00", "12:00"), duracion: 20 },
    indiveri: {
      especialidadIds: ["pediatria"], horarios: bloque([2, 4], "15:00", "19:00"), duracion: 20,
      reglas: [{ kind: "first-visit-private" }],
      notaAnterior: "CONSULTA PRIMERA VEZ SE REALIZA DE FORMA PARTICULAR",
    },
    laboratorio: {
      especialidadIds: ["laboratorio"], horarios: bloque([1, 2, 3, 4, 5], "08:00", "10:00"), duracion: 10,
      nota: "Por orden de llegada, de lunes a viernes de 8 a 10 h. Dra. Carolina Ocaño y Dr. Adrián Corti.",
      notaAnterior: "Se atiende por orden de llegada de L a V de 8 a 10 h. Dra. Ocano Carolina - Dr. Corti Adrian",
    },
    lahoz: { especialidadIds: ["oftalmologia", "oftalmologia-pediatrica"], horarios: bloque([1, 4], "09:00", "13:00"), duracion: 15 },
    lazo: { especialidadIds: ["clinica-medica"], horarios: bloque([1, 3, 5], "14:00", "18:00"), duracion: 15 },
    leiva: { especialidadIds: ["neumonologia", "espirometria"], horarios: bloque([2], "09:00", "13:00"), duracion: 20 },
    linzoain: {
      especialidadIds: ["neurologia-infantil"], horarios: bloque([3], "15:00", "19:00"), duracion: 30,
      reglas: [{ kind: "max-age-for-insurance", insuranceId: "omint", years: 15 }],
      notaAnterior: "POR OMINT SOLO SE ATIENDEN MENORES DE 15 AÑOS",
    },
    liotta: {
      especialidadIds: ["ginecologia"], horarios: bloque([1, 4], "15:00", "19:00"), duracion: 20,
      nota: "Especialista en embarazo de alto riesgo, menopausia y climaterio.",
    },
    luna: {
      especialidadIds: ["psicologia"], horarios: bloque([2, 4], "14:00", "20:00"), duracion: 45,
      reglas: [{ kind: "new-patients-from", date: "2026-12-01" }],
      notaAnterior: "Cualquier cambio o consulta me informan al 351 ••• ••51 PACIENTES NUEVOS AGENDARSE A PARTIR DE DICIEMBRE",
      whatsappAnterior: "351 •••-••51",
    },
    "mapeo-lunares": {
      especialidadIds: ["mapeo"], horarios: bloque([3, 5], "09:00", "13:00"), duracion: 30,
      reglas: [{ kind: "not-same-day-as", professionalId: "bilbao", onlyWithInsurance: true }],
      nota: "Mapeo corporal total con dermatoscopía digital.",
      notaAnterior: "NO PUEDEN REALIZARSE CONSULTAS DERMATOLÓGICAS EL MISMO DÍA QUE EL MAPEO DE LUNARES SI ES POR OBRA SOCIAL, DEBEN SER DÍAS DISTINTOS.",
    },
    marchena: {
      especialidadIds: ["nutricion"], horarios: bloque([4], "16:00", "19:00"), duracion: 30,
      notaAnterior: "Para solicitar turnos DIAS JUEVES de 16 a 19hs, enviar mensaje por WhatsApp al telefono: 351 ••• ••55",
      whatsappAnterior: "351 •••-••55",
    },
    marechal: { especialidadIds: ["dermatologia"], horarios: bloque([1, 3], "15:00", "19:00"), duracion: 15 },
    martinez: {
      especialidadIds: ["vacunatorio"], horarios: bloque([1, 2, 3, 4, 5], "09:00", "12:00"), duracion: 10,
      nota: "Vacunatorio por orden de llegada, de lunes a viernes de 9 a 12 h.",
      notaAnterior: "ATENCION POR ORDEN DE LLEGADA. TEL: (351) ••• ••04", whatsappAnterior: "351 •••-••04",
    },
    melchior: { especialidadIds: ["obstetricia-puericultura"], horarios: bloque([5], "10:00", "14:00"), duracion: 45 },
    montes: { especialidadIds: ["cardiologia"], horarios: bloque([4], "09:00", "13:00"), duracion: 20 },
    moreno: {
      especialidadIds: ["pediatria"], horarios: bloque([2, 3], "16:00", "19:00"), duracion: 20,
      reglas: [{ kind: "copay", insuranceId: "apross", percent: 50 }],
      notaAnterior: "EL DR. MORENO DARDO NO ATIENDE APROSS PERO PRESENTANDO LA CRED ABONA EL 50% DE LA CONSULTA",
    },
    obregon: { especialidadIds: ["kinesio-respiratoria"], horarios: bloque([1, 3, 5], "15:00", "19:00"), duracion: 30 },
    ortiz: { especialidadIds: ["diabetologia"], horarios: bloque([2], "14:00", "18:00"), duracion: 20 },
    peralta: { especialidadIds: ["nutricion"], horarios: bloque([1, 3], "09:00", "13:00"), duracion: 30 },
    "pereyra-funes": {
      especialidadIds: ["psicopedagogia"], horarios: bloque([2, 4], "15:00", "19:30"), duracion: 45,
      reglas: [{ kind: "first-session-adult-only" }, { kind: "first-visit-private" }],
      notaAnterior: "LES RECORDAMOS QUE LA PRIMERA SESION ES SOLO PARA EL ADULTO RESPONSABLE Y SE ABONA DE MANERA PARTICULAR",
    },
    roldan: { especialidadIds: ["orl"], horarios: bloque([2, 5], "09:00", "12:00"), duracion: 20 },
    rotondo: {
      especialidadIds: ["odontologia"], horarios: bloque([1, 4], "15:00", "20:00"), duracion: 30,
      notaAnterior: "Solo mensajes por Whatsapp 351 ••• ••53", whatsappAnterior: "351 •••-••53",
    },
    saliva: { especialidadIds: ["orl"], horarios: bloque([3], "15:00", "19:00"), duracion: 20 },
    santo: { especialidadIds: ["urologia"], horarios: bloque([1], "09:00", "13:00"), duracion: 20 },
    serra: {
      especialidadIds: ["pediatria"], horarios: bloque([1, 2, 4, 5], "09:00", "12:00"), duracion: 20,
      reglas: [{ kind: "first-visit-private" }, { kind: "walk-in-weekday", weekday: 3 }],
      nota: "Los miércoles atiende solo sin turno.",
      notaAnterior: "CONSULTA PRIMERA VEZ SE REALIZA DE FORMA PARTICULAR MIECOLES SOLO ATENCION SIN TURNO, RESTO DE LOS DÍAS CON TURNO Y SIN TURNO.",
    },
    skrie: { especialidadIds: ["alergia"], horarios: bloque([1, 4], "16:30", "18:45"), duracion: 15 },
    soler: { especialidadIds: ["dermatologia"], horarios: bloque([2, 5], "15:00", "19:00"), duracion: 15 },
    sosa: { especialidadIds: ["endocrinologia"], horarios: bloque([3], "09:00", "13:00"), duracion: 20 },
    salomon: { especialidadIds: ["dermatologia"], horarios: bloque([4], "14:00", "18:00"), duracion: 15 },
    zalazar: {
      especialidadIds: ["ginecologia"], horarios: bloque([3, 5], "15:00", "19:00"), duracion: 20,
      nota: "Especialista en niñez y adolescencia. Obstetricia de alto riesgo. Cirujana.",
    },
  },
  nombresAnteriores: {
    "swiss-medical": ["SWISS MEDICAL S.A."],
    omint: ["OMINT SA DE SERV", "OMINT CONSOLIDAR SALUD"],
    galeno: ["GALENO ARGENTINA"],
    medife: ["MEDIFE ASOCI"],
    sancor: ["ASOCIACION MUTUAL SANCOR"],
    prevencion: ["PREVENCION SALUD S.A."],
    avalian: ["AVALIAN SALUD Y BIENESTAR COOPERATIVA LTDA."],
    premed: ["PREMED", "PREMED S.A."],
    nobis: ["NOBIS SA"],
    "hospital-privado": ["HOSPITAL PRIVADO CEN"],
    gea: ["GEA S.A."],
    dimsa: ["DIMSA S.A."],
    gilsa: ["GILSA SRL"],
    nativus: ["NATIVUS S.R.L"],
    sanarte: ["SANARTE S.R.L."],
    arsa: ["ADMINISTRACION DE RECURSOS PARA LA ", "ADMINISTRACION DE RECURSOS PARA LA "],
    ospes: ["O.S.P.E.S.", "O.S.P.E.S."],
    surrbac: ["SURRBAC-OSSURRBAC"],
    "caja-abogados": ["CAJA DE ABOGAFOS"],
    bancor: ["BCO CBA"],
    "mutual-25-junio": ["MUTUAL FEDERADA 25 DE JUNIO SOCIEDA"],
  },
};
