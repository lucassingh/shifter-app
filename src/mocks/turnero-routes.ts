import type {
  AgendaDay,
  Appointment,
  AppointmentStatus,
  BookingCheckInput,
  Channel,
  ChatMessage,
  ConversationStatus,
  ConversationSummary,
  CreateAppointmentInput,
  CreateAppointmentResult,
  DailyPoint,
  OverviewStats,
  Reminder,
  ReminderStats,
  ReportData,
  WaitlistEntry,
} from "@/lib/api/types";
import { checkBookingRules, isBlocked } from "@/lib/booking/rules";
import { addDays, ageOn, businessToday, daysBetween, startOfWeek, weekdayOf } from "@/lib/dates";
import { normalizeText } from "@/lib/utils";
import { NO_SHOW_BASELINE, scheduleSlots } from "./data/appointments";
import { buildPatient } from "./data/people";
import { getDb, type MockDb } from "./db";
import { errorResponse, paginate, readInt, readJson, type Route } from "./http";
import {
  ACTIVE_STATUSES,
  availability,
  byDateTime,
  freeSlots,
  indexDb,
  toAppointmentView,
  toPatientSummary,
  toProfessionalSummary,
} from "./views";

const STATUSES: AppointmentStatus[] = ["pending", "confirmed", "checked-in", "completed", "no-show", "cancelled"];
const CHANNELS: Channel[] = ["whatsapp", "web", "reception", "instagram"];
const CHANNEL_LABELS: Record<Channel, string> = {
  whatsapp: "WhatsApp",
  web: "Web",
  reception: "Recepción",
  instagram: "Instagram",
};

const isDate = (value: string | null): value is string => !!value && /^\d{4}-\d{2}-\d{2}$/.test(value);

function inLastDays(db: MockDb, date: string, days: number) {
  const ago = daysBetween(date, db.today);
  return ago >= 0 && ago < days;
}

/* ---------- Estadísticas ---------------------------------------------------- */

function overview(db: MockDb): OverviewStats {
  const today = db.appointments.filter((item) => item.date === db.today && item.status !== "cancelled");
  const past30 = db.appointments.filter((item) => inLastDays(db, item.date, 30) && item.date < db.today);
  const attendedOrMissed = past30.filter((item) => item.status === "completed" || item.status === "no-show");
  const created30 = db.appointments.filter(
    (item) => daysBetween(item.createdAt.slice(0, 10), db.today) < 30,
  );

  let capacity = 0;
  let booked = 0;
  const weekStart = startOfWeek(db.today);
  for (const professional of db.professionals) {
    if (professional.bookingMode !== "online") continue;
    for (let offset = 0; offset < 6; offset++) {
      const date = addDays(weekStart, offset);
      capacity += scheduleSlots(professional, date).length;
    }
  }
  booked = db.appointments.filter(
    (item) =>
      item.date >= weekStart && item.date < addDays(weekStart, 6) && item.status !== "cancelled",
  ).length;

  return {
    today: {
      total: today.length,
      confirmed: today.filter((item) => item.status === "confirmed").length,
      checkedIn: today.filter((item) => item.status === "checked-in").length,
      pending: today.filter((item) => item.status === "pending").length,
      completed: today.filter((item) => item.status === "completed").length,
    },
    weekOccupancy: capacity ? Math.min(1, booked / capacity) : 0,
    noShowRate30d: attendedOrMissed.length
      ? attendedOrMissed.filter((item) => item.status === "no-show").length / attendedOrMissed.length
      : 0,
    noShowRateBefore: NO_SHOW_BASELINE,
    newPatients30d: db.patients.filter((item) => daysBetween(item.createdAt.slice(0, 10), db.today) < 30).length,
    afterHoursShare30d: created30.length
      ? created30.filter((item) => item.bookedAfterHours).length / created30.length
      : 0,
    revenue30d: past30.filter((item) => item.status === "completed").reduce((sum, item) => sum + item.amount, 0),
    waitlistWaiting: db.waitlist.filter((item) => item.status === "waiting").length,
    medianFirstResponseSeconds: 4,
  };
}

function report(db: MockDb, days: number): ReportData {
  const index = indexDb(db);
  const from = addDays(db.today, -(days - 1));
  const inRange = db.appointments.filter((item) => item.date >= from && item.date <= db.today);
  const nonCancelled = inRange.filter((item) => item.status !== "cancelled");

  const daily: DailyPoint[] = Array.from({ length: days }, (_, offset) => {
    const date = addDays(from, offset);
    const point: DailyPoint = { date, whatsapp: 0, web: 0, reception: 0, instagram: 0, total: 0 };
    return point;
  });
  const dailyIndex = new Map(daily.map((point) => [point.date, point]));
  for (const item of nonCancelled) {
    const point = dailyIndex.get(item.date);
    if (!point) continue;
    point[item.channel] += 1;
    point.total += 1;
  }

  const byChannel = CHANNELS.map((id) => ({
    id,
    label: CHANNEL_LABELS[id],
    value: nonCancelled.filter((item) => item.channel === id).length,
  }));

  const bySpecialty = db.specialties
    .map((specialty) => {
      const pros = db.professionals.filter((pro) => pro.specialtyIds[0] === specialty.id && pro.bookingMode === "online");
      let capacity = 0;
      for (const pro of pros) {
        for (let offset = 0; offset < days; offset++) capacity += scheduleSlots(pro, addDays(from, offset)).length;
      }
      const appointments = nonCancelled.filter((item) => pros.some((pro) => pro.id === item.professionalId)).length;
      return { id: specialty.id, label: specialty.name, appointments, occupancy: capacity ? Math.min(1, appointments / capacity) : 0 };
    })
    .filter((item) => item.appointments > 0)
    .sort((a, b) => b.appointments - a.appointments);

  const noShowByWeek = Array.from({ length: 8 }, (_, i) => {
    const weekStart = startOfWeek(addDays(db.today, -7 * (7 - i)));
    const weekEnd = addDays(weekStart, 7);
    const items = db.appointments.filter(
      (item) => item.date >= weekStart && item.date < weekEnd && item.date < db.today && (item.status === "completed" || item.status === "no-show"),
    );
    return {
      week: weekStart,
      rate: items.length ? items.filter((item) => item.status === "no-show").length / items.length : 0,
    };
  });

  const heat = new Map<string, number>();
  const created = db.appointments.filter((item) => daysBetween(item.createdAt.slice(0, 10), db.today) < days);
  for (const item of created) {
    const local = new Date(new Date(item.createdAt).getTime() - 3 * 3_600_000);
    const weekday = local.getUTCDay() === 0 ? 7 : local.getUTCDay();
    const key = `${weekday}-${local.getUTCHours()}`;
    heat.set(key, (heat.get(key) ?? 0) + 1);
  }
  const heatmap = Array.from({ length: 7 * 24 }, (_, i) => {
    const weekday = Math.floor(i / 24) + 1;
    const hour = i % 24;
    return { weekday, hour, value: heat.get(`${weekday}-${hour}`) ?? 0 };
  });

  const buckets = [
    { label: "Mismo día", max: 0 },
    { label: "1 a 2 días", max: 2 },
    { label: "3 a 7 días", max: 7 },
    { label: "8 a 14 días", max: 14 },
    { label: "Más de 14 días", max: Infinity },
  ];
  const leadTime = buckets.map((bucket, i) => ({
    label: bucket.label,
    value: created.filter((item) => {
      const lead = daysBetween(item.createdAt.slice(0, 10), item.date);
      const min = i === 0 ? -Infinity : buckets[i - 1].max + 1;
      return lead >= min && lead <= bucket.max;
    }).length,
  }));

  const topProfessionals = db.professionals
    .filter((pro) => pro.bookingMode === "online")
    .map((pro) => {
      const summary = toProfessionalSummary(db, pro, index);
      return {
        id: pro.id,
        name: pro.displayName,
        appointments: nonCancelled.filter((item) => item.professionalId === pro.id).length,
        occupancy: summary.occupancy,
      };
    })
    .sort((a, b) => b.appointments - a.appointments)
    .slice(0, 8);

  return {
    rangeDays: days,
    daily,
    byChannel,
    bySpecialty,
    noShowByWeek,
    heatmap,
    leadTime,
    afterHoursShare: created.length ? created.filter((item) => item.bookedAfterHours).length / created.length : 0,
    topProfessionals,
  };
}

function reminders(db: MockDb): Reminder[] {
  const index = indexDb(db);
  const nowMs = Date.now();
  const list: Reminder[] = [];
  for (const item of db.appointments) {
    const ahead = daysBetween(db.today, item.date);
    if (ahead < -1 || ahead > 3 || item.status === "completed") continue;
    const view = toAppointmentView(item, index);
    for (const kind of ["48h", "24h"] as const) {
      const offsetDays = kind === "48h" ? 2 : 1;
      const sendDate = addDays(item.date, -offsetDays);
      const sendAt = new Date(`${sendDate}T10:00:00-03:00`).toISOString();
      const sent = new Date(sendAt).getTime() <= nowMs;
      const status: Reminder["status"] = !sent
        ? "scheduled"
        : item.status === "cancelled"
          ? "cancelled"
          : item.reminder === "confirmed" || item.status === "confirmed" || item.status === "checked-in"
            ? kind === "24h" ? "confirmed" : "read"
            : item.reminder === "no-answer" || item.status === "no-show"
              ? "no-answer"
              : "sent";
      list.push({
        id: `r-${item.id}-${kind}`,
        appointmentId: item.id,
        patientName: view.patientName,
        professionalName: view.professionalName,
        appointmentDate: item.date,
        appointmentTime: item.time,
        kind,
        sendAt,
        status,
      });
    }
  }
  return list.sort((a, b) => b.sendAt.localeCompare(a.sendAt));
}

function reminderStats(db: MockDb): ReminderStats {
  const last30 = db.appointments.filter((item) => inLastDays(db, item.date, 30) && item.date < db.today);
  const reminded = last30.filter((item) => item.reminder !== "not-sent");
  const recent = db.appointments.filter(
    (item) => inLastDays(db, item.date, 14) && item.date < db.today && (item.status === "completed" || item.status === "no-show"),
  );
  return {
    sent30d: reminded.length * 2,
    confirmedRate: reminded.length ? reminded.filter((item) => item.reminder === "confirmed").length / reminded.length : 0,
    cancelledRate: reminded.length ? reminded.filter((item) => item.status === "cancelled").length / reminded.length : 0,
    freedSlotsReused: db.appointments.filter((item) => item.fromWaitlist).length + 23,
    noShowBefore: NO_SHOW_BASELINE,
    noShowNow: recent.length ? recent.filter((item) => item.status === "no-show").length / recent.length : 0,
  };
}

/* ---------- Reservas ------------------------------------------------------- */

function bookingChecks(db: MockDb, input: BookingCheckInput) {
  const professional = db.professionals.find((item) => item.id === input.professionalId);
  if (!professional) return null;
  const patient = input.patientId ? db.patients.find((item) => item.id === input.patientId) : undefined;
  const history = patient ? db.appointments.filter((item) => item.patientId === patient.id) : [];
  return checkBookingRules({
    professional,
    professionals: db.professionals,
    insurances: db.insurances,
    date: input.date,
    insuranceId: input.insuranceId,
    birthDate: patient?.birthDate ?? input.birthDate,
    isReturningPatient: history.some(
      (item) => item.professionalId === professional.id && item.status === "completed",
    ),
    patientAppointments: history,
  });
}

/** Cuando se libera un turno, se le ofrece al primero de la lista de espera. */
function offerToWaitlist(db: MockDb, appointment: Appointment): WaitlistEntry | undefined {
  const entry = db.waitlist
    .filter((item) => item.professionalId === appointment.professionalId && item.status === "waiting")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  if (!entry) return undefined;
  entry.status = "offered";
  entry.offer = { date: appointment.date, time: appointment.time, sentAt: new Date().toISOString() };
  db.notifications.unshift({
    id: `n-${Date.now()}`,
    title: "Lugar ofrecido a la lista de espera",
    description: `${entry.patientName} recibió por WhatsApp el turno liberado de ${entry.professionalName}.`,
    createdAt: new Date().toISOString(),
    read: false,
  });
  return entry;
}

/* ---------- Rutas ------------------------------------------------------------ */

export const turneroRoutes: Route[] = [
  {
    method: "GET",
    pattern: /^\/overview$/,
    handler: () => Response.json(overview(getDb())),
  },
  {
    method: "GET",
    pattern: /^\/reports$/,
    handler: ({ url }) => Response.json(report(getDb(), readInt(url.searchParams.get("days"), 30, 56))),
  },
  {
    method: "GET",
    pattern: /^\/specialties$/,
    handler: () => Response.json(getDb().specialties),
  },
  {
    method: "GET",
    pattern: /^\/insurances$/,
    handler: ({ url }) => {
      const query = normalizeText(url.searchParams.get("q")?.trim() ?? "");
      const rows = getDb().insurances.filter((item) =>
        query ? normalizeText(`${item.name} ${item.legacyNames.join(" ")}`).includes(query) : true,
      );
      return Response.json(rows);
    },
  },
  {
    method: "GET",
    pattern: /^\/professionals$/,
    handler: ({ url }) => {
      const db = getDb();
      const index = indexDb(db);
      const query = normalizeText(url.searchParams.get("q")?.trim() ?? "");
      const specialtyId = url.searchParams.get("specialtyId");
      const insuranceId = url.searchParams.get("insuranceId");
      const rows = db.professionals
        .filter((item) => (specialtyId ? item.specialtyIds.includes(specialtyId) : true))
        .filter((item) => (insuranceId ? item.insuranceIds.includes(insuranceId) : true))
        .filter((item) => {
          if (!query) return true;
          const specialties = item.specialtyIds.map((id) => index.specialty.get(id)?.name ?? "").join(" ");
          return normalizeText(`${item.displayName} ${specialties}`).includes(query);
        })
        .map((item) => toProfessionalSummary(db, item, index))
        .sort((a, b) => a.lastName.localeCompare(b.lastName, "es"));
      return Response.json(rows);
    },
  },
  {
    method: "GET",
    pattern: /^\/professionals\/([^/]+)$/,
    handler: ({ params: [id] }) => {
      const db = getDb();
      const professional = db.professionals.find((item) => item.id === decodeURIComponent(id));
      return professional
        ? Response.json(toProfessionalSummary(db, professional, indexDb(db)))
        : errorResponse(404, "No existe ese profesional.");
    },
  },
  {
    method: "GET",
    pattern: /^\/availability$/,
    handler: ({ url }) => {
      const db = getDb();
      const professional = db.professionals.find((item) => item.id === url.searchParams.get("professionalId"));
      if (!professional) return errorResponse(404, "No existe ese profesional.");
      const fromParam = url.searchParams.get("from");
      const from = isDate(fromParam) && fromParam > db.today ? fromParam : db.today;
      return Response.json(availability(db, professional, from, readInt(url.searchParams.get("days"), 21, 60)));
    },
  },
  {
    method: "GET",
    pattern: /^\/agenda$/,
    handler: ({ url }) => {
      const db = getDb();
      const index = indexDb(db);
      const dateParam = url.searchParams.get("date");
      const date = isDate(dateParam) ? dateParam : db.today;
      const specialtyId = url.searchParams.get("specialtyId");
      const weekday = weekdayOf(date);

      const day: AgendaDay = {
        date,
        professionals: db.professionals
          .filter((pro) => pro.schedule.some((item) => item.weekday === weekday))
          .filter((pro) => (specialtyId ? pro.specialtyIds.includes(specialtyId) : true))
          .map((pro) => ({
            id: pro.id,
            displayName: pro.displayName,
            colorIndex: pro.colorIndex,
            room: pro.room,
            slotMinutes: pro.slotMinutes,
            bookingMode: pro.bookingMode,
            specialtyName: index.specialty.get(pro.specialtyIds[0])?.name ?? "",
            blocks: pro.schedule.filter((item) => item.weekday === weekday),
            appointments: db.appointments
              .filter((item) => item.professionalId === pro.id && item.date === date)
              .sort(byDateTime)
              .map((item) => toAppointmentView(item, index)),
            freeSlots: freeSlots(db, pro, date),
          }))
          .sort((a, b) => (a.blocks[0]?.from ?? "").localeCompare(b.blocks[0]?.from ?? "") || a.displayName.localeCompare(b.displayName)),
      };
      return Response.json(day);
    },
  },
  {
    method: "GET",
    pattern: /^\/appointments$/,
    handler: ({ url }) => {
      const db = getDb();
      const index = indexDb(db);
      const p = url.searchParams;
      const query = normalizeText(p.get("q")?.trim() ?? "");
      const status = p.get("status") as AppointmentStatus | null;
      const channel = p.get("channel") as Channel | null;
      const date = p.get("date");
      const from = p.get("from");
      const to = p.get("to");
      const professionalId = p.get("professionalId");
      const specialtyId = p.get("specialtyId");
      const patientId = p.get("patientId");

      const rows = db.appointments
        .filter((item) => (isDate(date) ? item.date === date : true))
        .filter((item) => (isDate(from) ? item.date >= from : true))
        .filter((item) => (isDate(to) ? item.date <= to : true))
        .filter((item) => (professionalId ? item.professionalId === professionalId : true))
        .filter((item) => (patientId ? item.patientId === patientId : true))
        .filter((item) => (status && STATUSES.includes(status) ? item.status === status : true))
        .filter((item) => (channel && CHANNELS.includes(channel) ? item.channel === channel : true))
        .filter((item) =>
          specialtyId ? index.professional.get(item.professionalId)?.specialtyIds.includes(specialtyId) : true,
        )
        .map((item) => toAppointmentView(item, index))
        .filter((item) =>
          query
            ? normalizeText(`${item.patientName} ${item.patientDni} ${item.professionalName} ${item.specialtyName}`).includes(query)
            : true,
        )
        .sort((a, b) => {
          // Próximos primero (de más cercano a más lejano); después, los pasados del más reciente al más viejo.
          const aFuture = a.date >= db.today;
          const bFuture = b.date >= db.today;
          if (aFuture !== bFuture) return aFuture ? -1 : 1;
          return aFuture ? byDateTime(a, b) : byDateTime(b, a);
        });

      return Response.json(paginate(rows, readInt(p.get("page"), 1), readInt(p.get("pageSize"), 20, 100)));
    },
  },
  {
    method: "GET",
    pattern: /^\/appointments\/([^/]+)$/,
    handler: ({ params: [id] }) => {
      const db = getDb();
      const item = db.appointments.find((row) => row.id === decodeURIComponent(id));
      return item ? Response.json(toAppointmentView(item, indexDb(db))) : errorResponse(404, "No existe ese turno.");
    },
  },
  {
    method: "PATCH",
    pattern: /^\/appointments\/([^/]+)$/,
    handler: async ({ params: [id], request }) => {
      const db = getDb();
      const item = db.appointments.find((row) => row.id === decodeURIComponent(id));
      if (!item) return errorResponse(404, "No existe ese turno.");
      const body = await readJson<{ status?: AppointmentStatus; notes?: string }>(request);
      if (body?.status && !STATUSES.includes(body.status)) return errorResponse(422, "Estado inválido.");

      const wasActive = ACTIVE_STATUSES.has(item.status);
      if (body?.status) item.status = body.status;
      if (body?.notes !== undefined) item.notes = body.notes;
      const waitlistOffer =
        wasActive && item.status === "cancelled" && item.date >= db.today ? offerToWaitlist(db, item) : undefined;

      return Response.json({ appointment: toAppointmentView(item, indexDb(db)), waitlistOffer: waitlistOffer ?? null });
    },
  },
  {
    method: "POST",
    pattern: /^\/booking\/check$/,
    handler: async ({ request }) => {
      const body = await readJson<BookingCheckInput>(request);
      if (!body?.professionalId || !isDate(body.date) || !body.insuranceId) {
        return errorResponse(422, "Faltan datos para validar el turno.");
      }
      const checks = bookingChecks(getDb(), body);
      return checks ? Response.json(checks) : errorResponse(404, "No existe ese profesional.");
    },
  },
  {
    method: "POST",
    pattern: /^\/appointments$/,
    handler: async ({ request }) => {
      const db = getDb();
      const body = await readJson<CreateAppointmentInput>(request);
      if (!body?.professionalId || !isDate(body.date) || !body.time || !body.insuranceId) {
        return errorResponse(422, "Faltan datos del turno.");
      }
      const professional = db.professionals.find((item) => item.id === body.professionalId);
      if (!professional) return errorResponse(404, "No existe ese profesional.");
      if (!freeSlots(db, professional, body.date).includes(body.time)) {
        return errorResponse(409, "Ese horario se acaba de ocupar. Elegí otro.");
      }

      // Paciente: existente o alta en el momento (sin pasar por recepción).
      let patient = body.patientId ? db.patients.find((item) => item.id === body.patientId) : undefined;
      let patientCreated = false;
      if (!patient && body.patient) {
        const dni = body.patient.dni.replace(/\D/g, "");
        patient = db.patients.find((item) => item.dni === dni);
        if (!patient) {
          const required = [body.patient.firstName, body.patient.lastName, body.patient.birthDate, body.patient.phone];
          if (dni.length < 7 || required.some((value) => !value?.trim())) {
            return errorResponse(422, "Completá DNI, nombre, apellido, fecha de nacimiento y celular.");
          }
          patient = buildPatient({
            id: `p-${String(db.nextPatientId++).padStart(4, "0")}`,
            firstName: body.patient.firstName.trim(),
            lastName: body.patient.lastName.trim(),
            sex: body.patient.sex,
            birthDate: body.patient.birthDate,
            insuranceId: body.patient.insuranceId,
            channel: body.channel,
            createdAt: new Date().toISOString(),
            dni,
            phone: body.patient.phone.trim(),
            email: body.patient.email?.trim() ?? "",
            today: db.today,
            tags: ["Nuevo"],
          });
          db.patients.unshift(patient);
          patientCreated = true;
        }
      }
      if (!patient) return errorResponse(422, "Falta el paciente.");

      const checks = bookingChecks(db, {
        professionalId: professional.id,
        date: body.date,
        insuranceId: body.insuranceId,
        patientId: patient.id,
      }) ?? [];
      if (isBlocked(checks)) {
        if (patientCreated) db.patients.shift();
        const [first] = checks.filter((check) => check.severity === "block");
        return errorResponse(422, first?.message ?? "El turno no cumple las reglas del profesional.", { checks });
      }

      const insuranceId = checks.some((check) => check.kind === "first-visit-private")
        ? "particular"
        : body.insuranceId;
      const now = new Date();
      const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Argentina/Cordoba" }).format(now));
      const weekday = weekdayOf(businessToday(now));
      const appointment: Appointment = {
        id: `t-${String(db.nextAppointmentId++).padStart(5, "0")}`,
        professionalId: professional.id,
        patientId: patient.id,
        date: body.date,
        time: body.time,
        durationMinutes: professional.slotMinutes,
        status: body.channel === "reception" ? "confirmed" : "pending",
        channel: body.channel,
        kind: body.kind ?? (checks.length && !patientCreated ? "follow-up" : "first-visit"),
        insuranceId,
        amount: insuranceId === "particular" ? professional.privateFee : Math.round((professional.privateFee * 0.42) / 100) * 100,
        createdAt: now.toISOString(),
        bookedAfterHours: body.channel !== "reception" && (hour < 9 || hour >= 13 || weekday === 0 || weekday === 6),
        reminder: "not-sent",
        notes: body.notes,
      };
      db.appointments.push(appointment);

      const result: CreateAppointmentResult = {
        appointment: toAppointmentView(appointment, indexDb(db)),
        notices: checks,
        patientCreated,
      };
      return Response.json(result, { status: 201 });
    },
  },
  {
    method: "GET",
    pattern: /^\/patients$/,
    handler: ({ url }) => {
      const db = getDb();
      const index = indexDb(db);
      const query = normalizeText(url.searchParams.get("q")?.trim() ?? "");
      const digits = query.replace(/\D/g, "");
      const insuranceId = url.searchParams.get("insuranceId");
      const rows = db.patients
        .filter((item) => (insuranceId ? item.insuranceId === insuranceId : true))
        .filter((item) => {
          if (!query) return true;
          if (digits.length >= 3 && item.dni.includes(digits)) return true;
          return normalizeText(`${item.fullName} ${item.email}`).includes(query);
        });
      const page = paginate(rows, readInt(url.searchParams.get("page"), 1), readInt(url.searchParams.get("pageSize"), 20, 100));
      return Response.json({ ...page, data: page.data.map((item) => toPatientSummary(db, item, index)) });
    },
  },
  {
    method: "GET",
    pattern: /^\/patients\/lookup$/,
    handler: ({ url }) => {
      const db = getDb();
      const dni = (url.searchParams.get("dni") ?? "").replace(/\D/g, "");
      const patient = db.patients.find((item) => item.dni === dni);
      return patient
        ? Response.json(toPatientSummary(db, patient, indexDb(db)))
        : errorResponse(404, "No encontramos un paciente con ese DNI.");
    },
  },
  {
    method: "GET",
    pattern: /^\/patients\/([^/]+)$/,
    handler: ({ params: [id] }) => {
      const db = getDb();
      const patient = db.patients.find((item) => item.id === decodeURIComponent(id));
      return patient
        ? Response.json(toPatientSummary(db, patient, indexDb(db)))
        : errorResponse(404, "No existe ese paciente.");
    },
  },
  {
    method: "GET",
    pattern: /^\/waitlist$/,
    handler: () =>
      Response.json(getDb().waitlist.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))),
  },
  {
    method: "POST",
    pattern: /^\/waitlist\/([^/]+)\/offer$/,
    handler: ({ params: [id] }) => {
      const db = getDb();
      const entry = db.waitlist.find((item) => item.id === decodeURIComponent(id));
      if (!entry) return errorResponse(404, "No existe esa entrada.");
      const professional = db.professionals.find((item) => item.id === entry.professionalId);
      const [day] = professional ? availability(db, professional, db.today, 30) : [];
      if (!day) return errorResponse(409, "No hay turnos libres para ofrecer en los próximos 30 días.");
      entry.status = "offered";
      entry.offer = { date: day.date, time: day.slots[0], sentAt: new Date().toISOString() };
      return Response.json(entry);
    },
  },
  {
    method: "GET",
    pattern: /^\/conversations$/,
    handler: () => {
      const rows: ConversationSummary[] = getDb()
        .conversations.map(({ messages, ...rest }) => ({
          ...rest,
          preview: messages.at(-1)?.text ?? "",
        }))
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
      return Response.json(rows);
    },
  },
  {
    method: "GET",
    pattern: /^\/conversations\/([^/]+)$/,
    handler: ({ params: [id] }) => {
      const conversation = getDb().conversations.find((item) => item.id === decodeURIComponent(id));
      if (!conversation) return errorResponse(404, "No existe esa conversación.");
      conversation.unread = 0;
      return Response.json(conversation);
    },
  },
  {
    method: "POST",
    pattern: /^\/conversations\/([^/]+)\/messages$/,
    handler: async ({ params: [id], request }) => {
      const conversation = getDb().conversations.find((item) => item.id === decodeURIComponent(id));
      if (!conversation) return errorResponse(404, "No existe esa conversación.");
      const body = await readJson<{ text?: string }>(request);
      const text = body?.text?.trim();
      if (!text) return errorResponse(422, "El mensaje está vacío.");
      const message: ChatMessage = {
        id: `m-${Date.now()}`,
        author: "staff",
        text,
        at: new Date().toISOString(),
      };
      conversation.messages.push(message);
      conversation.status = "human";
      conversation.lastMessageAt = message.at;
      return Response.json(message, { status: 201 });
    },
  },
  {
    method: "POST",
    pattern: /^\/conversations\/([^/]+)\/status$/,
    handler: async ({ params: [id], request }) => {
      const conversation = getDb().conversations.find((item) => item.id === decodeURIComponent(id));
      if (!conversation) return errorResponse(404, "No existe esa conversación.");
      const body = await readJson<{ status?: ConversationStatus }>(request);
      const allowed: ConversationStatus[] = ["assistant", "needs-human", "human", "resolved"];
      if (!body?.status || !allowed.includes(body.status)) return errorResponse(422, "Estado inválido.");
      conversation.status = body.status;
      return Response.json(conversation);
    },
  },
  {
    method: "GET",
    pattern: /^\/reminders$/,
    handler: ({ url }) => {
      const status = url.searchParams.get("status");
      const rows = reminders(getDb()).filter((item) => (status ? item.status === status : true));
      return Response.json(rows.slice(0, readInt(url.searchParams.get("limit"), 120, 400)));
    },
  },
  {
    method: "GET",
    pattern: /^\/reminders\/stats$/,
    handler: () => Response.json(reminderStats(getDb())),
  },
];

/** Para tests: edad de un paciente de la base. */
export function patientAge(db: MockDb, patientId: string) {
  const patient = db.patients.find((item) => item.id === patientId);
  return patient ? ageOn(patient.birthDate, db.today) : undefined;
}
