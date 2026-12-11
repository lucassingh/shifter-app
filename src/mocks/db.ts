import type {
  Appointment,
  ChannelShare,
  Conversation,
  DashboardStat,
  Insurance,
  Notification,
  Patient,
  Professional,
  RecordItem,
  Specialty,
  WaitlistEntry,
} from "@/lib/api/types";
import { businessNowTime, businessToday } from "@/lib/dates";
import { generateAppointments } from "./data/appointments";
import { insurancesSeed, professionalsSeed, specialtiesSeed } from "./data/catalog";
import { buildConversations, buildWaitlist, nextWorkingDateAt, notificationsSeed } from "./data/inbox";
import { buildPatient, createRandom, generatePatients } from "./data/people";
import { activitySeed, channelsSeed, recordsSeed, statsSeed } from "./fixtures";

export type MockDb = {
  /** Fecha y hora con que se generaron los datos (define "hoy"). */
  createdAt: number;
  today: string;
  specialties: Specialty[];
  insurances: Insurance[];
  professionals: Professional[];
  patients: Patient[];
  appointments: Appointment[];
  waitlist: WaitlistEntry[];
  conversations: Conversation[];
  notifications: Notification[];
  nextAppointmentId: number;
  nextPatientId: number;
  /** Datos de ejemplo del starter (se retiran cuando el Inicio nuevo los reemplaza). */
  stats: DashboardStat[];
  activity: number[];
  channels: ChannelShare[];
  records: RecordItem[];
};

const minutesAgo = (minutes: number, now: number) =>
  new Date(now - minutes * 60_000).toISOString();

const PATIENT_COUNT = 480;

function createDb(now = Date.now()): MockDb {
  const random = createRandom(20261125);
  const today = businessToday(new Date(now));
  const nowTime = businessNowTime(new Date(now));
  const professionals = structuredClone(professionalsSeed);
  const patients = generatePatients(PATIENT_COUNT, today, random);

  // Francisco: el paciente del chat real, ahora con su turno reservado por WhatsApp.
  const francisco = buildPatient({
    id: "p-francisco",
    firstName: "Francisco",
    lastName: "Ledesma",
    sex: "M",
    birthDate: "1997-03-14",
    insuranceId: "swiss-medical",
    channel: "whatsapp",
    createdAt: minutesAgo(47, now),
    dni: "40123456",
    phone: "351 811-4420",
    email: "francisco.ledesma@bilbaobourdichon.test",
    today,
    tags: ["Nuevo"],
  });
  patients.unshift(francisco);

  const { appointments, nextId } = generateAppointments({
    professionals,
    patients: patients.slice(1),
    today,
    nowTime,
    nowMs: now,
    random,
  });

  const bilbao = professionals.find((item) => item.id === "bilbao") as Professional;
  const franciscoDate = nextWorkingDateAt(bilbao, today, 2, "10:15");
  const taken = appointments.findIndex(
    (item) => item.professionalId === "bilbao" && item.date === franciscoDate && item.time === "10:15",
  );
  if (taken >= 0) appointments.splice(taken, 1);
  appointments.push({
    id: `t-${String(nextId).padStart(5, "0")}`,
    professionalId: "bilbao",
    patientId: francisco.id,
    date: franciscoDate,
    time: "10:15",
    durationMinutes: bilbao.slotMinutes,
    status: "confirmed",
    channel: "whatsapp",
    kind: "first-visit",
    insuranceId: "swiss-medical",
    amount: Math.round((bilbao.privateFee * 0.42) / 100) * 100,
    createdAt: minutesAgo(46.7, now),
    bookedAfterHours: false,
    reminder: "not-sent",
  });

  const specialties: Specialty[] = specialtiesSeed.map((item) => ({
    ...item,
    professionalCount: professionals.filter((pro) => pro.specialtyIds.includes(item.id)).length,
  }));
  const insurances: Insurance[] = insurancesSeed.map((item) => ({
    ...item,
    professionalCount: professionals.filter((pro) => pro.insuranceIds.includes(item.id)).length,
  }));

  const waitlist = buildWaitlist({ today, nowMs: now, professionals, patients, random }).map((entry) => {
    const professional = professionals.find((item) => item.id === entry.professionalId);
    const specialty = specialties.find((item) => item.id === professional?.specialtyIds[0]);
    return { ...entry, specialtyName: specialty?.name ?? "" };
  });

  return {
    createdAt: now,
    today,
    specialties,
    insurances,
    professionals,
    patients,
    appointments,
    waitlist,
    conversations: buildConversations({ today, nowMs: now, professionals }),
    notifications: notificationsSeed.map(({ minutesAgo: ago, ...notification }) => ({
      ...notification,
      createdAt: minutesAgo(ago, now),
    })),
    nextAppointmentId: nextId + 1,
    nextPatientId: patients.length + 1,
    stats: structuredClone(statsSeed),
    activity: [...activitySeed],
    channels: structuredClone(channelsSeed),
    records: recordsSeed.map(({ updatedMinutesAgo, ...record }) => ({
      ...record,
      updatedAt: minutesAgo(updatedMinutesAgo, now),
    })),
  };
}

/*
 * Se guarda en globalThis para que el render de Server Components y el Route
 * Handler compartan el mismo estado (Next puede cargar el módulo dos veces).
 * Vive en memoria: se reinicia al reiniciar el servidor. Si cambia el día, se
 * regenera para que "hoy" siga siendo hoy durante la presentación.
 */
const store = globalThis as typeof globalThis & { __mockDb?: MockDb; __mockDbPinned?: boolean };

export function getDb() {
  const stale = !store.__mockDbPinned && store.__mockDb?.today !== businessToday();
  if (!store.__mockDb || stale) {
    store.__mockDb = createDb();
  }
  return store.__mockDb;
}

/** Vuelve a los datos semilla (útil en tests). */
export function resetDb(now?: number) {
  store.__mockDbPinned = now !== undefined;
  store.__mockDb = createDb(now);
  return store.__mockDb;
}
