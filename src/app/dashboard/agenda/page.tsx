import { BellRing, CalendarDays, ChevronLeft, ChevronRight, DoorOpen, Plus } from "lucide-react";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { AppointmentSheet } from "@/components/turnos/appointment-sheet";
import { AppointmentStatusBadge } from "@/components/turnos/badges";
import { ProfessionalAvatar } from "@/components/turnos/people";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UrlSelect } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { AgendaProfessional, AppointmentView } from "@/lib/api/types";
import { addDays, businessNowTime, businessToday, capitalize, formatLongDate, toMinutes } from "@/lib/dates";
import { getRouteMetadata } from "@/lib/navigation";
import { alcanzaTodo } from "@/lib/permisos";
import { requireAbility } from "@/lib/session/current";
import { AGENDA_COLORS } from "@/lib/turnos/labels";
import { withParams } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata = getRouteMetadata("/dashboard/agenda");

const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

export default async function AgendaPage({ searchParams }: PageProps<"/dashboard/agenda">) {
  const params = await searchParams;
  const { ability } = await requireAbility("read", "Agenda");
  // La secretaría ve a todos los profesionales; el profesional, solo su columna (lo filtra la API).
  const todoElCentro = alcanzaTodo(ability, "read", "Professional");
  const puedeDarTurno = ability.can("create", "Appointment");
  const today = businessToday();
  const date = isDate(params.fecha) ? params.fecha : today;
  const specialtyId = typeof params.especialidad === "string" ? params.especialidad : undefined;

  const [day, specialties] = await Promise.all([
    api.agenda.day(date, todoElCentro ? specialtyId : undefined),
    api.specialties.list(),
  ]);
  const columns = day.professionals;

  const nowTime = date === today ? businessNowTime() : null;
  const total = columns.reduce((sum, item) => sum + item.appointments.filter((a) => a.status !== "cancelled").length, 0);
  const free = columns.reduce((sum, item) => sum + item.freeSlots.length, 0);
  const nav = (target: string) => withParams("/dashboard/agenda", { especialidad: specialtyId }, { fecha: target === today ? undefined : target });

  return (
    <>
      <PageHeader
        eyebrow={date === today ? "Hoy" : "Agenda"}
        title={capitalize(formatLongDate(date))}
        description={[
          todoElCentro && `${columns.length} ${columns.length === 1 ? "profesional atiende" : "profesionales atienden"}`,
          `${total} turnos`,
          `${free} horarios libres`,
        ].filter(Boolean).join(" · ")}
        actions={
          <>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" asChild>
                <Link href={nav(addDays(date, -1))} aria-label="Día anterior" scroll={false}><ChevronLeft /></Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={nav(today)} scroll={false}>Hoy</Link>
              </Button>
              <Button variant="outline" size="icon" asChild>
                <Link href={nav(addDays(date, 1))} aria-label="Día siguiente" scroll={false}><ChevronRight /></Link>
              </Button>
            </div>
            {puedeDarTurno && (
              <Button asChild>
                <Link href="/dashboard/nuevo-turno"><Plus />Nuevo turno</Link>
              </Button>
            )}
          </>
        }
      />
      <PageBody>
        {todoElCentro && (
          <UrlSelect
            param="especialidad"
            label="Filtrar por especialidad"
            allLabel="Todas las especialidades"
            options={specialties.map((item) => ({ value: item.id, label: item.name }))}
          />
        )}

        {columns.length === 0 ? (
          <Card className="grid place-items-center gap-2 px-6 py-16 text-center">
            <CalendarDays aria-hidden className="size-6 text-muted-foreground" />
            <p className="font-medium">{todoElCentro ? "Nadie atiende este día" : "Este día no atendés"}</p>
            <p className="text-sm text-muted-foreground">Usá las flechas para ir a otro día.</p>
          </Card>
        ) : (
          <div className="scrollbar-thin -mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <ul className="flex gap-4">
              {columns.map((column) => (
                <li key={column.id} className={cn("shrink-0", columns.length === 1 ? "w-full max-w-2xl" : "w-[19rem]")}>
                  <AgendaColumn column={column} date={date} today={today} nowTime={nowTime} puedeDarTurno={puedeDarTurno} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </PageBody>
    </>
  );
}


type Row = { kind: "appointment"; time: string; appointment: AppointmentView } | { kind: "free"; time: string };

function AgendaColumn({
  column,
  date,
  today,
  nowTime,
  puedeDarTurno,
}: {
  column: AgendaProfessional;
  date: string;
  today: string;
  nowTime: string | null;
  /** Los horarios libres llevan a sacar turno solo si la sesión puede darlos. */
  puedeDarTurno: boolean;
}) {
  const rows: Row[] = [
    ...column.appointments.filter((item) => item.status !== "cancelled").map((appointment) => ({ kind: "appointment" as const, time: appointment.time, appointment })),
    ...column.freeSlots.map((time) => ({ kind: "free" as const, time })),
  ].sort((a, b) => a.time.localeCompare(b.time));
  const nowIndex = nowTime ? rows.findIndex((row) => toMinutes(row.time) > toMinutes(nowTime)) : -1;
  const blocks = column.blocks.map((block) => `${block.from} a ${block.to}`).join(" · ");

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border p-4">
        <ProfessionalAvatar name={column.displayName} colorIndex={column.colorIndex} className="size-9" />
        <div className="min-w-0 flex-1">
          <Link href={`/dashboard/profesionales/${column.id}`} className="block truncate text-sm font-semibold hover:underline">
            {column.displayName}
          </Link>
          <p className="truncate text-xs text-muted-foreground">{column.specialtyName} · {column.room}</p>
        </div>
      </div>
      <p className="border-b border-border bg-muted/50 px-4 py-1.5 text-[11px] tabular-nums text-muted-foreground">{blocks}</p>

      {column.bookingMode === "walk-in" ? (
        <div className="flex flex-1 items-start gap-2 p-4 text-sm text-muted-foreground">
          <DoorOpen aria-hidden className="mt-0.5 size-4 shrink-0" />
          Atiende por orden de llegada, sin turno.
        </div>
      ) : (
        <ol className="flex-1 space-y-1.5 p-3">
          {rows.length === 0 && <li className="px-1 py-6 text-center text-sm text-muted-foreground">Sin turnos este día.</li>}
          {rows.map((row, index) => (
            <li key={`${row.kind}-${row.time}`}>
              {index === nowIndex && (
                <p className="my-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-danger" aria-label={`Ahora, ${nowTime}`}>
                  <span className="h-px flex-1 bg-danger" />
                  Ahora {nowTime}
                  <span className="h-px flex-1 bg-danger" />
                </p>
              )}
              {row.kind === "appointment" ? (
                <AppointmentSheet appointment={row.appointment} today={today}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border-l-[3px] px-3 py-2 text-left transition-[filter,scale] duration-150 ease-snappy hover:brightness-[0.97] active:scale-[0.99]",
                      AGENDA_COLORS[column.colorIndex % AGENDA_COLORS.length],
                      row.appointment.status === "completed" && "opacity-60",
                    )}
                  >
                    <span className="w-11 shrink-0 text-xs font-semibold tabular-nums">{row.time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{row.appointment.patientName}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">{row.appointment.insuranceName}</span>
                    </span>
                    {row.appointment.status === "checked-in" && row.appointment.calledAt ? (
                      // El profesional avisó desde su agenda: recepción lo ve acá y lo hace pasar.
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-medium text-primary-foreground">
                        <BellRing aria-hidden className="size-3" />Que pase
                      </span>
                    ) : (
                      <AppointmentStatusBadge status={row.appointment.status} className="shrink-0 px-1.5 text-[11px]" />
                    )}
                  </button>
                </AppointmentSheet>
              ) : date >= today && puedeDarTurno ? (
                <Link
                  href={`/dashboard/nuevo-turno?profesional=${column.id}&fecha=${date}&hora=${row.time}`}
                  className="group flex items-center gap-3 rounded-lg border border-dashed border-border-strong px-3 py-1.5 text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-foreground"
                >
                  <span className="w-11 shrink-0 text-xs tabular-nums">{row.time}</span>
                  <span className="flex-1 text-[13px]">Libre</span>
                  <span className="text-xs opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Dar turno</span>
                </Link>
              ) : date >= today ? (
                <p className="flex items-center gap-3 rounded-lg border border-dashed border-border px-3 py-1.5 text-muted-foreground">
                  <span className="w-11 shrink-0 text-xs tabular-nums">{row.time}</span>
                  <span className="flex-1 text-[13px]">Libre</span>
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
