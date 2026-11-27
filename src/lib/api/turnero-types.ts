/* ============================================================================
   Turnero: contrato del dominio (profesionales, pacientes, turnos, mensajería).
   Se reexporta desde types.ts: los componentes importan de "@/lib/api/types".

   Fechas de turnos en hora local del centro (siteConfig.timeZone):
   `date` = "YYYY-MM-DD" y `time` = "HH:mm", sin conversiones de zona.
   ========================================================================== */

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type SpecialtyArea =
  | "adultos"
  | "pediatria"
  | "salud-mental"
  | "estetica"
  | "estudios"
  | "odontologia";

export type Specialty = {
  id: string;
  name: string;
  /** Área para agrupar en filtros y reportes. */
  area: SpecialtyArea;
  professionalCount: number;
};

export type InsuranceKind = "prepaga" | "obra-social" | "mutual" | "particular";

export type Insurance = {
  id: string;
  name: string;
  kind: InsuranceKind;
  /** Nombres con que figuraba en el sistema anterior (duplicados o con errores). */
  legacyNames: string[];
  professionalCount: number;
};

export type BookingMode = "online" | "walk-in";

export type ScheduleBlock = {
  weekday: Weekday;
  /** "HH:mm" */
  from: string;
  to: string;
};

/** Reglas de atención: antes eran texto libre en rojo; ahora el sistema las aplica. */
export type BookingRule =
  | { kind: "min-age"; years: number }
  | { kind: "max-age-for-insurance"; insuranceId: string; years: number }
  | { kind: "first-visit-private" }
  | { kind: "new-patients-from"; date: string }
  | { kind: "copay"; insuranceId: string; percent: number }
  | { kind: "not-same-day-as"; professionalId: string; onlyWithInsurance: boolean }
  | { kind: "first-session-adult-only" }
  | { kind: "walk-in-weekday"; weekday: Weekday };

export type RuleSeverity = "block" | "warning" | "info";

export type RuleCheck = {
  kind: BookingRule["kind"];
  severity: RuleSeverity;
  /** Texto para mostrar en la UI y para el asistente de WhatsApp. */
  message: string;
};

export type ProfessionalTitle = "Dr." | "Dra." | "Lic." | "";

export type Professional = {
  id: string;
  title: ProfessionalTitle;
  firstName: string;
  lastName: string;
  /** "Dr. Fernando Bilbao" */
  displayName: string;
  specialtyIds: string[];
  /** Matrícula provincial. */
  license: string;
  bookingMode: BookingMode;
  /** Duración de cada turno en minutos. */
  slotMinutes: number;
  schedule: ScheduleBlock[];
  insuranceIds: string[];
  rules: BookingRule[];
  /** Valor de la consulta particular en pesos. */
  privateFee: number;
  room: string;
  /** Aviso para pacientes (ej. "Atiende por orden de llegada de 8 a 10 h"). */
  note?: string;
  /** Texto en rojo del sistema anterior, para mostrar el antes y el después. */
  legacyNote?: string;
  /** Número de WhatsApp propio al que derivaba el sistema anterior. */
  legacyWhatsapp?: string;
  /** Color de la columna en la agenda (índice de paleta 0 a 7). */
  colorIndex: number;
};

export type ProfessionalSummary = Professional & {
  specialtyNames: string[];
  /** Próximo turno libre, o null si no hay en 30 días. */
  nextAvailable: { date: string; time: string } | null;
  /** Ocupación de los próximos 7 días (0 a 1). */
  occupancy: number;
  /** Ausentismo de los últimos 30 días (0 a 1). */
  noShowRate: number;
  appointmentsThisMonth: number;
};

export type Sex = "F" | "M" | "X";

export type Channel = "whatsapp" | "web" | "reception" | "instagram";

export type Patient = {
  id: string;
  dni: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  age: number;
  sex: Sex;
  phone: string;
  email: string;
  insuranceId: string;
  insuranceNumber?: string;
  /** Cómo llegó por primera vez. */
  channel: Channel;
  createdAt: string;
  /** Consintió el tratamiento de datos de salud (Ley 25.326). */
  consent: boolean;
  tags: string[];
};

export type PatientSummary = Patient & {
  insuranceName: string;
  visits: number;
  noShows: number;
  lastVisit: string | null;
  nextAppointment: { date: string; time: string; professionalName: string } | null;
};

export type PatientsQuery = {
  q?: string;
  insuranceId?: string;
  page?: number;
  pageSize?: number;
};

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "checked-in"
  | "completed"
  | "no-show"
  | "cancelled";

export type AppointmentKind = "first-visit" | "follow-up" | "procedure";

export type ReminderState = "not-sent" | "sent" | "confirmed" | "no-answer";

export type Appointment = {
  id: string;
  professionalId: string;
  patientId: string;
  date: string;
  time: string;
  durationMinutes: number;
  status: AppointmentStatus;
  channel: Channel;
  kind: AppointmentKind;
  insuranceId: string;
  /** Importe estimado en pesos (particular o valor de la prestación). */
  amount: number;
  /** Fecha y hora ISO en que se reservó. */
  createdAt: string;
  /** Se reservó fuera del horario de atención humana (9 a 13 h, lunes a viernes). */
  bookedAfterHours: boolean;
  reminder: ReminderState;
  /** Lo ocupó alguien de la lista de espera al liberarse. */
  fromWaitlist?: boolean;
  notes?: string;
};

/** Turno con los datos ya resueltos para mostrar. */
export type AppointmentView = Appointment & {
  patientName: string;
  patientDni: string;
  patientPhone: string;
  professionalName: string;
  specialtyName: string;
  insuranceName: string;
  colorIndex: number;
};

export type AppointmentsQuery = {
  date?: string;
  from?: string;
  to?: string;
  professionalId?: string;
  specialtyId?: string;
  patientId?: string;
  status?: AppointmentStatus;
  channel?: Channel;
  q?: string;
  page?: number;
  pageSize?: number;
};

export type AgendaProfessional = Pick<
  Professional,
  "id" | "displayName" | "colorIndex" | "room" | "slotMinutes" | "bookingMode"
> & {
  specialtyName: string;
  /** Bloques de atención de ese día. */
  blocks: ScheduleBlock[];
  appointments: AppointmentView[];
  freeSlots: string[];
};

export type AgendaDay = {
  date: string;
  professionals: AgendaProfessional[];
};

export type AvailabilityDay = {
  date: string;
  slots: string[];
};

export type NewPatientInput = {
  dni: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  sex: Sex;
  phone: string;
  email?: string;
  insuranceId: string;
};

export type CreateAppointmentInput = {
  professionalId: string;
  date: string;
  time: string;
  insuranceId: string;
  channel: Channel;
  kind?: AppointmentKind;
  notes?: string;
  /** Paciente existente, o los datos para darlo de alta en el momento. */
  patientId?: string;
  patient?: NewPatientInput;
};

export type CreateAppointmentResult = {
  appointment: AppointmentView;
  /** Avisos que no bloquean (ej. "la primera consulta es particular"). */
  notices: RuleCheck[];
  patientCreated: boolean;
};

export type BookingCheckInput = {
  professionalId: string;
  date: string;
  insuranceId: string;
  patientId?: string;
  /** Para pacientes nuevos, que todavía no tienen ficha. */
  birthDate?: string;
};

export type WaitlistStatus = "waiting" | "offered" | "booked" | "expired";

export type WaitlistEntry = {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  professionalId: string;
  professionalName: string;
  specialtyName: string;
  /** Preferencia del paciente, en texto ("Martes o jueves por la tarde"). */
  preference: string;
  createdAt: string;
  status: WaitlistStatus;
  /** Turno ofrecido cuando se liberó un lugar. */
  offer?: { date: string; time: string; sentAt: string };
};

export type MessageAuthor = "patient" | "assistant" | "staff";

export type ChatAction = {
  kind: "booked" | "cancelled" | "rescheduled" | "handoff" | "waitlist" | "confirmed";
  label: string;
};

export type ChatMessage = {
  id: string;
  author: MessageAuthor;
  text: string;
  /** Fecha y hora ISO. */
  at: string;
  /** Botones o lista de horarios que mostró el asistente. */
  options?: string[];
  /** Acción que ejecutó el asistente (reservó, canceló, derivó). */
  action?: ChatAction;
};

export type ConversationStatus = "assistant" | "needs-human" | "human" | "resolved";

export type Conversation = {
  id: string;
  patientName: string;
  phone: string;
  patientId?: string;
  status: ConversationStatus;
  /** Motivo en pocas palabras ("Turno con Bilbao", "Precio de botox"). */
  topic: string;
  unread: number;
  lastMessageAt: string;
  /** Segundos hasta la primera respuesta. */
  firstResponseSeconds: number;
  messages: ChatMessage[];
};

export type ConversationSummary = Omit<Conversation, "messages"> & { preview: string };

export type ReminderStatus =
  | "scheduled"
  | "sent"
  | "read"
  | "confirmed"
  | "cancelled"
  | "no-answer";

export type Reminder = {
  id: string;
  appointmentId: string;
  patientName: string;
  professionalName: string;
  appointmentDate: string;
  appointmentTime: string;
  kind: "48h" | "24h";
  /** Fecha y hora ISO de envío (o programada). */
  sendAt: string;
  status: ReminderStatus;
};

export type ReminderStats = {
  sent30d: number;
  confirmedRate: number;
  cancelledRate: number;
  /** Turnos liberados por un recordatorio que se volvieron a ocupar. */
  freedSlotsReused: number;
  noShowBefore: number;
  noShowNow: number;
};

export type OverviewStats = {
  today: { total: number; confirmed: number; checkedIn: number; pending: number; completed: number };
  weekOccupancy: number;
  noShowRate30d: number;
  /** Línea base con el sistema anterior. */
  noShowRateBefore: number;
  newPatients30d: number;
  afterHoursShare30d: number;
  revenue30d: number;
  waitlistWaiting: number;
  medianFirstResponseSeconds: number;
};

export type DailyPoint = {
  date: string;
  whatsapp: number;
  web: number;
  reception: number;
  instagram: number;
  total: number;
};

export type ChannelCount = { id: Channel; label: string; value: number };

export type ReportData = {
  rangeDays: number;
  daily: DailyPoint[];
  byChannel: ChannelCount[];
  bySpecialty: { id: string; label: string; appointments: number; occupancy: number }[];
  /** Ausentismo por semana, de la más vieja a la actual. */
  noShowByWeek: { week: string; rate: number }[];
  /** Reservas por día de la semana (1 = lunes) y hora de reserva (0 a 23). */
  heatmap: { weekday: number; hour: number; value: number }[];
  /** Anticipación con que se reserva, en tramos. */
  leadTime: { label: string; value: number }[];
  afterHoursShare: number;
  topProfessionals: { id: string; name: string; appointments: number; occupancy: number }[];
};
