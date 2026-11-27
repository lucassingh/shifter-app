import {
  CalendarCheck2,
  CalendarClock,
  CalendarPlus,
  ChevronRight,
  Gauge,
  Hourglass,
  MessageCircle,
  Moon,
  Stethoscope,
  UserPlus,
  UserRoundX,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { longDate } from "@/components/booking/ics";
import { AppointmentSheet } from "@/components/turnos/appointment-sheet";
import { AppointmentStatusBadge } from "@/components/turnos/badges";
import { ProfessionalAvatar } from "@/components/turnos/people";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api/server";
import type { AppointmentView } from "@/lib/api/types";
import { addDays, businessNowTime, capitalize, formatCompactCurrency, formatDuration, formatRelativeDay } from "@/lib/dates";
import { formatPercent } from "@/lib/format";
import type { Role, SessionUser } from "@/lib/session/users";
import { DailyChannelsChart, Stat } from "./pieces";

const points = (value: number) => `${value > 0 ? "+" : "−"}${Math.abs(Math.round(value * 1000) / 10).toLocaleString("es-AR")} pp`;

/* ---------------------------------------------------------------- Dirección */

export async function AdminHome({ today }: { today: string }) {
  const [overview, report, upcoming, conversations] = await Promise.all([
    api.overview(),
    api.reports(30),
    api.appointments.list({ date: today, pageSize: 100 }),
    api.conversations.list(),
  ]);
  const nowTime = businessNowTime();
  const next = upcoming.data
    .filter((item) => item.time >= nowTime && ["pending", "confirmed", "checked-in"].includes(item.status))
    .slice(0, 7);
  const needsHuman = conversations.filter((item) => item.status === "needs-human");

  return (
    <>
      <section aria-label="Indicadores del centro" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat icon={CalendarCheck2} label="Turnos de hoy" value={String(overview.today.total)} hint={`${overview.today.confirmed} confirmados · ${overview.today.checkedIn} en sala · ${overview.today.completed} atendidos`} />
        <Stat icon={Gauge} label="Ocupación de la semana" value={formatPercent(overview.weekOccupancy)} hint="De todos los horarios de atención" />
        <Stat
          icon={UserRoundX}
          label="Ausentismo, 30 días"
          value={formatPercent(overview.noShowRate30d)}
          trend={{ text: points(overview.noShowRate30d - overview.noShowRateBefore), good: overview.noShowRate30d < overview.noShowRateBefore }}
          hint={`antes ${formatPercent(overview.noShowRateBefore)}, sin recordatorios`}
        />
        <Stat icon={Moon} label="Reservas fuera de horario" value={formatPercent(overview.afterHoursShare30d)} hint="Pacientes que reservaron con la recepción cerrada" />
        <Stat icon={UserPlus} label="Pacientes nuevos, 30 días" value={String(overview.newPatients30d)} hint="Se dieron de alta solos al reservar" />
        <Stat icon={Wallet} label="Facturación estimada, 30 días" value={formatCompactCurrency(overview.revenue30d)} hint="Turnos atendidos, particular y coberturas" />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Turnos por día y canal</CardTitle>
              <CardDescription>Últimos 30 días. WhatsApp y web ya son la mayoría de las reservas.</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/reportes">Ver reportes</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <DailyChannelsChart data={report.daily} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <MessageCircle aria-hidden className="size-5" />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold">WhatsApp del centro</p>
                <p className="text-sm text-muted-foreground">
                  El asistente responde en {formatDuration(overview.medianFirstResponseSeconds)}.{" "}
                  {needsHuman.length > 0 ? `${needsHuman.length} conversación necesita a alguien de recepción.` : "Nada pendiente."}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
              <Link href="/dashboard/whatsapp">Abrir bandeja</Link>
            </Button>
          </Card>
          <Card className="p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/25 text-foreground">
                <Hourglass aria-hidden className="size-5" />
              </span>
              <div className="space-y-1">
                <p className="font-semibold">Lista de espera</p>
                <p className="text-sm text-muted-foreground">
                  {overview.waitlistWaiting} pacientes esperan un lugar. Cuando alguien cancela, se les ofrece solo.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
              <Link href="/dashboard/lista-de-espera">Ver lista</Link>
            </Button>
          </Card>
        </div>
      </div>

      <UpcomingList title="Próximos turnos de hoy" items={next} role="admin" today={today} emptyText="No quedan turnos por hoy." showProfessional />
    </>
  );
}

/* ------------------------------------------------------------- Profesional */

export async function ProfessionalHome({ user, today }: { user: SessionUser; today: string }) {
  const professionalId = user.professionalId as string;
  const [professional, todayList, week] = await Promise.all([
    api.professionals.get(professionalId),
    api.appointments.list({ professionalId, date: today, pageSize: 100 }),
    api.appointments.list({ professionalId, from: addDays(today, 1), to: addDays(today, 7), pageSize: 100 }),
  ]);
  const active = todayList.data.filter((item) => item.status !== "cancelled");
  const waiting = active.filter((item) => item.status === "checked-in").length;

  return (
    <>
      <section aria-label="Tus indicadores" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={CalendarCheck2} label="Pacientes hoy" value={String(active.length)} hint={waiting ? `${waiting} en sala ahora` : "Nadie en sala por ahora"} />
        <Stat icon={CalendarClock} label="Próximos 7 días" value={String(week.data.filter((item) => item.status !== "cancelled").length)} hint="Turnos ya reservados" />
        <Stat icon={Gauge} label="Ocupación de la semana" value={formatPercent(professional.occupancy)} hint="De tus horarios de atención" />
        <Stat icon={UserRoundX} label="Ausentismo, 30 días" value={formatPercent(professional.noShowRate)} hint="Con recordatorios automáticos" />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <UpcomingList title="Tu agenda de hoy" items={active} role="professional" today={today} emptyText="Hoy no tenés turnos." />
        </div>
        <Card className="space-y-4 p-5">
          <p className="font-semibold">Próximo turno libre</p>
          <p className="text-sm text-muted-foreground">
            {professional.nextAvailable
              ? `${formatRelativeDay(professional.nextAvailable.date, today)} a las ${professional.nextAvailable.time}.`
              : "Tu agenda está completa los próximos 30 días."}
          </p>
          <div className="flex flex-col gap-2">
            <Button asChild>
              <Link href="/dashboard/agenda"><CalendarClock />Ver mi agenda</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/nuevo-turno"><CalendarPlus />Dar un sobreturno</Link>
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Paciente */

export async function PatientHome({ user, today }: { user: SessionUser; today: string }) {
  const patientId = user.patientId as string;
  const [upcoming, past, professionals] = await Promise.all([
    api.appointments.list({ patientId, from: today, pageSize: 20 }),
    api.appointments.list({ patientId, to: addDays(today, -1), pageSize: 5 }),
    api.professionals.list(),
  ]);
  const active = upcoming.data.filter((item) => ["pending", "confirmed"].includes(item.status));
  const [next, ...rest] = active;
  const featured = professionals.filter((item) => ["bilbao", "bourdichon", "mapeo-lunares"].includes(item.id));

  return (
    <>
      {next ? (
        <Card className="relative overflow-hidden p-6 sm:p-8">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,var(--color-accent),transparent)] opacity-40" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-[13px] font-medium text-muted-foreground">Tu próximo turno</p>
              <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {capitalize(longDate(next.date))} · {next.time} h
              </p>
              <p className="text-muted-foreground">{next.professionalName} · {next.specialtyName} · {next.insuranceName}</p>
              <AppointmentStatusBadge status={next.status} />
            </div>
            <AppointmentSheet appointment={next} role="patient" today={today}>
              <Button size="lg">{next.status === "pending" ? "Confirmar o cancelar" : "Ver detalle"}</Button>
            </AppointmentSheet>
          </div>
        </Card>
      ) : (
        <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-semibold">No tenés turnos próximos</p>
            <p className="text-sm text-muted-foreground">Reservá en tres pasos, sin llamar ni esperar.</p>
          </div>
          <Button size="lg" asChild>
            <Link href="/dashboard/nuevo-turno"><CalendarPlus />Sacar turno</Link>
          </Button>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {rest.length > 0 && <UpcomingList title="Otros turnos reservados" items={rest} role="patient" today={today} emptyText="" showProfessional />}
          <UpcomingList title="Turnos anteriores" items={past.data} role="patient" today={today} emptyText="Todavía no tenés turnos anteriores." showProfessional />
        </div>
        <Card className="p-5">
          <p className="font-semibold">Dermatología y estética</p>
          <p className="mt-1 text-sm text-muted-foreground">Reservá directo con el equipo de Bilbao + Bourdichon.</p>
          <ul className="mt-4 space-y-2">
            {featured.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/dashboard/nuevo-turno?profesional=${item.id}`}
                  className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:border-primary/50 hover:bg-primary/5"
                >
                  <ProfessionalAvatar name={item.displayName} colorIndex={item.colorIndex} className="size-9" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.displayName}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.nextAvailable ? `Próximo: ${formatRelativeDay(item.nextAvailable.date, today)} ${item.nextAvailable.time}` : item.specialtyNames[0]}
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="mt-4 w-full" asChild>
            <Link href="/dashboard/profesionales"><Stethoscope />Ver cartilla completa</Link>
          </Button>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Común */

function UpcomingList({
  title,
  items,
  role,
  today,
  emptyText,
  showProfessional = false,
}: {
  title: string;
  items: AppointmentView[];
  role: Role;
  today: string;
  emptyText: string;
  showProfessional?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/turnos">Ver todos</Link>
        </Button>
      </CardHeader>
      <CardContent className="pt-2">
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.id}>
                <AppointmentSheet appointment={item} role={role} today={today}>
                  <button type="button" className="flex w-full items-center gap-3 rounded-md py-2.5 text-left text-sm transition-colors hover:bg-muted/60">
                    <span className="w-24 shrink-0 tabular-nums text-muted-foreground">
                      {item.date === today ? item.time : `${formatRelativeDay(item.date, today)} ${item.time}`}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{role === "patient" ? item.professionalName : item.patientName}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {showProfessional && role !== "patient" ? `${item.professionalName} · ` : ""}
                        {role === "patient" ? item.specialtyName : item.insuranceName}
                      </span>
                    </span>
                    <AppointmentStatusBadge status={item.status} />
                  </button>
                </AppointmentSheet>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
