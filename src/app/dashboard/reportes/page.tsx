import { DailyChannelsChart } from "@/components/inicio/pieces";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { OccupancyBar } from "@/components/turnos/people";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UrlTabs } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { ReportData } from "@/lib/api/types";
import { formatShortDate } from "@/lib/dates";
import { formatPercent } from "@/lib/format";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";
import { cn } from "@/lib/utils";

export const metadata = getRouteMetadata("/dashboard/reportes");

const RANGES = [7, 30, 56];
const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default async function ReportsPage({ searchParams }: PageProps<"/dashboard/reportes">) {
  const params = await searchParams;
  await requireRole(["admin"]);
  const days = RANGES.includes(Number(params.dias)) ? Number(params.dias) : 30;
  const report = await api.reports(days);

  return (
    <>
      <PageHeader
        eyebrow="Gestión"
        title="Reportes"
        description="Cómo reservan los pacientes, cuánto se ocupa cada agenda y cómo baja el ausentismo."
        actions={
          <UrlTabs
            label="Período"
            active={String(days)}
            items={RANGES.map((value) => ({ value: String(value), label: `${value} días`, href: value === 30 ? "/dashboard/reportes" : `/dashboard/reportes?dias=${value}` }))}
          />
        }
      />
      <PageBody>
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Ausentismo por semana</CardTitle>
                <CardDescription>La línea punteada es el 19 % del sistema anterior, sin recordatorios.</CardDescription>
              </div>
            </CardHeader>
            <CardContent><NoShowChart data={report.noShowByWeek} /></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Turnos por día y canal</CardTitle>
                <CardDescription>Últimos {days} días.</CardDescription>
              </div>
            </CardHeader>
            <CardContent><DailyChannelsChart data={report.daily} /></CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>¿Cuándo reservan los pacientes?</CardTitle>
              <CardDescription>
                {formatPercent(report.afterHoursShare)} de las reservas se hicieron con la recepción cerrada (fuera de lunes a viernes de 9 a 13 h). La franja de atención humana está marcada.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent><Heatmap data={report.heatmap} /></CardContent>
        </Card>

        <div className="grid gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader><CardTitle>Ocupación por especialidad</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {report.bySpecialty.slice(0, 12).map((item) => (
                  <li key={item.id} className="grid grid-cols-[minmax(0,12rem)_minmax(0,1fr)_4rem] items-center gap-3 text-sm">
                    <span className="truncate">{item.label}</span>
                    <OccupancyBar value={item.occupancy} label={`Ocupación de ${item.label}`} />
                    <span className="text-right tabular-nums text-muted-foreground">{item.appointments}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Con cuánta anticipación reservan</CardTitle></CardHeader>
            <CardContent><Bars data={report.leadTime} /></CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Profesionales con más turnos</CardTitle></CardHeader>
          <CardContent>
            <ol className="grid gap-x-8 gap-y-3 md:grid-cols-2">
              {report.topProfessionals.map((item, index) => (
                <li key={item.id} className="flex items-center gap-3 text-sm">
                  <span className="w-5 text-right tabular-nums text-muted-foreground">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                  <span className="tabular-nums text-muted-foreground">{item.appointments} turnos</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </PageBody>
    </>
  );
}

function NoShowChart({ data }: { data: ReportData["noShowByWeek"] }) {
  const max = 0.22;
  const baseline = 0.19;
  return (
    <figure>
      <div
        role="img"
        aria-label={`Ausentismo semanal: de ${formatPercent(data[0]?.rate ?? 0)} a ${formatPercent(data.at(-1)?.rate ?? 0)}. Línea base del sistema anterior: 19 %.`}
        className="relative flex h-48 items-end gap-2 border-b border-border"
      >
        <div className="absolute inset-x-0 border-t-2 border-dashed border-danger/60" style={{ bottom: `${(baseline / max) * 100}%` }}>
          <span className="absolute -top-5 right-0 text-[11px] font-medium text-danger">Antes 19 %</span>
        </div>
        {data.map((item) => (
          <div key={item.week} className="flex h-full flex-1 flex-col justify-end gap-1">
            <span className="text-center text-[11px] tabular-nums text-muted-foreground">{Math.round(item.rate * 100)}%</span>
            <div className="rounded-t-md bg-primary" style={{ height: `${(item.rate / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex gap-2 text-[11px] text-muted-foreground">
        {data.map((item) => (
          <span key={item.week} className="flex-1 text-center">{formatShortDate(item.week).replace(/^\w+\s/, "")}</span>
        ))}
      </figcaption>
    </figure>
  );
}

function Heatmap({ data }: { data: ReportData["heatmap"] }) {
  const max = Math.max(1, ...data.map((cell) => cell.value));
  const hours = Array.from({ length: 24 }, (_, hour) => hour);
  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full min-w-[640px] border-separate border-spacing-[3px] text-[11px]">
        <caption className="sr-only">Reservas por día de la semana y hora del día</caption>
        <thead>
          <tr>
            <th scope="col" className="w-10" />
            {hours.map((hour) => (
              <th key={hour} scope="col" className="font-normal tabular-nums text-muted-foreground">{hour % 3 === 0 ? hour : ""}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {WEEKDAYS.map((label, index) => (
            <tr key={label}>
              <th scope="row" className="pr-1 text-left font-medium text-muted-foreground">{label}</th>
              {hours.map((hour) => {
                const cell = data.find((item) => item.weekday === index + 1 && item.hour === hour);
                const value = cell?.value ?? 0;
                const office = index < 5 && hour >= 9 && hour < 13;
                return (
                  <td
                    key={hour}
                    title={`${label} ${hour} h: ${value} reservas`}
                    className={cn("h-6 rounded-[4px]", office && "ring-1 ring-secondary/60")}
                    style={{ background: `color-mix(in oklab, var(--primary) ${Math.round((value / max) * 85) + 4}%, var(--muted))` }}
                  >
                    <span className="sr-only">{value}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bars({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <ul className="space-y-3">
      {data.map((item) => (
        <li key={item.label} className="space-y-1 text-sm">
          <div className="flex justify-between"><span>{item.label}</span><span className="tabular-nums text-muted-foreground">{Math.round((item.value / total) * 100)} %</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-secondary" style={{ width: `${(item.value / total) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
