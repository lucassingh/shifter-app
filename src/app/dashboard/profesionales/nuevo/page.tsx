import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ProfesionalForm } from "@/components/plataforma/profesional-form";
import { api } from "@/lib/api/server";
import { requireAbility } from "@/lib/session/current";

export const metadata = { title: "Nuevo profesional" };

export default async function NuevoProfesionalPage() {
  await requireAbility("create", "Professional");
  const [specialties, insurances, centro] = await Promise.all([api.specialties.list(), api.insurances.list(), api.centro.get()]);

  return (
    <>
      <PageHeader
        eyebrow="Profesionales"
        title="Nuevo profesional"
        description="Con su agenda, sus coberturas y sus reglas cargadas, el turnero ya puede darle turnos por web y por la recepción."
      />
      <PageBody>
        <ProfesionalForm specialties={specialties} insurances={insurances} consultorios={centro.consultorios} />
      </PageBody>
    </>
  );
}
