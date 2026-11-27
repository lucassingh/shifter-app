"use client";

import {
  CalendarCheck2,
  CalendarPlus,
  Check,
  CircleAlert,
  Info,
  LoaderCircle,
  MessageCircle,
  Search,
  ShieldCheck,
  Timer,
  TriangleAlert,
  UserRoundCheck,
  UserRoundPlus,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProfessionalAvatar } from "@/components/turnos/people";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldHint, Select } from "@/components/ui/field";
import { Input, Label } from "@/components/ui/input";
import { api } from "@/lib/api/browser";
import { ApiError } from "@/lib/api/http";
import type {
  AvailabilityDay,
  Channel,
  CreateAppointmentResult,
  Insurance,
  NewPatientInput,
  PatientSummary,
  ProfessionalSummary,
  RuleCheck,
  Sex,
} from "@/lib/api/types";
import { normalizeText } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { DaySlotPicker } from "./day-slot-picker";
import { downloadIcs, longDate } from "./ics";

export type BookingMode = "staff" | "patient" | "public";

type Props = {
  mode: BookingMode;
  channel: Channel;
  professionals: ProfessionalSummary[];
  insurances: Insurance[];
  /** El profesional logueado solo da turnos en su agenda. */
  fixedProfessionalId?: string;
  /** El paciente logueado reserva para sí mismo. */
  patient?: PatientSummary;
  initial?: { professionalId?: string; date?: string; time?: string; patientId?: string };
  /** Destino de "Ver mis turnos" después de reservar. */
  doneHref: string;
};

const FEATURED = ["bilbao", "bourdichon", "mapeo-lunares"];

/** Código fijo de la demo. En el sistema real es aleatorio, vence en minutos y llega por WhatsApp. */
const DEMO_CODE = "4821";

const EMPTY_FORM: NewPatientInput = {
  dni: "",
  firstName: "",
  lastName: "",
  birthDate: "",
  sex: "F",
  phone: "",
  email: "",
  insuranceId: "particular",
};

export function BookingWizard({
  mode,
  channel,
  professionals,
  insurances,
  fixedProfessionalId,
  patient: loggedPatient,
  initial,
  doneHref,
}: Props) {
  const startedAt = useRef<number | null>(null);
  const [professionalId, setProfessionalId] = useState<string | null>(
    fixedProfessionalId ?? initial?.professionalId ?? null,
  );
  const [query, setQuery] = useState("");
  const [days, setDays] = useState<AvailabilityDay[] | null>(null);
  const [date, setDate] = useState<string | null>(initial?.date ?? null);
  const [time, setTime] = useState<string | null>(initial?.time ?? null);

  const [patient, setPatient] = useState<PatientSummary | null>(loggedPatient ?? null);
  const [dni, setDni] = useState("");
  const [lookup, setLookup] = useState<"idle" | "loading" | "not-found">("idle");
  const [form, setForm] = useState<NewPatientInput>(EMPTY_FORM);
  const [consent, setConsent] = useState(mode !== "public");
  const [code, setCode] = useState("");

  /** Cobertura elegida a mano; si no, la del paciente cuando el profesional la acepta. */
  const [insuranceChoice, setInsuranceChoice] = useState<string | null>(null);
  const [ruleChecks, setChecks] = useState<RuleCheck[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ data: CreateAppointmentResult; seconds: number } | null>(null);

  const professional = professionals.find((item) => item.id === professionalId) ?? null;
  /** Momento de la primera interacción: arranca el cronómetro visible. */
  const [timerStart, setTimerStart] = useState<number | null>(null);
  const markStart = () => {
    if (startedAt.current === null) {
      startedAt.current = Date.now();
      setTimerStart(startedAt.current);
    }
  };

  // Disponibilidad del profesional elegido.
  useEffect(() => {
    if (!professional || professional.bookingMode !== "online") return;
    let cancelled = false;
    api.professionals
      .availability(professional.id, undefined, 28)
      .then((list) => {
        if (cancelled) return;
        setDays(list);
        setDate((current) => (current && list.some((day) => day.date === current) ? current : (list[0]?.date ?? null)));
      })
      .catch(() => !cancelled && setDays([]));
    return () => {
      cancelled = true;
    };
  }, [professional]);

  // Cobertura por defecto: la del paciente si el profesional la acepta.
  const accepted = useMemo(
    () => insurances.filter((item) => professional?.insuranceIds.includes(item.id)),
    [insurances, professional],
  );
  const patientInsurance = patient?.insuranceId ?? form.insuranceId;
  const defaultInsurance = professional?.insuranceIds.includes(patientInsurance) ? patientInsurance : "particular";
  const insuranceId =
    insuranceChoice && professional?.insuranceIds.includes(insuranceChoice) ? insuranceChoice : defaultInsurance;
  const setInsuranceId = setInsuranceChoice;

  const newPatientReady =
    lookup === "not-found" &&
    form.firstName.trim() !== "" &&
    form.lastName.trim() !== "" &&
    form.birthDate !== "" &&
    form.phone.trim().length >= 8 &&
    consent;
  const identified = Boolean(patient) || newPatientReady;
  // Reserva pública: el paciente confirma con un código que le llega por WhatsApp.
  const needsCode = mode === "public";
  const verified = !needsCode || code === DEMO_CODE;
  const patientReady = identified && verified;
  const phoneHint = `••• •••-${(patient?.phone ?? form.phone).replace(/\D/g, "").slice(-4)}`;
  const birthDate = patient?.birthDate ?? (form.birthDate || undefined);

  // Reglas del profesional, evaluadas en vivo.
  const checksReady = Boolean(professional && date && patientReady);
  const checks = checksReady ? ruleChecks : [];
  useEffect(() => {
    if (!professional || !date || !patientReady) return;
    let cancelled = false;
    api.appointments
      .check({ professionalId: professional.id, date, insuranceId, patientId: patient?.id, birthDate })
      .then((list) => !cancelled && setChecks(list))
      .catch(() => !cancelled && setChecks([]));
    return () => {
      cancelled = true;
    };
  }, [professional, date, insuranceId, patient, patientReady, birthDate]);

  const blocked = checks.some((check) => check.severity === "block");
  const canSubmit = Boolean(professional && date && time && patientReady && !blocked) && !submitting;

  const filtered = useMemo(() => {
    const term = normalizeText(query.trim());
    const list = term
      ? professionals.filter((item) => normalizeText(`${item.displayName} ${item.specialtyNames.join(" ")}`).includes(term))
      : professionals;
    return [...list].sort((a, b) => Number(FEATURED.includes(b.id)) - Number(FEATURED.includes(a.id)));
  }, [professionals, query]);

  async function findPatient() {
    markStart();
    const clean = dni.replace(/\D/g, "");
    if (clean.length < 7) return;
    setLookup("loading");
    try {
      const found = await api.patients.lookup(clean);
      setPatient(found);
      setLookup("idle");
    } catch {
      setPatient(null);
      setForm((current) => ({ ...current, dni: clean }));
      setLookup("not-found");
    }
  }

  async function submit() {
    if (!professional || !date || !time) return;
    setSubmitting(true);
    setError(null);
    try {
      const data = await api.appointments.create({
        professionalId: professional.id,
        date,
        time,
        insuranceId,
        channel,
        ...(patient ? { patientId: patient.id } : { patient: { ...form, insuranceId: form.insuranceId } }),
      });
      const seconds = startedAt.current ? Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)) : 0;
      setResult({ data, seconds });
      toast.success(mode === "staff" ? "Turno dado" : "Turno reservado", {
        description: `${data.appointment.professionalName} · ${longDate(date)} a las ${time}`,
      });
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setError("Ese horario se acaba de ocupar. Elegí otro, por favor.");
        setTime(null);
        api.professionals.availability(professional.id, undefined, 28).then(setDays).catch(() => undefined);
      } else if (cause instanceof ApiError) {
        setError(cause.message);
      } else {
        setError("No pudimos reservar. Revisá tu conexión y probá de nuevo.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    startedAt.current = null;
    setTimerStart(null);
    setResult(null);
    setTime(null);
    setError(null);
    if (!fixedProfessionalId) {
      setProfessionalId(null);
      setDays(null);
      setDate(null);
    }
    if (!loggedPatient) {
      setPatient(null);
      setDni("");
      setLookup("idle");
      setForm(EMPTY_FORM);
      setCode("");
    }
  }

  if (result) {
    return <Success mode={mode} result={result} doneHref={doneHref} onAnother={reset} />;
  }

  const step2Open = Boolean(professional && professional.bookingMode === "online");
  const step3Open = step2Open && Boolean(date && time);
  const step4Open = step3Open && patientReady;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      {mode === "staff" && (
        <div className="xl:hidden">
          <LiveTimer start={timerStart} />
        </div>
      )}
      <ol className="space-y-4">
        {/* 1 · Profesional */}
        <Step number={1} title="¿Con quién?" done={Boolean(professional)} summary={professional && `${professional.displayName} · ${professional.specialtyNames[0]}`} onEdit={fixedProfessionalId ? undefined : () => { setProfessionalId(null); setDays(null); setDate(null); setTime(null); }}>
          {!professional && (
            <div className="space-y-3">
              <div className="relative">
                <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscá un profesional o una especialidad"
                  aria-label="Buscar profesional o especialidad"
                  className="h-11 pl-9 text-base"
                />
              </div>
              <ul className="grid max-h-[26rem] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 scrollbar-thin">
                {filtered.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        markStart();
                        setProfessionalId(item.id);
                        setTime(null);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-[background-color,border-color,scale] duration-150 ease-snappy hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]"
                    >
                      <ProfessionalAvatar name={item.displayName} colorIndex={item.colorIndex} className="size-9" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.displayName}</span>
                        <span className="block truncate text-xs text-muted-foreground">{item.specialtyNames.join(" · ")}</span>
                      </span>
                      {item.bookingMode === "walk-in" ? (
                        <Badge variant="neutral">Sin turno</Badge>
                      ) : FEATURED.includes(item.id) ? (
                        <Badge variant="accent">Dermatología y estética</Badge>
                      ) : null}
                    </button>
                  </li>
                ))}
                {filtered.length === 0 && <li className="text-sm text-muted-foreground">No encontramos a nadie con esa búsqueda.</li>}
              </ul>
            </div>
          )}
          {professional?.bookingMode === "walk-in" && (
            <Notice tone="info" text={professional.note ?? "Atiende por orden de llegada, sin turno."} />
          )}
        </Step>

        {/* 2 · Día y horario */}
        <Step number={2} title="¿Cuándo?" done={Boolean(date && time)} summary={date && time && `${longDate(date)} · ${time} h`} disabled={!step2Open} onEdit={() => setTime(null)}>
          {step2Open && !(date && time) && (
            days === null ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle aria-hidden className="size-4 animate-spin" />
                Buscando horarios libres…
              </p>
            ) : days.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay turnos libres en las próximas 4 semanas. Podés anotarte en la lista de espera desde recepción.</p>
            ) : (
              <DaySlotPicker
                days={days}
                date={date}
                time={time}
                onDate={(value) => {
                  setDate(value);
                  setTime(null);
                }}
                onTime={(value) => {
                  markStart();
                  setTime(value);
                }}
                size={mode === "staff" ? "md" : "lg"}
              />
            )
          )}
        </Step>

        {/* 3 · Paciente */}
        <Step
          number={3}
          title={mode === "staff" ? "Paciente" : "Tus datos"}
          done={patientReady}
          summary={patient ? `${patient.fullName} · DNI ${patient.dni}` : newPatientReady ? `${form.firstName} ${form.lastName} · paciente nuevo` : null}
          disabled={!step3Open}
          onEdit={loggedPatient ? undefined : () => { setPatient(null); setLookup("idle"); }}
        >
          {step3Open && !patient && (
            <div className="space-y-4">
              <form
                className="flex flex-col gap-2 sm:flex-row sm:items-end"
                onSubmit={(event) => {
                  event.preventDefault();
                  void findPatient();
                }}
              >
                <div className="flex-1 space-y-2">
                  <Label htmlFor="dni">DNI {mode === "staff" ? "del paciente" : ""}</Label>
                  <Input
                    id="dni"
                    inputMode="numeric"
                    autoComplete="off"
                    value={dni}
                    onChange={(event) => {
                      setDni(event.target.value);
                      if (lookup === "not-found") setLookup("idle");
                    }}
                    placeholder="Ej. 40123456"
                    className="h-11 text-base tabular-nums"
                  />
                </div>
                <Button type="submit" size="lg" variant="secondary" disabled={dni.replace(/\D/g, "").length < 7 || lookup === "loading"}>
                  {lookup === "loading" ? <LoaderCircle aria-hidden className="animate-spin" /> : <Search aria-hidden />}
                  Buscar
                </Button>
              </form>
              <p className="text-xs text-muted-foreground">Probá con 40123456 (Francisco) o con un DNI nuevo para dar de alta a un paciente en el momento.</p>

              <AnimatePresence initial={false}>
                {lookup === "not-found" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                    className="overflow-hidden"
                  >
                    <NewPatientForm form={form} setForm={setForm} insurances={insurances} consent={consent} setConsent={setConsent} mode={mode} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          {step3Open && patient && !loggedPatient && (
            <p className="flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm">
              <UserRoundCheck aria-hidden className="size-4 text-success" />
              {mode === "public" ? `¡Hola, ${patient.firstName}! Ya te tenemos registrado.` : `Paciente encontrado: ${patient.fullName}, ${patient.age} años, ${patient.insuranceName}.`}
            </p>
          )}
          {step3Open && needsCode && identified && !verified && (
            <div className="mt-4 space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                <MessageCircle aria-hidden className="size-4 text-primary" />
                Te enviamos un código por WhatsApp al {phoneHint}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="space-y-2">
                  <Label htmlFor="otp">Código de 4 dígitos</Label>
                  <Input
                    id="otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={4}
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                    className="h-11 w-36 text-center text-lg tracking-[0.5em] tabular-nums"
                    aria-describedby="otp-hint"
                  />
                </div>
                <Button type="button" variant="outline" size="lg" onClick={() => setCode(DEMO_CODE)}>
                  Usar código de demo
                </Button>
              </div>
              <p id="otp-hint" className="text-xs text-muted-foreground">
                Así confirmamos que sos vos, sin cuenta ni contraseña. En esta demo el código es {DEMO_CODE}.
              </p>
            </div>
          )}
        </Step>

        {/* 4 · Cobertura y confirmación */}
        <Step number={4} title="Cobertura y confirmación" done={false} disabled={!step4Open}>
          {step4Open && professional && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="insurance">Cobertura</Label>
                <Select id="insurance" value={insuranceId} onChange={(event) => setInsuranceId(event.target.value)}>
                  {accepted.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
                <FieldHint>
                  {professional.displayName} atiende por {accepted.length - 1} coberturas y particular.
                </FieldHint>
              </div>

              <div aria-live="polite" className="space-y-2">
                {checks.map((check) => (
                  <Notice key={`${check.kind}-${check.message}`} tone={check.severity === "block" ? "danger" : check.severity === "warning" ? "warning" : "info"} text={check.message} />
                ))}
                {checks.length === 0 && (
                  <p className="flex items-center gap-2 text-sm text-success">
                    <ShieldCheck aria-hidden className="size-4" />
                    Cumple todas las reglas de atención.
                  </p>
                )}
              </div>

              {error && <Notice tone="danger" text={error} />}

              <Button size="lg" className="w-full sm:w-auto" onClick={() => void submit()} disabled={!canSubmit}>
                {submitting ? <LoaderCircle aria-hidden className="animate-spin" /> : <CalendarCheck2 aria-hidden />}
                {submitting ? "Reservando…" : mode === "staff" ? "Confirmar turno" : "Reservar turno"}
              </Button>
            </div>
          )}
        </Step>
      </ol>

      <aside className="hidden xl:block">
        <Card className="sticky top-20 space-y-4 p-5">
          {mode === "staff" && <LiveTimer start={timerStart} />}
          <p className="text-[13px] font-medium text-muted-foreground">Resumen</p>
          <Summary label="Profesional" value={professional?.displayName} />
          <Summary label="Día y hora" value={date && time ? `${longDate(date)} · ${time} h` : undefined} />
          <Summary label="Paciente" value={patient?.fullName ?? (newPatientReady ? `${form.firstName} ${form.lastName}` : undefined)} />
          <Summary label="Cobertura" value={step4Open ? insurances.find((item) => item.id === insuranceId)?.name : undefined} />
          <p className="flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <Timer aria-hidden className="size-3.5" />
            Con este sistema, un turno se da en menos de 30 segundos.
          </p>
        </Card>
      </aside>
    </div>
  );
}

function Step({
  number,
  title,
  done,
  summary,
  disabled = false,
  onEdit,
  children,
}: {
  number: number;
  title: string;
  done: boolean;
  summary?: string | null | false;
  disabled?: boolean;
  onEdit?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <li>
      <Card className={cn("p-5 transition-opacity duration-200", disabled && "opacity-55")}>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold",
              done ? "bg-success text-white" : disabled ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground",
            )}
          >
            {done ? <Check aria-hidden className="size-4" /> : number}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold tracking-tight">{title}</h2>
            {done && summary && <p className="truncate text-sm text-muted-foreground">{summary}</p>}
          </div>
          {done && onEdit && (
            <Button variant="ghost" size="sm" onClick={onEdit}>
              Cambiar
            </Button>
          )}
        </div>
        {children && <div className="mt-4 empty:hidden">{children}</div>}
      </Card>
    </li>
  );
}

/** Cronómetro en vivo desde la primera interacción: muestra la agilidad en la demo. */
function LiveTimer({ start }: { start: number | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (start === null) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [start]);

  const seconds = start === null ? 0 : Math.max(0, Math.floor((now - start) / 1000));
  const label = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-primary/10 px-4 py-3">
      <span className="flex items-center gap-2 text-[13px] font-medium">
        <Timer aria-hidden className="size-4 text-primary" />
        {start === null ? "El cronómetro arranca con el primer clic" : "Tiempo para dar el turno"}
      </span>
      <span className="font-mono text-2xl font-semibold tabular-nums" aria-live="off">
        {label}
      </span>
    </div>
  );
}

function Summary({ label, value }: { label: string; value?: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("text-sm font-medium", !value && "text-muted-foreground/60")}>{value ?? "—"}</p>
    </div>
  );
}

function Notice({ tone, text }: { tone: "danger" | "warning" | "info"; text: string }) {
  const Icon = tone === "danger" ? CircleAlert : tone === "warning" ? TriangleAlert : Info;
  return (
    <p
      role={tone === "danger" ? "alert" : undefined}
      className={cn(
        "flex gap-2 rounded-lg px-3 py-2 text-sm",
        tone === "danger" && "bg-danger/10 text-danger",
        tone === "warning" && "bg-warning/12 text-warning",
        tone === "info" && "bg-primary/10 text-foreground",
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {text}
    </p>
  );
}

function NewPatientForm({
  form,
  setForm,
  insurances,
  consent,
  setConsent,
  mode,
}: {
  form: NewPatientInput;
  setForm: React.Dispatch<React.SetStateAction<NewPatientInput>>;
  insurances: Insurance[];
  consent: boolean;
  setConsent: (value: boolean) => void;
  mode: BookingMode;
}) {
  const set = (key: keyof NewPatientInput) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <div className="space-y-4 rounded-xl border border-dashed border-border-strong p-4">
      <p className="flex items-center gap-2 text-sm font-medium">
        <UserRoundPlus aria-hidden className="size-4 text-primary" />
        {mode === "staff" ? "Paciente nuevo: se da de alta con el turno" : "Es tu primera vez: completá tus datos"}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id="firstName" label="Nombre" value={form.firstName} onChange={set("firstName")} autoComplete="given-name" />
        <Field id="lastName" label="Apellido" value={form.lastName} onChange={set("lastName")} autoComplete="family-name" />
        <Field id="birthDate" label="Fecha de nacimiento" type="date" value={form.birthDate} onChange={set("birthDate")} />
        <div className="space-y-2">
          <Label htmlFor="sex">Sexo</Label>
          <Select id="sex" value={form.sex} onChange={(event) => setForm((current) => ({ ...current, sex: event.target.value as Sex }))}>
            <option value="F">Femenino</option>
            <option value="M">Masculino</option>
            <option value="X">No binario</option>
          </Select>
        </div>
        <Field id="phone" label="Celular (WhatsApp)" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="351 555-1234" />
        <Field id="email" label="Email (opcional)" type="email" value={form.email ?? ""} onChange={set("email")} autoComplete="email" />
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="newInsurance">Cobertura</Label>
          <Select id="newInsurance" value={form.insuranceId} onChange={set("insuranceId")}>
            {insurances.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-0.5 size-4 accent-[var(--primary)]"
        />
        <span>
          {mode === "staff" ? "El paciente acepta" : "Acepto"} el tratamiento de sus datos de salud según la Ley 25.326 de
          Protección de Datos Personales.
        </span>
      </label>
    </div>
  );
}

function Field({
  id,
  label,
  ...props
}: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} {...props} />
    </div>
  );
}

function Success({
  mode,
  result,
  doneHref,
  onAnother,
}: {
  mode: BookingMode;
  result: { data: CreateAppointmentResult; seconds: number };
  doneHref: string;
  onAnother: () => void;
}) {
  const { appointment, notices, patientCreated } = result.data;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", duration: 0.45, bounce: 0.18 }}>
      <Card className="mx-auto max-w-xl space-y-6 p-6 text-center sm:p-8">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-success/12 text-success">
          <Check aria-hidden className="size-7" />
        </span>
        <div className="space-y-2" role="status">
          <h2 className="text-2xl font-semibold tracking-tight">{mode === "staff" ? "Turno dado" : "¡Listo, tu turno está reservado!"}</h2>
          <p className="text-muted-foreground">
            {appointment.professionalName} · {longDate(appointment.date)} a las {appointment.time} h
          </p>
          {result.seconds > 0 && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium">
              <Timer aria-hidden className="size-4 text-primary" />
              {mode === "staff" ? "Turno dado" : "Reservado"} en {result.seconds} s
            </p>
          )}
        </div>
        <dl className="grid gap-3 rounded-xl bg-muted/60 p-4 text-left text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-muted-foreground">Paciente</dt><dd className="font-medium">{appointment.patientName}{patientCreated && " · alta nueva"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Cobertura</dt><dd className="font-medium">{appointment.insuranceName}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Especialidad</dt><dd className="font-medium">{appointment.specialtyName}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Turno</dt><dd className="font-medium">{appointment.id}</dd></div>
        </dl>
        {notices.length > 0 && (
          <ul className="space-y-2 text-left">
            {notices.map((notice) => (
              <li key={notice.message}><Notice tone={notice.severity === "warning" ? "warning" : "info"} text={notice.message} /></li>
            ))}
          </ul>
        )}
        <p className="text-sm text-muted-foreground">
          {mode === "staff"
            ? "El paciente recibe la confirmación por WhatsApp y un recordatorio 48 y 24 horas antes."
            : "Te escribimos por WhatsApp para confirmar y te recordamos el turno 48 y 24 horas antes."}
        </p>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          {mode === "staff" ? (
            <Button variant="outline" onClick={() => toast.success("Confirmación enviada por WhatsApp", { description: appointment.patientPhone })}>
              Enviar confirmación por WhatsApp
            </Button>
          ) : (
            <Button variant="outline" onClick={() => downloadIcs(appointment)}>
              <CalendarPlus aria-hidden />
              Agregar a mi calendario
            </Button>
          )}
          <Button variant="outline" asChild>
            <Link href={doneHref}>{mode === "staff" ? "Ver turnos" : mode === "public" ? "Volver al sitio" : "Ver mis turnos"}</Link>
          </Button>
          <Button onClick={onAnother}>{mode === "staff" ? "Dar otro turno" : "Reservar otro"}</Button>
        </div>
      </Card>
    </motion.div>
  );
}
