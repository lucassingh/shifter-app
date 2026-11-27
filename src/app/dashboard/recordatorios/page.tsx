import { BellRing, CalendarCheck2, Recycle, UserRoundX } from "lucide-react";
import { Stat } from "@/components/inicio/pieces";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrlTabs } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { ReminderStatus } from "@/lib/api/types";
import { formatShortDate } from "@/lib/dates";
import { formatPercent, formatRelativeTime } from "@/lib/format";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";
import { REMINDER_STATUS } from "@/lib/turnos/labels";
import { withParams } from "@/lib/url";

export const metadata = getRouteMetadata("/dashboard/recordatorios");

const FILTERS: { value: string; label: string; status?: ReminderStatus }[] = [
  { value: "todos", label: "Todos" },
  { value: "programados", label: "Programados", status: "scheduled" },
  { value: "confirmados", label: "Confirmaron", status: "confirmed" },
  { value: "sin-respuesta", label: "Sin respuesta", status: "no-answer" },
  { value: "cancelados", label: "Cancelaron", status: "cancelled" },
];

export default async function RemindersPage({ searchParams }: PageProps<"/dashboard/recordatorios">) {
  const params = await searchParams;
  await requireRole(["admin"]);
  const filter = FILTERS.find((item) => item.value === params.estado) ?? FILTERS[0];
  const [stats, reminders] = await Promise.all([api.reminders.stats(), api.reminders.list(filter.status, 60)]);

  return (
    <>
      <PageHeader
        eyebrow="Comunicación"
        title="Recordatorios"
        description="48 y 24 horas antes de cada turno, el paciente confirma, cambia o cancela con un toque. El lugar que se libera vuelve a ofrecerse."
      />
      <PageBody>
        <section aria-label="Indicadores de recordatorios" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat icon={BellRing} label="Enviados, 30 días" value={String(stats.sent30d)} hint="Por WhatsApp, automáticos" />
          <Stat icon={CalendarCheck2} label="Confirman su turno" value={formatPercent(stats.confirmedRate)} hint="Con un toque desde el mensaje" />
          <Stat icon={Recycle} label="Lugares recuperados" value={String(stats.freedSlotsReused)} hint="Cancelaciones que se volvieron a ocupar" />
          <Stat
            icon={UserRoundX}
            label="Ausentismo"
            value={formatPercent(stats.noShowNow)}
            trend={{ text: `antes ${formatPercent(stats.noShowBefore)}`, good: stats.noShowNow < stats.noShowBefore }}
            hint="últimas 2 semanas"
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Así lo recibe el paciente</CardTitle>
                <CardDescription>Plantilla aprobada por WhatsApp, con botones.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-2xl bg-[color-mix(in_oklab,var(--accent)_14%,var(--canvas))] p-4">
                <div className="rounded-2xl rounded-tl-md bg-surface p-3.5 text-sm shadow-card">
                  <p className="font-semibold">Bilbao + Bourdichon</p>
                  <p className="mt-1">Hola Francisco 👋 Te recordamos tu turno de mañana a las 10:15 con el Dr. Fernando Bilbao (Dermatología), en Consultorios de la Recta.</p>
                  <p className="mt-2">¿Confirmás tu asistencia?</p>
                  <div className="mt-3 grid gap-1.5 border-t border-border pt-2 text-center text-sm font-medium text-primary">
                    <span>Confirmo</span>
                    <span>Necesito cambiarlo</span>
                    <span>Cancelar</span>
                  </div>
                </div>
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {["48 horas antes", "24 horas antes", "2 horas antes (opcional)"].map((item, index) => (
                  <li key={item} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    {item}
                    <Badge variant={index < 2 ? "success" : "outline"} dot>{index < 2 ? "Activo" : "Apagado"}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <UrlTabs
              label="Filtrar recordatorios"
              active={filter.value}
              items={FILTERS.map((item) => ({
                value: item.value,
                label: item.label,
                href: withParams("/dashboard/recordatorios", {}, { estado: item.value === "todos" ? undefined : item.value }),
              }))}
            />
            <Card className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Paciente</TableHead>
                    <TableHead className="hidden md:table-cell">Profesional</TableHead>
                    <TableHead>Turno</TableHead>
                    <TableHead>Envío</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reminders.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.patientName}</TableCell>
                      <TableCell className="hidden md:table-cell">{item.professionalName}</TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums">{formatShortDate(item.appointmentDate)} {item.appointmentTime}</TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {item.kind} · {item.status === "scheduled" ? "programado" : formatRelativeTime(item.sendAt)}
                      </TableCell>
                      <TableCell><Badge variant={REMINDER_STATUS[item.status].tone} dot>{REMINDER_STATUS[item.status].label}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  );
}
