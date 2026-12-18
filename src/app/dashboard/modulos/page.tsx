import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ModulosList } from "@/components/plataforma/modulos-list";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/modulos");

export default async function ModulosPage() {
  await requireAbility("list", "Modulo");
  return (
    <>
      <PageHeader
        eyebrow="Centro"
        title="Módulos opcionales"
        description="El turnero, la agenda y el portal vienen con Nodo Salud. Estos módulos se suman cuando el centro los necesita."
      />
      <PageBody>
        <ModulosList />
      </PageBody>
    </>
  );
}
