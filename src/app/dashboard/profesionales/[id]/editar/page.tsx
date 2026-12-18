import { notFound } from "next/navigation";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ProfesionalForm } from "@/components/plataforma/profesional-form";
import { ApiError } from "@/lib/api/http";
import { api } from "@/lib/api/server";
import { requireAbility } from "@/lib/session/current";

export const metadata = { title: "Editar profesional" };

export default async function EditarProfesionalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAbility("update", "Professional");
  const [professional, specialties, insurances, centro] = await Promise.all([
    api.professionals.get(id).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    api.specialties.list(),
    api.insurances.list(),
    api.centro.get(),
  ]);

  return (
    <>
      <PageHeader eyebrow="Profesionales" title={`Editar a ${professional.displayName}`} description="Los cambios valen para los turnos nuevos: los que ya están dados se mantienen." />
      <PageBody>
        <ProfesionalForm professional={professional} specialties={specialties} insurances={insurances} consultorios={centro.consultorios} />
      </PageBody>
    </>
  );
}
