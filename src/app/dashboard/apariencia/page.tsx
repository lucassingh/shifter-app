import { PageBody, PageHeader } from "@/components/layout/page-header";
import { AparienciaForm } from "@/components/plataforma/apariencia-form";
import { api } from "@/lib/api/server";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/apariencia");

export default async function AparienciaPage() {
  await requireAbility("update", "Apariencia");
  const centro = await api.centro.get();

  return (
    <>
      <PageHeader
        eyebrow="Centro"
        title="Apariencia"
        description="Tu color, tu logo y tu favicon en el panel, en la pantalla de ingreso y en la pestaña del navegador. Tus pacientes ven tu marca, no la nuestra."
      />
      <PageBody>
        <AparienciaForm centro={centro} />
      </PageBody>
    </>
  );
}
