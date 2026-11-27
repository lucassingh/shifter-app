import type { Conversation, ChatMessage, Professional, WaitlistEntry } from "@/lib/api/types";
import { addDays, weekdayOf } from "@/lib/dates";
import type { Random } from "./people";

/**
 * Conversaciones de WhatsApp y lista de espera de la demo. La primera es la
 * consulta real de Francisco del 23/10, resuelta como la resolvería el
 * asistente: en 2 minutos y con el turno reservado en el mismo chat.
 */

const DAY_NAMES = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

/** "jue 27/11" */
export function chatDate(date: string) {
  const [, month, day] = date.split("-");
  return `${DAY_NAMES[weekdayOf(date)]} ${Number(day)}/${Number(month)}`;
}

/** Primera fecha desde `today + minAhead` en que atiende el profesional. */
export function nextWorkingDate(professional: Professional, today: string, minAhead = 1) {
  const weekdays = new Set(professional.schedule.map((item) => item.weekday));
  for (let offset = minAhead; offset < minAhead + 21; offset++) {
    const date = addDays(today, offset);
    if (weekdays.has(weekdayOf(date))) return date;
  }
  return addDays(today, minAhead);
}

type Builder = {
  today: string;
  nowMs: number;
  professionals: Professional[];
};

function timeline(nowMs: number) {
  let counter = 0;
  return (minutesAgo: number, author: ChatMessage["author"], text: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
    id: `m-${++counter}`,
    author,
    text,
    at: new Date(nowMs - minutesAgo * 60_000).toISOString(),
    ...extra,
  });
}

export function buildConversations({ today, nowMs, professionals }: Builder): Conversation[] {
  const pro = (id: string) => professionals.find((item) => item.id === id) as Professional;
  const msg = timeline(nowMs);
  const bilbaoDay = nextWorkingDate(pro("bilbao"), today, 2);
  const bilbaoAlt = nextWorkingDate(pro("bilbao"), addDays(bilbaoDay, 1), 0);
  const mapeoDay = nextWorkingDate(pro("mapeo-lunares"), today, 3);
  const grinblatDay = nextWorkingDate(pro("grinblat"), today, 1);
  const lunaDay = nextWorkingDate(pro("luna"), "2026-12-01", 0);
  const at = (minutes: number) => new Date(nowMs - minutes * 60_000).toISOString();

  const conversations: Conversation[] = [
    {
      id: "c-francisco",
      patientName: "Francisco Ledesma",
      phone: "351 811-4420",
      patientId: "p-francisco",
      status: "resolved",
      topic: "Turno con el Dr. Bilbao",
      unread: 0,
      lastMessageAt: at(46),
      firstResponseSeconds: 4,
      messages: [
        msg(49, "patient", "Hola! Buenas tardes. Quería saber si el Dr recibe Swiss Medical o Prevención Salud"),
        msg(48.9, "assistant", "¡Hola Francisco! 👋 Soy el asistente de Bilbao + Bourdichon. El Dr. Fernando Bilbao atiende por OSDE, Omint y Swiss Medical; Prevención Salud no está entre sus coberturas. La consulta particular es de $40.000 (efectivo o transferencia). ¿Te busco un turno por Swiss Medical?"),
        msg(48.2, "patient", "Sí! Podré sacar un turno para estos días?"),
        msg(48.1, "assistant", "Estos son los próximos turnos con el Dr. Bilbao:", {
          options: [`${chatDate(bilbaoDay)} · 10:15`, `${chatDate(bilbaoDay)} · 11:45`, `${chatDate(bilbaoAlt)} · 16:30`, "Ver más días"],
        }),
        msg(47.6, "patient", `${chatDate(bilbaoDay)} · 10:15`),
        msg(47.5, "assistant", "Perfecto. Para reservarlo necesito tu DNI y tu fecha de nacimiento (el Dr. atiende a mayores de 18)."),
        msg(46.8, "patient", "40.123.456 · 14/03/1997"),
        msg(46.7, "assistant", `Listo, Francisco ✅ Te reservé el ${chatDate(bilbaoDay)} a las 10:15 con el Dr. Fernando Bilbao (Dermatología), por Swiss Medical. Consultorios de la Recta. El día anterior te escribo para que confirmes. Si necesitás cancelar, respondé CANCELAR.`, {
          action: { kind: "booked", label: `Turno reservado · ${chatDate(bilbaoDay)} 10:15` },
        }),
      ],
    },
    {
      id: "c-carolina",
      patientName: "Carolina Vélez",
      phone: "351 455-1290",
      status: "needs-human",
      topic: "Consulta por bótox",
      unread: 2,
      lastMessageAt: at(6),
      firstResponseSeconds: 3,
      messages: [
        msg(12, "patient", "Hola, cuánto sale el botox y cuántas sesiones hacen falta?"),
        msg(11.9, "assistant", "¡Hola Carolina! La toxina botulínica la indica y aplica la Dra. Mercedes Bourdichon. El valor depende de las zonas a tratar y se define en una consulta de evaluación ($60.000, que se descuenta si hacés el tratamiento). En general es una sesión y un control a los 15 días. ¿Querés que te reserve la consulta?"),
        msg(7, "patient", "Me podrían mandar fotos de resultados de otras pacientes?"),
        msg(6.9, "assistant", "Esa consulta la responde mejor el equipo de la Dra. Bourdichon. Ya le pasé tu mensaje a recepción: te escriben por acá en breve. 🙌", {
          action: { kind: "handoff", label: "Derivado a recepción" },
        }),
        msg(6, "patient", "Dale, gracias!"),
      ],
    },
    {
      id: "c-agustin",
      patientName: "Agustín Romero",
      phone: "351 702-3381",
      status: "resolved",
      topic: "Pediatría para mañana",
      unread: 0,
      lastMessageAt: at(60 * 13 + 10),
      firstResponseSeconds: 5,
      messages: [
        msg(60 * 13 + 14, "patient", "Hola, perdón la hora. Hay turno con pediatra mañana? Mi hijo tiene fiebre desde hoy"),
        msg(60 * 13 + 13.9, "assistant", "¡Hola Agustín! Lamento que esté con fiebre. Si tiene dificultad para respirar, decaimiento marcado o fiebre muy alta que no baja, consultá a una guardia. Para mañana tengo estos turnos de Pediatría:", {
          options: [`Dr. Víctor Grinblat · ${chatDate(grinblatDay)} 09:40`, `Dr. Víctor Grinblat · ${chatDate(grinblatDay)} 11:00`, "Otro día"],
        }),
        msg(60 * 13 + 12, "patient", `Dr. Víctor Grinblat · ${chatDate(grinblatDay)} 09:40`),
        msg(60 * 13 + 11.9, "assistant", `Reservado ✅ ${chatDate(grinblatDay)} a las 09:40 con el Dr. Víctor Grinblat, por Apross. Llevá la credencial y el DNI del nene. ¡Que se mejore!`, {
          action: { kind: "booked", label: `Turno reservado · ${chatDate(grinblatDay)} 09:40` },
        }),
        msg(60 * 13 + 10, "patient", "Mil gracias!!"),
      ],
    },
    {
      id: "c-martin",
      patientName: "Martín Gutiérrez",
      phone: "351 633-0918",
      status: "resolved",
      topic: "Cancelación por recordatorio",
      unread: 0,
      lastMessageAt: at(95),
      firstResponseSeconds: 2,
      messages: [
        msg(140, "assistant", `Hola Martín 👋 Te recordamos tu turno de mañana a las 09:30 con el Dr. Fernando Bilbao. ¿Confirmás tu asistencia?`, {
          options: ["Confirmo", "Necesito cambiarlo", "Cancelar"],
        }),
        msg(97, "patient", "Necesito cambiarlo, me surgió algo en el trabajo"),
        msg(96.9, "assistant", `Sin problema. Liberé tu turno de mañana y te dejo estas opciones:`, {
          options: [`${chatDate(bilbaoAlt)} · 15:45`, `${chatDate(bilbaoAlt)} · 17:15`],
          action: { kind: "cancelled", label: "Turno liberado" },
        }),
        msg(96, "patient", `${chatDate(bilbaoAlt)} · 17:15`),
        msg(95.9, "assistant", `Listo ✅ Quedó el ${chatDate(bilbaoAlt)} a las 17:15. Tu lugar de mañana ya se le ofreció a una paciente de la lista de espera.`, {
          action: { kind: "rescheduled", label: `Reprogramado · ${chatDate(bilbaoAlt)} 17:15` },
        }),
      ],
    },
    {
      id: "c-lucia",
      patientName: "Lucía Ferreyra",
      phone: "351 590-7712",
      status: "resolved",
      topic: "Mapeo de lunares",
      unread: 0,
      lastMessageAt: at(180),
      firstResponseSeconds: 3,
      messages: [
        msg(186, "patient", "Hola! Quiero hacerme el mapeo de lunares y la consulta con el Dr Bilbao el mismo día, tengo OSDE"),
        msg(185.9, "assistant", "¡Hola Lucía! Por obra social, el mapeo y la consulta dermatológica tienen que ser en días distintos (lo pide la cobertura). Te propongo el mapeo primero y la consulta después, así el doctor ya ve los resultados:", {
          options: [`Mapeo · ${chatDate(mapeoDay)} 09:30`, `Consulta · ${chatDate(nextWorkingDate(pro("bilbao"), addDays(mapeoDay, 1), 0))} 10:00`],
        }),
        msg(183, "patient", "Perfecto, los dos"),
        msg(182.9, "assistant", "Listo ✅ Te reservé los dos turnos. Para el mapeo vení sin cremas ni maquillaje en el cuerpo.", {
          action: { kind: "booked", label: "2 turnos reservados" },
        }),
      ],
    },
    {
      id: "c-paula",
      patientName: "Paula Moyano",
      phone: "351 488-2264",
      status: "assistant",
      topic: "Neurología infantil por Omint",
      unread: 0,
      lastMessageAt: at(3),
      firstResponseSeconds: 4,
      messages: [
        msg(5, "patient", "Hola, necesito turno con el Dr Linzoain para mi hija de 16, tenemos Omint"),
        msg(4.9, "assistant", "¡Hola Paula! Por Omint, el Dr. Javier Linzoain atiende hasta los 14 años. Para tu hija tenés dos opciones: atenderse con él como particular ($40.000) o te muestro neurólogos de adultos que aceptan Omint. ¿Qué preferís?", {
          options: ["Particular con el Dr. Linzoain", "Ver otros profesionales"],
        }),
        msg(3, "patient", "Particular con el Dr. Linzoain"),
      ],
    },
    {
      id: "c-valentina",
      patientName: "Valentina Sosa",
      phone: "351 377-9045",
      status: "resolved",
      topic: "Psicología, paciente nueva",
      unread: 0,
      lastMessageAt: at(60 * 26),
      firstResponseSeconds: 4,
      messages: [
        msg(60 * 26 + 6, "patient", "Hola, quería sacar turno con la Lic. Luna, es mi primera vez"),
        msg(60 * 26 + 5.9, "assistant", `¡Hola Valentina! La Lic. María Belén Luna recibe pacientes nuevos desde el 1 de diciembre. El primer turno disponible es el ${chatDate(lunaDay)} a las 14:45. ¿Te lo reservo? Si querés, también te anoto en la lista de espera por si se libera algo antes.`, {
          options: ["Reservar y anotarme en la lista", "Solo reservar"],
        }),
        msg(60 * 26 + 4, "patient", "Reservar y anotarme en la lista"),
        msg(60 * 26 + 3.9, "assistant", `Hecho ✅ Turno el ${chatDate(lunaDay)} 14:45 y quedaste en la lista de espera. Si se libera un lugar antes, te escribo para ofrecértelo.`, {
          action: { kind: "waitlist", label: "Reservado + lista de espera" },
        }),
      ],
    },
    {
      id: "c-silvina",
      patientName: "Silvina Paz",
      phone: "351 266-4410",
      status: "resolved",
      topic: "Confirmación de turno",
      unread: 0,
      lastMessageAt: at(60 * 3),
      firstResponseSeconds: 2,
      messages: [
        msg(60 * 3 + 20, "assistant", "Hola Silvina 👋 Te recordamos tu turno de mañana a las 15:20 con la Dra. María Eugenia Soler (Dermatología). ¿Confirmás tu asistencia?", {
          options: ["Confirmo", "Necesito cambiarlo", "Cancelar"],
        }),
        msg(60 * 3, "patient", "Confirmo"),
        msg(60 * 3 - 0.1, "assistant", "¡Gracias! Te esperamos. 📍 Consultorios de la Recta.", {
          action: { kind: "confirmed", label: "Asistencia confirmada" },
        }),
      ],
    },
    {
      id: "c-hernan",
      patientName: "Hernán Castro",
      phone: "351 721-5583",
      status: "human",
      topic: "Retirar resultados",
      unread: 0,
      lastMessageAt: at(32),
      firstResponseSeconds: 3,
      messages: [
        msg(40, "patient", "Buen día, ya están los resultados del laboratorio de la semana pasada?"),
        msg(39.9, "assistant", "¡Hola Hernán! Para consultas sobre resultados te paso con recepción. 🙌", {
          action: { kind: "handoff", label: "Derivado a recepción" },
        }),
        msg(32, "staff", "Hola Hernán, sí, ya están. Podés retirarlos de lunes a viernes de 8 a 13 h con tu DNI. ¡Saludos!"),
      ],
    },
  ];

  return conversations;
}

export function buildWaitlist({
  today,
  nowMs,
  professionals,
  patients,
  random,
}: Builder & { patients: { id: string; fullName: string; phone: string; age: number }[]; random: Random }): WaitlistEntry[] {
  const pro = (id: string) => professionals.find((item) => item.id === id) as Professional;
  const adults = patients.filter((item) => item.age >= 18);
  const kids = patients.filter((item) => item.age < 15);
  const seeds: { professionalId: string; preference: string; daysAgo: number; status: WaitlistEntry["status"]; kid?: boolean }[] = [
    { professionalId: "bilbao", preference: "Cualquier día por la mañana", daysAgo: 6, status: "waiting" },
    { professionalId: "bilbao", preference: "Lunes por la tarde", daysAgo: 4, status: "offered" },
    { professionalId: "bilbao", preference: "Lo antes posible", daysAgo: 2, status: "waiting" },
    { professionalId: "mapeo-lunares", preference: "Viernes", daysAgo: 9, status: "booked" },
    { professionalId: "mapeo-lunares", preference: "Antes de las vacaciones", daysAgo: 3, status: "waiting" },
    { professionalId: "bourdichon", preference: "Miércoles después de las 15 h", daysAgo: 5, status: "waiting" },
    { professionalId: "bourdichon", preference: "Lo antes posible", daysAgo: 1, status: "waiting" },
    { professionalId: "luna", preference: "Martes o jueves desde las 17 h", daysAgo: 1, status: "waiting" },
    { professionalId: "grinblat", preference: "Viernes temprano", daysAgo: 2, status: "booked", kid: true },
    { professionalId: "linzoain", preference: "Cualquier miércoles", daysAgo: 11, status: "waiting", kid: true },
    { professionalId: "serra", preference: "Lunes", daysAgo: 3, status: "expired", kid: true },
  ];

  return seeds.map((seed, index) => {
    const professional = pro(seed.professionalId);
    const patient = random.pick(seed.kid ? kids : adults);
    const offerDate = nextWorkingDate(professional, today, 1);
    return {
      id: `w-${index + 1}`,
      patientId: patient.id,
      patientName: patient.fullName,
      patientPhone: patient.phone,
      professionalId: professional.id,
      professionalName: professional.displayName,
      specialtyName: "",
      preference: seed.preference,
      createdAt: new Date(nowMs - seed.daysAgo * 86_400_000 - index * 3_600_000).toISOString(),
      status: seed.status,
      offer:
        seed.status === "offered" || seed.status === "booked"
          ? { date: offerDate, time: "10:30", sentAt: new Date(nowMs - 95 * 60_000).toISOString() }
          : undefined,
    };
  });
}

export const notificationsSeed = [
  {
    id: "n-4",
    title: "Lugar recuperado",
    description: "Un turno liberado del Dr. Bilbao se ocupó desde la lista de espera.",
    minutesAgo: 94,
    read: false,
  },
  {
    id: "n-3",
    title: "Conversación derivada",
    description: "Carolina Vélez pidió hablar con recepción por WhatsApp.",
    minutesAgo: 6,
    read: false,
  },
  {
    id: "n-2",
    title: "Recordatorios enviados",
    description: "Se enviaron los recordatorios de los turnos de mañana.",
    minutesAgo: 140,
    read: false,
  },
  {
    id: "n-1",
    title: "Reporte semanal listo",
    description: "El ausentismo bajó otra vez esta semana.",
    minutesAgo: 1_500,
    read: true,
  },
];
