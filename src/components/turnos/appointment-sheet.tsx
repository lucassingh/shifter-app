"use client";

import {
  BellRing,
  CalendarClock,
  CalendarPlus,
  CalendarX2,
  CircleCheck,
  DoorOpen,
  LoaderCircle,
  Phone,
  Stethoscope,
  UserRoundX,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DaySlotPicker } from "@/components/booking/day-slot-picker";
import { downloadIcs, longDate } from "@/components/booking/ics";
import { AppointmentStatusBadge, ChannelBadge } from "@/components/turnos/badges";
import { formatDni } from "@/components/turnos/people";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  SheetContent,
} from "@/components/ui/dialog";
import { api } from "@/lib/api/browser";
import type { AppointmentStatus, AvailabilityDay, AppointmentView } from "@/lib/api/types";
import { capitalize } from "@/lib/dates";
import type { Role } from "@/lib/session/users";
import { useBrand } from "@/components/layout/user-provider";
import { toast } from "@/lib/toast";
import { APPOINTMENT_KIND } from "@/lib/turnos/labels";

type Change = { status?: AppointmentStatus; call?: boolean };
type Action = { key: string; change: Change; label: string; done: string; icon: typeof CircleCheck; variant?: "outline" | "primary" };

/**
 * Qué puede hacer cada rol con un turno según su estado. La API valida lo
 * mismo: esto solo decide qué botones mostrar.
 * - Secretaría: confirma, marca la llegada, cancela y marca ausente.
 * - Profesional: ve la llegada, avisa "que pase", marca atendido o ausente.
 * - Paciente: confirma o cancela sus turnos futuros.
 * Los tres reprograman (ver `canReschedule`).
 */
export function actionsFor(
  appointment: Pick<AppointmentView, "status" | "date" | "calledAt">,
  role: Role,
  today: string,
): Action[] {
  const { status, date } = appointment;
  const active = ["pending", "confirmed", "checked-in"].includes(status);
  const future = date >= today;
  const actions: Action[] = [];

  if (role === "patient") {
    if (status === "pending" && future)
      actions.push({ key: "confirm", change: { status: "confirmed" }, label: "Confirmar asistencia", done: "Turno confirmado", icon: CircleCheck, variant: "primary" });
    if (active && future && status !== "checked-in")
      actions.push({ key: "cancel", change: { status: "cancelled" }, label: "Cancelar turno", done: "Turno cancelado", icon: CalendarX2 });
    return actions;
  }

  if (role === "admin" && status === "pending")
    actions.push({ key: "confirm", change: { status: "confirmed" }, label: "Confirmar", done: "Turno confirmado", icon: CircleCheck });
  if (role === "admin" && ["pending", "confirmed"].includes(status) && date === today)
    actions.push({ key: "arrived", change: { status: "checked-in" }, label: "Llegó: en sala", done: "Llegada registrada", icon: DoorOpen, variant: "primary" });
  if (role === "professional" && status === "checked-in" && !appointment.calledAt)
    actions.push({ key: "call", change: { call: true }, label: "Que pase", done: "Avisamos a recepción que pase", icon: BellRing, variant: "primary" });
  if (status === "checked-in")
    actions.push({ key: "done", change: { status: "completed" }, label: "Atendido", done: "Turno atendido", icon: Stethoscope, variant: role === "professional" && appointment.calledAt ? "primary" : "outline" });
  if (active && date <= today)
    actions.push({ key: "absent", change: { status: "no-show" }, label: "Ausente", done: "Marcado como ausente", icon: UserRoundX });
  if (active && status !== "checked-in")
    actions.push({ key: "cancel", change: { status: "cancelled" }, label: "Cancelar", done: "Turno cancelado", icon: CalendarX2 });
  return actions;
}

const canReschedule = (appointment: Pick<AppointmentView, "status" | "date">, today: string) =>
  ["pending", "confirmed"].includes(appointment.status) && appointment.date >= today;

type Props = {
  appointment: AppointmentView;
  role: Role;
  today: string;
  /** Texto del centro para el paciente ("Llegá 10 minutos antes…"). */
  centroName?: string;
  children: React.ReactNode;
};

export function AppointmentSheet({ appointment, role, today, centroName: centroProp, children }: Props) {
  const router = useRouter();
  const brand = useBrand();
  const centroName = centroProp ?? brand?.centroName ?? undefined;
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(appointment);
  const [pending, setPending] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Reprogramar: días libres del mismo profesional.
  const [days, setDays] = useState<AvailabilityDay[] | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);

  async function run(action: Action) {
    setPending(action.key);
    try {
      const { appointment: updated } = await api.appointments.update(current.id, action.change);
      setCurrent(updated);
      toast.success(action.done);
      startTransition(() => router.refresh());
      if (action.key === "cancel") setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No pudimos actualizar el turno", {
        action: { label: "Reintentar", onClick: () => void run(action) },
      });
    } finally {
      setPending(null);
    }
  }

  async function openReschedule() {
    setPending("load");
    try {
      const list = await api.professionals.availability(current.professionalId, today, 21);
      setDays(list.filter((day) => day.slots.length > 0));
      setDate(null);
      setTime(null);
    } catch {
      toast.error("No pudimos traer los horarios libres");
    } finally {
      setPending(null);
    }
  }

  async function reschedule() {
    if (!date || !time) return;
    setPending("reschedule");
    try {
      const { appointment: updated } = await api.appointments.update(current.id, { date, time });
      setCurrent(updated);
      setDays(null);
      toast.success("Turno reprogramado", { description: `${capitalize(longDate(date))} a las ${time} h.` });
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No pudimos reprogramar el turno");
    } finally {
      setPending(null);
    }
  }

  const actions = actionsFor(current, role, today);
  const reschedulable = canReschedule(current, today);
  const busy = pending !== null;

  return (
    <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setDays(null); }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <SheetContent aria-describedby="appointment-sheet-description">
        <div className="border-b border-border px-6 pb-5 pt-6">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <AppointmentStatusBadge status={current.status} />
            {current.calledAt && current.status === "checked-in" && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                <BellRing aria-hidden className="size-3.5" />El profesional avisó que pase
              </span>
            )}
            <span className="text-xs text-muted-foreground">{APPOINTMENT_KIND[current.kind]}</span>
          </div>
          <DialogTitle className="mt-3 text-xl">{capitalize(longDate(current.date))} · {current.time} h</DialogTitle>
          <DialogDescription id="appointment-sheet-description" className="mt-1">
            {current.professionalName} · {current.specialtyName}
          </DialogDescription>
        </div>

        <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {days ? (
            <section aria-label="Reprogramar" className="space-y-4">
              <div>
                <p className="font-medium">Elegí el nuevo día y horario</p>
                <p className="text-sm text-muted-foreground">Con {current.professionalName}, en los próximos 21 días.</p>
              </div>
              {days.length > 0 ? (
                <DaySlotPicker days={days} date={date} time={time} onDate={(value) => { setDate(value); setTime(null); }} onTime={setTime} />
              ) : (
                <p className="text-sm text-muted-foreground">No hay horarios libres en las próximas tres semanas.</p>
              )}
            </section>
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                {role !== "patient" && (
                  <div className="col-span-2 space-y-1">
                    <dt className="text-xs text-muted-foreground">Paciente</dt>
                    <dd className="font-medium">
                      <Link href={`/dashboard/pacientes/${current.patientId}`} className="underline-offset-4 hover:underline">
                        {current.patientName}
                      </Link>
                      <span className="block text-[13px] font-normal text-muted-foreground">
                        DNI {formatDni(current.patientDni)} · <Phone aria-hidden className="inline size-3" /> {current.patientPhone}
                      </span>
                    </dd>
                  </div>
                )}
                <div className="space-y-1">
                  <dt className="text-xs text-muted-foreground">Cobertura</dt>
                  <dd className="font-medium">{current.insuranceName}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs text-muted-foreground">Duración</dt>
                  <dd className="font-medium">{current.durationMinutes} min</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs text-muted-foreground">Reservado por</dt>
                  <dd><ChannelBadge channel={current.channel} afterHours={current.bookedAfterHours} className="text-sm text-foreground" /></dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs text-muted-foreground">Recordatorio</dt>
                  <dd className="font-medium">
                    {{ "not-sent": "Programado", sent: "Enviado", confirmed: "Confirmó por WhatsApp", "no-answer": "Sin respuesta" }[current.reminder]}
                  </dd>
                </div>
              </dl>

              {role === "patient" && current.date >= today && current.status !== "cancelled" && (
                <div className="space-y-2 rounded-xl bg-muted/60 p-4 text-sm">
                  <p className="font-medium">Antes de tu consulta</p>
                  <p className="text-muted-foreground">
                    Llegá 10 minutos antes con tu DNI y la credencial de tu cobertura, y anunciate en recepción
                    {centroName ? ` de ${centroName}` : ""}.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-border px-6 py-4 sm:flex-row sm:flex-wrap">
          {days ? (
            <>
              <Button variant="primary" disabled={!date || !time || busy} onClick={() => void reschedule()}>
                {pending === "reschedule" ? <LoaderCircle aria-hidden className="animate-spin" /> : <CalendarClock aria-hidden />}
                {date && time ? `Pasar al ${capitalize(longDate(date))} · ${time} h` : "Elegí día y horario"}
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => setDays(null)}>Volver</Button>
            </>
          ) : (
            <>
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button key={action.key} variant={action.variant ?? "outline"} disabled={busy} onClick={() => void run(action)}>
                    {pending === action.key ? <LoaderCircle aria-hidden className="animate-spin" /> : <Icon aria-hidden />}
                    {action.label}
                  </Button>
                );
              })}
              {reschedulable && (
                <Button variant="outline" disabled={busy} onClick={() => void openReschedule()}>
                  {pending === "load" ? <LoaderCircle aria-hidden className="animate-spin" /> : <CalendarClock aria-hidden />}
                  Reprogramar
                </Button>
              )}
              {role === "patient" && current.status !== "cancelled" && current.date >= today && (
                <Button variant="ghost" onClick={() => downloadIcs(current, centroName)}>
                  <CalendarPlus aria-hidden />
                  Agregar al calendario
                </Button>
              )}
              {actions.length === 0 && !reschedulable && role !== "patient" && (
                <p className="text-sm text-muted-foreground">Este turno ya está cerrado.</p>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Dialog>
  );
}
