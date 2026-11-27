import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api/server";
import type { SpecialtyArea } from "@/lib/api/types";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/especialidades");

const AREAS: { id: SpecialtyArea; label: string }[] = [
  { id: "estetica", label: "Dermatología y estética" },
  { id: "adultos", label: "Clínica y especialidades de adultos" },
  { id: "pediatria", label: "Pediatría" },
  { id: "salud-mental", label: "Terapias y salud mental" },
  { id: "odontologia", label: "Odontología" },
  { id: "estudios", label: "Estudios y vacunatorio" },
];

export default async function SpecialtiesPage() {
  await requireRole(["admin", "patient"]);
  const [specialties, professionals] = await Promise.all([api.specialties.list(), api.professionals.list()]);

  return (
    <>
      <PageHeader eyebrow="Directorio" title="Especialidades" description={`${specialties.length} especialidades en Consultorios de la Recta. Tocá una para ver quién atiende.`} />
      <PageBody>
        {AREAS.map((area) => {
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
                          <p className="truncate text-xs text-muted-foreground">{names.join(" · ")}</p>
                        </div>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{specialty.professionalCount}</span>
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
