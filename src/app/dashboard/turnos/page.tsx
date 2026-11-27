import { CalendarPlus, ChevronLeft, ChevronRight, ListChecks } from "lucide-react";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { AppointmentSheet } from "@/components/turnos/appointment-sheet";
import { AppointmentStatusBadge, ChannelBadge } from "@/components/turnos/badges";
import { formatDni } from "@/components/turnos/people";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrlSearch, UrlSelect, UrlTabs } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { AppointmentStatus, AppointmentsQuery } from "@/lib/api/types";
import { addDays, businessToday, capitalize, formatRelativeDay } from "@/lib/dates";
import { getRouteMetadata } from "@/lib/navigation";
import { withParams } from "@/lib/url";
import { getCurrentUser } from "@/lib/session/current";
import { APPOINTMENT_STATUS } from "@/lib/turnos/labels";

export const metadata = getRouteMetadata("/dashboard/turnos");

const RANGES = [
  { value: "proximos", label: "Próximos" },
  { value: "hoy", label: "Hoy" },
  { value: "manana", label: "Mañana" },
  { value: "pasados", label: "Pasados" },
  { value: "todos", label: "Todos" },
] as const;

const PAGE_SIZE = 15;
const str = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

export default async function AppointmentsPage({ searchParams }: PageProps<"/dashboard/turnos">) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const today = businessToday();

  const range = RANGES.some((item) => item.value === params.rango) ? (params.rango as string) : "proximos";
  const status = str(params.estado) as AppointmentStatus | undefined;
  const page = Number(str(params.page)) || 1;
  const q = str(params.q);
  const professionalParam = str(params.profesional);

  const query: AppointmentsQuery = { status, q, page, pageSize: PAGE_SIZE };
  if (range === "proximos") query.from = today;
  if (range === "hoy") query.date = today;
  if (range === "manana") query.date = addDays(today, 1);
  if (range === "pasados") query.to = addDays(today, -1);
  if (user.role === "professional") query.professionalId = user.professionalId;
  else if (user.role === "patient") query.patientId = user.patientId;
  else query.professionalId = professionalParam;

  const [result, professionals] = await Promise.all([
    api.appointments.list(query),
    user.role === "admin" ? api.professionals.list() : Promise.resolve([]),
  ]);

  const isPatient = user.role === "patient";
  const current = { rango: range === "proximos" ? undefined : range, estado: status, q, profesional: professionalParam };
  const pageHref = (target: number) =>
    withParams("/dashboard/turnos", current, { page: target > 1 ? String(target) : undefined });

  return (
    <>
      <PageHeader
        eyebrow={isPatient ? "Tus turnos" : "Operación"}
        title={user.role === "admin" ? "Turnos" : "Mis turnos"}
        description={
          isPatient
            ? "Confirmá, cancelá o agregá tus turnos al calendario."
            : "Tocá un turno para confirmarlo, marcar la llegada o cancelarlo."
        }
        actions={
          <Button asChild>
            <Link href="/dashboard/nuevo-turno">
              <CalendarPlus />
              {isPatient ? "Sacar turno" : "Nuevo turno"}
            </Link>
          </Button>
        }
      />
      <PageBody>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <UrlTabs
            label="Período"
            active={range}
            items={RANGES.map((item) => ({
              value: item.value,
              label: item.label,
              href: withParams("/dashboard/turnos", current, {
                rango: item.value === "proximos" ? undefined : item.value,
                page: undefined,
              }),
            }))}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            {!isPatient && <UrlSearch placeholder="Paciente, DNI o profesional" label="Buscar turnos" />}
            {user.role === "admin" && (
              <UrlSelect
                param="profesional"
                label="Filtrar por profesional"
                allLabel="Todos los profesionales"
                options={professionals.map((item) => ({ value: item.id, label: item.displayName }))}
              />
            )}
            <UrlSelect
              param="estado"
              label="Filtrar por estado"
              allLabel="Todos los estados"
              options={Object.entries(APPOINTMENT_STATUS).map(([value, item]) => ({ value, label: item.label }))}
              className="sm:w-44"
            />
          </div>
        </div>

        <Card className="overflow-hidden">
          {result.data.length === 0 ? (
            <div className="grid place-items-center gap-2 px-6 py-16 text-center">
              <ListChecks aria-hidden className="size-6 text-muted-foreground" />
              <p className="font-medium">No hay turnos con estos filtros</p>
              <p className="text-sm text-muted-foreground">Cambiá el período o el estado.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha y hora</TableHead>
                  {!isPatient && <TableHead>Paciente</TableHead>}
                  {user.role !== "professional" && <TableHead>Profesional</TableHead>}
                  <TableHead className="hidden md:table-cell">Cobertura</TableHead>
                  <TableHead className="hidden xl:table-cell">Canal</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-0"><span className="sr-only">Acciones</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="whitespace-nowrap">
                      <span className="font-medium">{capitalize(formatRelativeDay(item.date, today))}</span>
                      <span className="ml-2 tabular-nums text-muted-foreground">{item.time}</span>
                    </TableCell>
                    {!isPatient && (
                      <TableCell>
                        <span className="block font-medium">{item.patientName}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">DNI {formatDni(item.patientDni)}</span>
                      </TableCell>
                    )}
                    {user.role !== "professional" && (
                      <TableCell>
                        <span className="block">{item.professionalName}</span>
                        <span className="text-xs text-muted-foreground">{item.specialtyName}</span>
                      </TableCell>
                    )}
                    <TableCell className="hidden md:table-cell">{item.insuranceName}</TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <ChannelBadge channel={item.channel} afterHours={item.bookedAfterHours} />
                    </TableCell>
                    <TableCell>
                      <AppointmentStatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      <AppointmentSheet appointment={item} role={user.role} today={today}>
                        <Button variant="ghost" size="sm" aria-label={`Ver turno de ${item.patientName}, ${item.date} ${item.time}`}>
                          Ver
                        </Button>
                      </AppointmentSheet>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        {result.totalPages > 1 && (
          <nav aria-label="Paginación" className="flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              Página {result.page} de {result.totalPages} · {result.total} turnos
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild={result.page > 1} disabled={result.page <= 1}>
                {result.page > 1 ? (
                  <Link href={pageHref(result.page - 1)} scroll={false}><ChevronLeft />Anterior</Link>
                ) : (
                  <span><ChevronLeft />Anterior</span>
                )}
              </Button>
              <Button variant="outline" size="sm" asChild={result.page < result.totalPages} disabled={result.page >= result.totalPages}>
                {result.page < result.totalPages ? (
                  <Link href={pageHref(result.page + 1)} scroll={false}>Siguiente<ChevronRight /></Link>
                ) : (
                  <span>Siguiente<ChevronRight /></span>
                )}
              </Button>
            </div>
          </nav>
        )}
      </PageBody>
    </>
  );
}
