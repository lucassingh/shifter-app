import { CalendarPlus, ChevronRight, Clock, ShieldCheck, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { OccupancyBar, ProfessionalAvatar } from "@/components/turnos/people";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UrlSearch, UrlSelect } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { ProfessionalSummary } from "@/lib/api/types";
import { formatRelativeDay } from "@/lib/dates";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/profesionales");

export default async function ProfessionalsPage({ searchParams }: PageProps<"/dashboard/profesionales">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const specialtyId = typeof params.especialidad === "string" ? params.especialidad : undefined;

  const { user, ability } = await requireAbility("list", "Professional");
  const [professionals, specialties] = await Promise.all([
    api.professionals.list({ q, specialtyId }),
    api.specialties.list(),
  ]);
  const isPatient = Boolean(user.patientId);
  const puedeSacarTurno = ability.can("create", "Appointment");

  return (
    <>
      <PageHeader
        eyebrow="Directorio"
        title={isPatient ? "Cartilla" : "Profesionales"}
        description={
          isPatient
            ? "Elegí con quién atenderte, mirá sus coberturas y sacá turno al instante."
            : "Horarios, coberturas y reglas de atención de cada profesional del centro."
        }
        actions={
          <>
            {ability.can("create", "Professional") && (
              <Button variant="outline" asChild>
                <Link href="/dashboard/profesionales/nuevo">
                  <UserPlus />
                  Nuevo profesional
                </Link>
              </Button>
            )}
            {puedeSacarTurno && (
              <Button asChild>
                <Link href="/dashboard/nuevo-turno">
                  <CalendarPlus />
                  Sacar turno
                </Link>
              </Button>
            )}
          </>
        }
      />
      <PageBody>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row">
            <UrlSearch placeholder="Buscar por nombre o especialidad" label="Buscar profesionales" />
            <UrlSelect
              param="especialidad"
              label="Filtrar por especialidad"
              allLabel="Todas las especialidades"
              options={specialties.map((item) => ({ value: item.id, label: item.name }))}
            />
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {professionals.length} {professionals.length === 1 ? "profesional" : "profesionales"}
          </p>
        </div>

        {professionals.length === 0 ? (
          <Card className="grid place-items-center gap-2 px-6 py-16 text-center">
            <Users aria-hidden className="size-6 text-muted-foreground" />
            <p className="font-medium">No encontramos profesionales con ese filtro</p>
            <p className="text-sm text-muted-foreground">Probá con otra especialidad o borrá la búsqueda.</p>
          </Card>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {professionals.map((professional) => (
              <li key={professional.id}>
                <ProfessionalCard professional={professional} showStats={ability.can("list", "Patient")} />
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </>
  );
}

function ProfessionalCard({
  professional,
  showStats,
}: {
  professional: ProfessionalSummary;
  showStats: boolean;
}) {
  const online = professional.bookingMode === "online";
  return (
    <Card className="group flex h-full flex-col gap-4 p-5 transition-[box-shadow,border-color] duration-200 hover:border-border-strong hover:shadow-popover">
      <div className="flex items-start gap-3">
        <ProfessionalAvatar name={professional.displayName} colorIndex={professional.colorIndex} />
        <div className="min-w-0 flex-1">
          <Link
            href={`/dashboard/profesionales/${professional.id}`}
            className="block truncate font-semibold tracking-tight after:absolute after:inset-0 after:rounded-xl"
          >
            {professional.displayName}
          </Link>
          <p className="truncate text-[13px] text-muted-foreground">{professional.specialtyNames.join(" · ")}</p>
        </div>
        <ChevronRight
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-snappy group-hover:translate-x-0.5"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {online ? (
          <Badge variant="success" dot>
            Turnos online
          </Badge>
        ) : (
          <Badge variant="neutral" dot>
            Por orden de llegada
          </Badge>
        )}
        <Badge variant="outline">
          <ShieldCheck aria-hidden className="size-3" />
          {professional.insuranceIds.length - 1} coberturas
        </Badge>
        {professional.rules.length > 0 && <Badge variant="primary">{professional.rules.length} reglas</Badge>}
      </div>

      <div className="mt-auto space-y-3 border-t border-border pt-3">
        <p className="flex items-center gap-2 text-[13px]">
          <Clock aria-hidden className="size-3.5 text-muted-foreground" />
          {online && professional.nextAvailable ? (
            <span>
              Próximo turno:{" "}
              <span className="font-medium">
                {formatRelativeDay(professional.nextAvailable.date)} · {professional.nextAvailable.time}
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">{professional.note ?? "Sin turnos libres en 30 días"}</span>
          )}
        </p>
        {showStats && online && (
          <OccupancyBar value={professional.occupancy} label={`Ocupación de la semana de ${professional.displayName}`} />
        )}
      </div>
    </Card>
  );
}
