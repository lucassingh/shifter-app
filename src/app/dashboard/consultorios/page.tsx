import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ConsultoriosAdmin } from "@/components/plataforma/consultorios-admin";
import { api } from "@/lib/api/server";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/consultorios");

export default async function ConsultoriosPage() {
  await requireAbility("list", "Consultorio");
  const [centro, professionals] = await Promise.all([api.centro.get(), api.professionals.list()]);
  const enUso = Object.fromEntries(
    centro.consultorios.map((item) => [item.id, professionals.filter((pro) => pro.room === item.nombre).map((pro) => pro.displayName)]),
  );

  return (
    <>
      <PageHeader
        eyebrow="Centro"
        title="Consultorios"
        description="Los consultorios y salas del centro. Cada profesional atiende en uno; el paciente lo ve en su turno y en el recordatorio."
      />
      <PageBody>
        <ConsultoriosAdmin consultorios={centro.consultorios} enUso={enUso} />
      </PageBody>
    </>
  );
}
