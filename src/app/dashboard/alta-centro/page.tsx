import { PageBody, PageHeader } from "@/components/layout/page-header";
import { AltaCentroForm } from "@/components/plataforma/alta-centro-form";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/alta-centro");

export default async function AltaCentroPage() {
  await requireRole(["superadmin"]);
  return (
    <>
      <PageHeader
        eyebrow="Plataforma"
        title="Alta de centro"
        description="Un centro nuevo nace con su propio espacio: su gente, sus pacientes y, si querés, su marca desde el primer día."
      />
      <PageBody>
        <AltaCentroForm />
      </PageBody>
    </>
  );
}
