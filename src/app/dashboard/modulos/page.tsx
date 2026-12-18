import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ModulosList } from "@/components/plataforma/modulos-list";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/modulos");

export default async function ModulosPage() {
  await requireRole(["admin"]);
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
