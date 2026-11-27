"use client";

import {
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
import { capitalize } from "@/lib/dates";
import type { AppointmentStatus, AppointmentView } from "@/lib/api/types";
import type { Role } from "@/lib/session/users";
import { APPOINTMENT_KIND } from "@/lib/turnos/labels";
import { toast } from "@/lib/toast";

type Action = { status: AppointmentStatus; label: string; icon: typeof CircleCheck; variant?: "outline" | "primary" | "secondary" };

/** Qué puede hacer cada rol con un turno según su estado. */
export function actionsFor(appointment: Pick<AppointmentView, "status" | "date">, role: Role, today: string): Action[] {
  const active = ["pending", "confirmed", "checked-in"].includes(appointment.status);
  const future = appointment.date >= today;
  if (role === "patient") {
    return [
      ...(appointment.status === "pending" && future
        ? [{ status: "confirmed" as const, label: "Confirmar asistencia", icon: CircleCheck, variant: "primary" as const }]
        : []),
      ...(active && future && appointment.status !== "checked-in"
        ? [{ status: "cancelled" as const, label: "Cancelar turno", icon: CalendarX2, variant: "outline" as const }]
        : []),
    ];
  }
  const actions: Action[] = [];
  if (appointment.status === "pending") actions.push({ status: "confirmed", label: "Confirmar", icon: CircleCheck, variant: "outline" });
  if (["pending", "confirmed"].includes(appointment.status) && appointment.date === today)
    actions.push({ status: "checked-in", label: "Llegó: en sala", icon: DoorOpen, variant: "primary" });
  if (appointment.status === "checked-in") actions.push({ status: "completed", label: "Marcar atendido", icon: Stethoscope, variant: "primary" });
  if (active && appointment.date <= today) actions.push({ status: "no-show", label: "Ausente", icon: UserRoundX, variant: "outline" });
  if (active && appointment.status !== "checked-in") actions.push({ status: "cancelled", label: "Cancelar", icon: CalendarX2, variant: "outline" });
  return actions;
}

type Props = {
  appointment: AppointmentView;
  role: Role;
  today: string;
  children: React.ReactNode;
};

export function AppointmentSheet({ appointment, role, today, children }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(appointment);
  const [pendingStatus, setPendingStatus] = useState<AppointmentStatus | null>(null);
  const [, startTransition] = useTransition();

  async function run(status: AppointmentStatus) {
    setPendingStatus(status);
    try {
      const { appointment: updated, waitlistOffer } = await api.appointments.update(current.id, { status });
      setCurrent(updated);
      toast.success(
        status === "cancelled" ? "Turno cancelado" : status === "confirmed" ? "Turno confirmado" : "Turno actualizado",
        waitlistOffer
          ? { description: `El lugar se le ofreció a ${waitlistOffer.patientName}, de la lista de espera.` }
          : undefined,
      );
      startTransition(() => router.refresh());
      if (status === "cancelled") setOpen(false);
    } catch {
      toast.error("No pudimos actualizar el turno", { action: { label: "Reintentar", onClick: () => void run(status) } });
    } finally {
      setPendingStatus(null);
    }
  }

  const actions = actionsFor(current, role, today);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <SheetContent aria-describedby="appointment-sheet-description">
        <div className="border-b border-border px-6 pb-5 pt-6">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <AppointmentStatusBadge status={current.status} />
            <span className="text-xs text-muted-foreground">{APPOINTMENT_KIND[current.kind]}</span>
          </div>
          <DialogTitle className="mt-3 text-xl">{capitalize(longDate(current.date))} · {current.time} h</DialogTitle>
          <DialogDescription id="appointment-sheet-description" className="mt-1">
            {current.professionalName} · {current.specialtyName}
          </DialogDescription>
        </div>

        <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-6 py-5">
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
            {current.fromWaitlist && (
              <div className="col-span-2 rounded-lg bg-success/10 px-3 py-2 text-[13px]">
                Este lugar se liberó y se ocupó desde la lista de espera.
              </div>
            )}
          </dl>

          {role === "patient" && current.date >= today && current.status !== "cancelled" && (
            <div className="space-y-2 rounded-xl bg-muted/60 p-4 text-sm">
              <p className="font-medium">Antes de tu consulta</p>
              <p className="text-muted-foreground">
                Llegá 10 minutos antes con tu DNI y la credencial de tu cobertura. Consultorios de la Recta, Córdoba.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-border px-6 py-4 sm:flex-row sm:flex-wrap">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Button key={action.status} variant={action.variant ?? "outline"} disabled={pendingStatus !== null} onClick={() => void run(action.status)}>
                {pendingStatus === action.status ? <LoaderCircle aria-hidden className="animate-spin" /> : <Icon aria-hidden />}
                {action.label}
              </Button>
            );
          })}
          {role === "patient" && current.status !== "cancelled" && current.date >= today && (
            <Button variant="ghost" onClick={() => downloadIcs(current)}>
              <CalendarPlus aria-hidden />
              Agregar al calendario
            </Button>
          )}
          {actions.length === 0 && role !== "patient" && (
            <p className="text-sm text-muted-foreground">Este turno ya está cerrado.</p>
          )}
        </div>
      </SheetContent>
    </Dialog>
  );
}
