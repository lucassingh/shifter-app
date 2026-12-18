import { CalendarPlus, CircleCheck, MessageCircle, MessageSquareWarning, Pencil, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { AppointmentStatusBadge } from "@/components/turnos/badges";
import { OccupancyBar } from "@/components/turnos/people";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError } from "@/lib/api/http";
import { api } from "@/lib/api/server";
import { describeRule } from "@/lib/booking/rules";
import { addDays, businessToday, capitalize, formatCurrency, formatRelativeDay, formatShortDate } from "@/lib/dates";
import { formatPercent } from "@/lib/format";
import { requireAbility } from "@/lib/session/current";

const WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default async function ProfessionalPage({ params }: PageProps<"/dashboard/profesionales/[id]">) {
  const { id } = await params;
  // La API devuelve 404 si la sesión no puede ver a este profesional (un profesional solo ve su ficha).
  const { ability } = await requireAbility("read", "Professional");
  const professional = await api.professionals.get(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });

  const today = businessToday();
  // El equipo ve indicadores y próximos turnos; el paciente, la cartilla.
  const isStaff = ability.can("list", "Patient");
  const puedeSacarTurno = ability.can("create", "Appointment") && professional.bookingMode === "online";
  const [insurances, professionals, availability, upcoming] = await Promise.all([
    api.insurances.list(),
    api.professionals.list(),
    api.professionals.availability(professional.id, undefined, 14),
    isStaff
      ? api.appointments.list({ professionalId: professional.id, from: today, to: addDays(today, 6), pageSize: 12 })
      : Promise.resolve(null),
  ]);

  const accepted = insurances.filter((item) => professional.insuranceIds.includes(item.id));
  const schedule = [...professional.schedule].sort((a, b) => a.weekday - b.weekday || a.from.localeCompare(b.from));
  const nextDays = availability.slice(0, 3);
  const bookHref = `/dashboard/nuevo-turno?profesional=${professional.id}`;

  return (
    <>
      <PageHeader
        eyebrow={professional.specialtyNames.join(" · ")}
        title={professional.displayName}
        description={`${professional.room} · ${professional.license === "—" ? "Servicio del centro" : `Matrícula ${professional.license}`} · Consulta particular ${formatCurrency(professional.privateFee)}`}
        actions={
          <>
            {ability.can("update", "Professional") && (
              <Button variant="outline" asChild>
                <Link href={`/dashboard/profesionales/${professional.id}/editar`}>
                  <Pencil />
                  Editar
                </Link>
              </Button>
            )}
            {puedeSacarTurno && (
              <Button asChild>
                <Link href={bookHref}>
                  <CalendarPlus />
                  Sacar turno
                </Link>
              </Button>
            )}
          </>
        }
      />
      <PageBody>
        {isStaff && professional.bookingMode === "online" && (
          <section aria-label="Indicadores" className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-[13px] font-medium text-muted-foreground">Ocupación de la semana</p>
              <p className="mt-2 text-[1.75rem] font-semibold leading-none tracking-tight">{formatPercent(professional.occupancy)}</p>
              <div className="mt-3">
                <OccupancyBar value={professional.occupancy} label="Ocupación de la semana" />
              </div>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] font-medium text-muted-foreground">Ausentismo, últimos 30 días</p>
              <p className="mt-2 text-[1.75rem] font-semibold leading-none tracking-tight">{formatPercent(professional.noShowRate)}</p>
              <p className="mt-3 text-xs text-muted-foreground">Con recordatorios automáticos 48 y 24 h antes.</p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] font-medium text-muted-foreground">Turnos este mes</p>
              <p className="mt-2 text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums">{professional.appointmentsThisMonth}</p>
              <p className="mt-3 text-xs text-muted-foreground">Sin contar cancelados.</p>
            </Card>
          </section>
        )}

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            {professional.bookingMode === "online" ? (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Próximos turnos libres</CardTitle>
                    <CardDescription>{puedeSacarTurno ? "Tocá un horario para reservarlo." : "Los pacientes los reservan desde el portal o por WhatsApp."}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {nextDays.length === 0 && <p className="text-sm text-muted-foreground">No hay turnos libres en los próximos 14 días.</p>}
                  {nextDays.map((day) => (
                    <div key={day.date} className="space-y-2">
                      <p className="text-[13px] font-medium">{capitalize(formatRelativeDay(day.date))}</p>
                      <ul className="flex flex-wrap gap-2">
                        {day.slots.slice(0, 10).map((time) => (
                          <li key={time}>
                            {puedeSacarTurno ? (
                              <Link
                                href={`${bookHref}&fecha=${day.date}&hora=${time}`}
                                className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-surface px-3 text-sm tabular-nums shadow-card transition-[background-color,border-color,scale] duration-150 ease-snappy hover:border-primary hover:bg-primary/10 active:scale-[0.97]"
                              >
                                {time}
                              </Link>
                            ) : (
                              <span className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm tabular-nums text-muted-foreground">
                                {time}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : (
              <Card className="p-5">
                <p className="font-medium">Atención por orden de llegada</p>
                <p className="mt-1 text-sm text-muted-foreground">{professional.note}</p>
              </Card>
            )}

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Reglas de atención</CardTitle>
                  <CardDescription>Se aplican solas al dar el turno, en la web, en WhatsApp y en recepción.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-lg border border-dashed border-border-strong p-4">
                  <p className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
                    <MessageSquareWarning aria-hidden className="size-4" />
                    Antes: aviso para que el paciente lo lea
                  </p>
                  {professional.legacyNote ? (
                    <p className="font-mono text-xs leading-relaxed text-danger">“{professional.legacyNote}”</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">Sin avisos en el sistema anterior.</p>
                  )}
                  {professional.legacyWhatsapp && (
                    <p className="text-xs text-muted-foreground">
                      Derivaba los pedidos a su WhatsApp personal ({professional.legacyWhatsapp}). Ahora entran por el WhatsApp del centro.
                    </p>
                  )}
                </div>
                <div className="space-y-2 rounded-lg bg-success/5 p-4 ring-1 ring-success/15">
                  <p className="flex items-center gap-2 text-[13px] font-medium text-success">
                    <CircleCheck aria-hidden className="size-4" />
                    Ahora: reglas que el sistema aplica
                  </p>
                  {professional.rules.length ? (
                    <ul className="space-y-1.5 text-sm">
                      {professional.rules.map((rule) => (
                        <li key={rule.kind} className="flex gap-2">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-success" />
                          {describeRule(rule, insurances, professionals)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">Sin condiciones especiales: cualquier paciente puede reservar.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {upcoming && (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Turnos de los próximos 7 días</CardTitle>
                    <CardDescription>{upcoming.total} turnos en agenda.</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/dashboard/turnos?profesional=${professional.id}`}>Ver todos</Link>
                  </Button>
                </CardHeader>
                <CardContent className="pt-3">
                  <ul className="divide-y divide-border">
                    {upcoming.data.map((item) => (
                      <li key={item.id} className="flex items-center gap-3 py-2.5 text-sm">
                        <span className="w-28 shrink-0 tabular-nums text-muted-foreground">
                          {formatShortDate(item.date)} · {item.time}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-medium">{item.patientName}</span>
                        <span className="hidden text-xs text-muted-foreground sm:inline">{item.insuranceName}</span>
                        <AppointmentStatusBadge status={item.status} />
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Horario de atención</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="divide-y divide-border text-sm">
                  {schedule.map((block) => (
                    <div key={`${block.weekday}-${block.from}`} className="flex justify-between py-2">
                      <dt>{WEEKDAYS[block.weekday]}</dt>
                      <dd className="tabular-nums text-muted-foreground">
                        {block.from} a {block.to}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-xs text-muted-foreground">Turnos de {professional.slotMinutes} minutos.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck aria-hidden className="size-4 text-primary" />
                    Coberturas
                  </CardTitle>
                  <CardDescription>{accepted.length} aceptadas</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-wrap gap-1.5">
                  {accepted.map((item) => (
                    <li key={item.id}>
                      <Badge variant={item.id === "particular" ? "primary" : "outline"}>{item.name}</Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {professional.note && professional.bookingMode === "online" && (
              <Card className="flex gap-3 p-5 text-sm">
                <MessageCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <p>{professional.note}</p>
              </Card>
            )}
          </div>
        </div>
      </PageBody>
    </>
  );
}
