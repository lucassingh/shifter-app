import { PageBody, PageHeader } from "@/components/layout/page-header";
import { PortalesAdmin } from "@/components/plataforma/portales-admin";
import { api } from "@/lib/api/server";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/portales");

export default async function PortalesPage() {
  await requireAbility("update", "Centro");
  const centros = await api.plataforma.centros();

  return (
    <>
      <PageHeader
        eyebrow="Plataforma"
        title="Portales y URL"
        description="La dirección pública de cada centro y si su portal está publicado. El ingreso al panel sigue la misma dirección: /<centro>/ingresar."
      />
      <PageBody>
        <PortalesAdmin centros={centros} />
      </PageBody>
    </>
  );
}
