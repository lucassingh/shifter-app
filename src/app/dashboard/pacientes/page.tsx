import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ChannelBadge } from "@/components/turnos/badges";
import { formatDni } from "@/components/turnos/people";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrlSearch, UrlSelect } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { Paginated, PatientSummary } from "@/lib/api/types";
import { businessToday, formatRelativeDay, formatShortDate } from "@/lib/dates";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";
import { withParams } from "@/lib/url";
import { normalizeText } from "@/lib/utils";

export const metadata = getRouteMetadata("/dashboard/pacientes");

const PAGE_SIZE = 15;
const str = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

/** Pacientes de un profesional: los que tienen turnos con él. */
async function patientsOf(professionalId: string, q: string | undefined, page: number): Promise<Paginated<PatientSummary>> {
  const pages = await Promise.all([1, 2, 3, 4].map((p) => api.appointments.list({ professionalId, pageSize: 100, page: p })));
  const ids = [...new Set(pages.flatMap((result) => result.data.map((item) => item.patientId)))];
  const all = await Promise.all(ids.map((id) => api.patients.get(id)));
  const term = normalizeText(q ?? "");
  const filtered = all
    .filter((item) => !term || normalizeText(`${item.fullName} ${item.dni}`).includes(term))
    .sort((a, b) => a.lastName.localeCompare(b.lastName, "es"));
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  return { data: filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), page: current, pageSize: PAGE_SIZE, total: filtered.length, totalPages };
}

export default async function PatientsPage({ searchParams }: PageProps<"/dashboard/pacientes">) {
  const params = await searchParams;
  const user = await requireRole(["admin", "professional"]);
  const today = businessToday();
  const q = str(params.q);
  const insuranceId = str(params.cobertura);
  const page = Number(str(params.page)) || 1;

  const [result, insurances] = await Promise.all([
    user.role === "professional"
      ? patientsOf(user.professionalId as string, q, page)
      : api.patients.list({ q, insuranceId, page, pageSize: PAGE_SIZE }),
    api.insurances.list(),
  ]);
  const current = { q, cobertura: insuranceId };
  const pageHref = (target: number) => withParams("/dashboard/pacientes", current, { page: target > 1 ? String(target) : undefined });

  return (
    <>
      <PageHeader
        eyebrow="Directorio"
        title={user.role === "professional" ? "Mis pacientes" : "Pacientes"}
        description={
          user.role === "professional"
            ? "Pacientes con turnos en tu agenda, con su historial."
            : "Cada paciente nuevo se da de alta solo al reservar: sin carga manual."
        }
      />
      <PageBody>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <UrlSearch placeholder="Nombre o DNI" label="Buscar pacientes" />
            {user.role === "admin" && (
              <UrlSelect
                param="cobertura"
                label="Filtrar por cobertura"
                allLabel="Todas las coberturas"
                options={insurances.map((item) => ({ value: item.id, label: item.name }))}
              />
            )}
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">{result.total} pacientes</p>
        </div>

        <Card className="overflow-hidden">
          {result.data.length === 0 ? (
            <div className="grid place-items-center gap-2 px-6 py-16 text-center">
              <Users aria-hidden className="size-6 text-muted-foreground" />
              <p className="font-medium">No encontramos pacientes</p>
              <p className="text-sm text-muted-foreground">Probá con otro nombre o DNI.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Paciente</TableHead>
                  <TableHead>DNI</TableHead>
                  <TableHead className="hidden md:table-cell">Cobertura</TableHead>
                  <TableHead className="hidden lg:table-cell">Visitas</TableHead>
                  <TableHead className="hidden lg:table-cell">Último turno</TableHead>
                  <TableHead>Próximo turno</TableHead>
                  <TableHead className="hidden xl:table-cell">Llegó por</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.data.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <Link href={`/dashboard/pacientes/${patient.id}`} className="font-medium underline-offset-4 hover:underline">
                        {patient.fullName}
                      </Link>
                      <span className="ml-2 text-xs text-muted-foreground">{patient.age} años</span>
                      {patient.tags.includes("Nuevo") && <Badge variant="success" className="ml-2">Nuevo</Badge>}
                    </TableCell>
                    <TableCell className="tabular-nums">{formatDni(patient.dni)}</TableCell>
                    <TableCell className="hidden md:table-cell">{patient.insuranceName}</TableCell>
                    <TableCell className="hidden tabular-nums lg:table-cell">
                      {patient.visits}
                      {patient.noShows > 0 && <span className="ml-1 text-xs text-danger">· {patient.noShows} ausente{patient.noShows > 1 ? "s" : ""}</span>}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{patient.lastVisit ? formatShortDate(patient.lastVisit) : "—"}</TableCell>
                    <TableCell>
                      {patient.nextAppointment ? (
                        <span>
                          {formatRelativeDay(patient.nextAppointment.date, today)} {patient.nextAppointment.time}
                          <span className="block text-xs text-muted-foreground">{patient.nextAppointment.professionalName}</span>
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell"><ChannelBadge channel={patient.channel} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        {result.totalPages > 1 && (
          <nav aria-label="Paginación" className="flex items-center justify-between text-sm">
            <p className="text-muted-foreground">Página {result.page} de {result.totalPages}</p>
            <div className="flex gap-2">
              {result.page > 1 && (
                <Button variant="outline" size="sm" asChild><Link href={pageHref(result.page - 1)} scroll={false}><ChevronLeft />Anterior</Link></Button>
              )}
              {result.page < result.totalPages && (
                <Button variant="outline" size="sm" asChild><Link href={pageHref(result.page + 1)} scroll={false}>Siguiente<ChevronRight /></Link></Button>
              )}
            </div>
          </nav>
        )}
      </PageBody>
    </>
  );
}
