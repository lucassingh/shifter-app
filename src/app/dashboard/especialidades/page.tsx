import { ChevronRight, Stethoscope } from "lucide-react";
import Link from "next/link";
import { AccionesDeCatalogo, NuevoEnCatalogo } from "@/components/catalogo/catalogo-admin";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api/server";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";
import { SPECIALTY_AREAS } from "@/lib/turnos/labels";

export const metadata = getRouteMetadata("/dashboard/especialidades");

export default async function SpecialtiesPage() {
  const { ability } = await requireAbility("list", "Specialty");
  const [specialties, professionals] = await Promise.all([api.specialties.list(), api.professionals.list()]);
  const puede = {
    crear: ability.can("create", "Specialty"),
    editar: ability.can("update", "Specialty"),
    borrar: ability.can("delete", "Specialty"),
  };
  const cantidad = specialties.length === 1 ? "1 especialidad" : `${specialties.length} especialidades`;

  return (
    <>
      <PageHeader
        eyebrow="Directorio"
        title="Especialidades"
        description={specialties.length > 0 ? `${cantidad} en el centro. Tocá una para ver quién atiende.` : "Las especialidades que atiende el centro."}
        actions={puede.crear && specialties.length > 0 ? <NuevoEnCatalogo tipo="especialidad" /> : undefined}
      />
      <PageBody>
        {specialties.length === 0 && (
          <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
              <Stethoscope aria-hidden className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">Todavía no hay especialidades</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {puede.crear
                  ? "Cargalas para armar la cartilla y asignarlas a cada profesional."
                  : "El centro todavía no cargó su cartilla."}
              </p>
            </div>
            {puede.crear && <NuevoEnCatalogo tipo="especialidad" />}
          </Card>
        )}
        {SPECIALTY_AREAS.map((area) => {
          const list = specialties.filter((item) => item.area === area.id);
          if (list.length === 0) return null;
          return (
            <section key={area.id} aria-labelledby={`area-${area.id}`} className="space-y-3">
              <h2 id={`area-${area.id}`} className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{area.label}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((specialty) => {
                  const names = professionals.filter((pro) => pro.specialtyIds.includes(specialty.id)).map((pro) => pro.displayName);
                  return (
                    <li key={specialty.id}>
                      <Card className="group relative flex items-center gap-3 p-4 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-popover">
                        <div className="min-w-0 flex-1">
                          <Link href={`/dashboard/profesionales?especialidad=${specialty.id}`} className="font-medium after:absolute after:inset-0 after:rounded-xl">
                            {specialty.name}
                          </Link>
                          <p className="truncate text-xs text-muted-foreground">{names.length > 0 ? names.join(" · ") : "Sin profesionales asignados"}</p>
                        </div>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{specialty.professionalCount}</span>
                        <AccionesDeCatalogo registro={{ tipo: "especialidad", item: specialty }} editar={puede.editar} borrar={puede.borrar} />
                        <ChevronRight aria-hidden className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </PageBody>
    </>
  );
}
