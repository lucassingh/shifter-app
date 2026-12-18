import type {
  AgendaDay,
  Appointment,
  AppointmentStatus,
  BookingCheckInput,
  Channel,
  CreateAppointmentInput,
  CreateAppointmentResult,
  DailyPoint,
  OverviewStats,
  ReportData,
} from "@/lib/api/types";
import { checkBookingRules, isBlocked } from "@/lib/booking/rules";
import { addDays, ageOn, businessToday, daysBetween, startOfWeek, weekdayOf } from "@/lib/dates";
import type { SessionUser } from "@/lib/session/users";
import { normalizeText } from "@/lib/utils";
import { NO_SHOW_BASELINE, scheduleSlots } from "./data/appointments";
import { buildPatient } from "./data/people";
import type { MockDb } from "./db";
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

/* ---------- Alcance por rol ------------------------------------------------- */

/**
 * Lo que ve cada rol dentro de su centro:
 * - Secretaría: todo el centro.
 * - Profesional: sus turnos y los pacientes que atiende.
 * - Paciente: sus turnos y su ficha.
 * Devuelve una vista de solo lectura (para listar y calcular); las escrituras
 * van siempre sobre `db`, después de chequear con `canSee`.
 */
function scoped(db: MockDb, actor: SessionUser): MockDb {
  if (actor.role === "admin") return db;
  const appointments = db.appointments.filter((item) =>
    actor.role === "professional" ? item.professionalId === actor.professionalId : item.patientId === actor.patientId,
  );
  const patientIds = new Set(appointments.map((item) => item.patientId));
  if (actor.patientId) patientIds.add(actor.patientId);
  return {
    ...db,
    appointments,
    patients: db.patients.filter((item) => patientIds.has(item.id)),
    professionals:
      actor.role === "professional" ? db.professionals.filter((item) => item.id === actor.professionalId) : db.professionals,
  };
}

function canSee(actor: SessionUser, item: Appointment) {
  if (actor.role === "admin") return true;
  if (actor.role === "professional") return item.professionalId === actor.professionalId;
  return item.patientId === actor.patientId;
}

const PATIENT_STATUSES: AppointmentStatus[] = ["confirmed", "cancelled"];
const PROFESSIONAL_STATUSES: AppointmentStatus[] = ["checked-in", "completed", "no-show", "cancelled", "confirmed"];

/* ---------- Rutas ------------------------------------------------------------ */

type AppointmentChanges = { status?: AppointmentStatus; notes?: string; call?: boolean; date?: string; time?: string };

export const turneroRoutes: Route[] = [
  {
    method: "GET",
    pattern: /^\/overview$/,
    scope: "centro",
    roles: ["admin", "professional"],
    handler: ({ db, actor }) => Response.json(overview(scoped(db, actor))),
  },
  {
    method: "GET",
    pattern: /^\/reports$/,
    scope: "centro",
    roles: ["admin"],
    handler: ({ url, db }) => Response.json(report(db, readInt(url.searchParams.get("days"), 30, 56))),
  },
  {
    method: "GET",
    pattern: /^\/specialties$/,
    scope: "centro",
    handler: ({ db }) => Response.json(db.specialties),
  },
  {
    method: "GET",
    pattern: /^\/insurances$/,
    scope: "centro",
    handler: ({ url, db }) => {
      const query = normalizeText(url.searchParams.get("q")?.trim() ?? "");
      const rows = db.insurances.filter((item) =>
        query ? normalizeText(`${item.name} ${item.legacyNames.join(" ")}`).includes(query) : true,
      );
      return Response.json(rows);
    },
  },
  {
    method: "GET",
    pattern: /^\/professionals$/,
    scope: "centro",
    handler: ({ url, db }) => {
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
    scope: "centro",
    handler: ({ params: [id], db }) => {
      const professional = db.professionals.find((item) => item.id === decodeURIComponent(id));
      return professional
        ? Response.json(toProfessionalSummary(db, professional, indexDb(db)))
        : errorResponse(404, "No existe ese profesional.");
    },
  },
  {
    method: "GET",
    pattern: /^\/availability$/,
    scope: "centro",
    handler: ({ url, db }) => {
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
    scope: "centro",
    roles: ["admin", "professional"],
    handler: ({ url, db, actor }) => {
      const index = indexDb(db);
      const dateParam = url.searchParams.get("date");
      const date = isDate(dateParam) ? dateParam : db.today;
      const specialtyId = url.searchParams.get("specialtyId");
      const weekday = weekdayOf(date);

      const day: AgendaDay = {
        date,
        professionals: scoped(db, actor)
          .professionals.filter((pro) => pro.schedule.some((item) => item.weekday === weekday))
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
    scope: "centro",
    handler: ({ url, db, actor }) => {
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

      const rows = scoped(db, actor)
        .appointments.filter((item) => (isDate(date) ? item.date === date : true))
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
    scope: "centro",
    handler: ({ params: [id], db, actor }) => {
      const item = db.appointments.find((row) => row.id === decodeURIComponent(id));
      return item && canSee(actor, item)
        ? Response.json(toAppointmentView(item, indexDb(db)))
        : errorResponse(404, "No existe ese turno.");
    },
  },
  {
    method: "PATCH",
    pattern: /^\/appointments\/([^/]+)$/,
    scope: "centro",
    handler: async ({ params: [id], request, db, actor }) => {
      const item = db.appointments.find((row) => row.id === decodeURIComponent(id));
      if (!item || !canSee(actor, item)) return errorResponse(404, "No existe ese turno.");
      const body = (await readJson<AppointmentChanges>(request)) ?? {};
      if (body.status && !STATUSES.includes(body.status)) return errorResponse(422, "Estado inválido.");

      const allowed =
        actor.role === "patient" ? PATIENT_STATUSES : actor.role === "professional" ? PROFESSIONAL_STATUSES : STATUSES;
      if (body.status && !allowed.includes(body.status)) {
        return errorResponse(403, "Tu rol no puede pasar el turno a ese estado.");
      }
      const active = ACTIVE_STATUSES.has(item.status);
      if (actor.role === "patient" && (body.status || body.date) && (!active || item.date < db.today)) {
        return errorResponse(409, "Ese turno ya no se puede cambiar.");
      }

      // Reprogramar: otro día u horario del mismo profesional.
      if (body.date || body.time) {
        if (!isDate(body.date ?? null) || !body.time || !active) return errorResponse(422, "Elegí un día y un horario.");
        const professional = db.professionals.find((row) => row.id === item.professionalId);
        if (!professional || !freeSlots(db, professional, body.date as string).includes(body.time)) {
          return errorResponse(409, "Ese horario ya no está libre. Elegí otro.");
        }
        item.date = body.date as string;
        item.time = body.time;
        item.status = actor.role === "patient" ? "pending" : "confirmed";
        item.calledAt = undefined;
      }

      // "Que pase": el profesional llama al paciente que está en sala.
      if (body.call) {
        if (actor.role === "patient") return errorResponse(403, "Solo el profesional llama al paciente.");
        if (item.status !== "checked-in") return errorResponse(409, "El paciente todavía no llegó.");
        item.calledAt = new Date().toISOString();
      }

      if (body.status) item.status = body.status;
      if (body.notes !== undefined && actor.role !== "patient") item.notes = body.notes;

      if (actor.role === "patient" && body.status === "cancelled") {
        notify(db, "Turno cancelado", `${patientName(db, item)} canceló su turno del ${item.date} a las ${item.time}.`, item.professionalId);
      }
      return Response.json({ appointment: toAppointmentView(item, indexDb(db)) });
    },
  },
  {
    method: "POST",
    pattern: /^\/booking\/check$/,
    scope: "centro",
    handler: async ({ request, db, actor }) => {
      const body = await readJson<BookingCheckInput>(request);
      if (!body?.professionalId || !isDate(body.date) || !body.insuranceId) {
        return errorResponse(422, "Faltan datos para validar el turno.");
      }
      if (actor.role === "patient") body.patientId = actor.patientId;
      const checks = bookingChecks(db, body);
      return checks ? Response.json(checks) : errorResponse(404, "No existe ese profesional.");
    },
  },
  {
    method: "POST",
    pattern: /^\/appointments$/,
    scope: "centro",
    handler: async ({ request, db, actor }) => {
      const body = await readJson<CreateAppointmentInput>(request);
      if (!body?.professionalId || !isDate(body.date) || !body.time || !body.insuranceId) {
        return errorResponse(422, "Faltan datos del turno.");
      }
      // El paciente reserva solo para sí y desde la web; el profesional, solo en su agenda.
      if (actor.role === "patient") {
        body.patientId = actor.patientId;
        body.patient = undefined;
        body.channel = "web";
      }
      if (actor.role === "professional" && body.professionalId !== actor.professionalId) {
        return errorResponse(403, "Solo podés dar turnos en tu agenda.");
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
        notes: actor.role === "patient" ? undefined : body.notes,
      };
      db.appointments.push(appointment);
      if (body.channel !== "reception") {
        notify(db, "Turno nuevo", `${patient.fullName} reservó ${body.channel === "web" ? "desde la web" : "por WhatsApp"} con ${professional.displayName}.`, professional.id);
      }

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
    scope: "centro",
    roles: ["admin", "professional"],
    handler: ({ url, db, actor }) => {
      const view = scoped(db, actor);
      const index = indexDb(db);
      const query = normalizeText(url.searchParams.get("q")?.trim() ?? "");
      const digits = query.replace(/\D/g, "");
      const insuranceId = url.searchParams.get("insuranceId");
      const rows = view.patients
        .filter((item) => (insuranceId ? item.insuranceId === insuranceId : true))
        .filter((item) => {
          if (!query) return true;
          if (digits.length >= 3 && item.dni.includes(digits)) return true;
          return normalizeText(`${item.fullName} ${item.email}`).includes(query);
        });
      const page = paginate(rows, readInt(url.searchParams.get("page"), 1), readInt(url.searchParams.get("pageSize"), 20, 100));
      return Response.json({ ...page, data: page.data.map((item) => toPatientSummary(view, item, index)) });
    },
  },
  {
    method: "GET",
    pattern: /^\/patients\/lookup$/,
    scope: "centro",
    roles: ["admin", "professional"],
    handler: ({ url, db, actor }) => {
      const dni = (url.searchParams.get("dni") ?? "").replace(/\D/g, "");
      const patient = db.patients.find((item) => item.dni === dni);
      return patient
        ? Response.json(toPatientSummary(scoped(db, actor), patient, indexDb(db)))
        : errorResponse(404, "No encontramos un paciente con ese DNI.");
    },
  },
  {
    method: "GET",
    pattern: /^\/patients\/([^/]+)$/,
    scope: "centro",
    handler: ({ params: [id], db, actor }) => {
      const view = scoped(db, actor);
      const patient = view.patients.find((item) => item.id === decodeURIComponent(id));
      return patient
        ? Response.json(toPatientSummary(view, patient, indexDb(db)))
        : errorResponse(404, "No existe ese paciente.");
    },
  },
  {
    method: "GET",
    pattern: /^\/notifications$/,
    scope: "centro",
    roles: ["admin", "professional"],
    handler: ({ db, actor }) =>
      Response.json(
        visibleNotifications(db, actor)
          .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map((item) => ({ id: item.id, title: item.title, description: item.description, createdAt: item.createdAt, read: item.read })),
      ),
  },
  {
    method: "POST",
    pattern: /^\/notifications\/read-all$/,
    scope: "centro",
    roles: ["admin", "professional"],
    handler: ({ db, actor }) => {
      const mine = visibleNotifications(db, actor).filter((item) => !item.read);
      for (const item of mine) item.read = true;
      return Response.json({ updated: mine.length });
    },
  },
];

function visibleNotifications(db: MockDb, actor: SessionUser) {
  return actor.role === "admin"
    ? db.notifications
    : db.notifications.filter((item) => item.professionalId === actor.professionalId);
}

function patientName(db: MockDb, item: Appointment) {
  return db.patients.find((row) => row.id === item.patientId)?.fullName ?? "Un paciente";
}

function notify(db: MockDb, title: string, description: string, professionalId?: string) {
  db.notifications.unshift({
    id: `n-${Date.now()}-${db.notifications.length}`,
    title,
    description,
    createdAt: new Date().toISOString(),
    read: false,
    professionalId,
  });
}

/** Para tests: edad de un paciente de la base. */
export function patientAge(db: MockDb, patientId: string) {
  const patient = db.patients.find((item) => item.id === patientId);
  return patient ? ageOn(patient.birthDate, db.today) : undefined;
}
