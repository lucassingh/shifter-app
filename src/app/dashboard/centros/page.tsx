import { Building2 } from "lucide-react";
import Link from "next/link";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { CentrosAdmin } from "@/components/plataforma/centros-admin";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/server";
import { businessToday } from "@/lib/dates";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/centros");

export default async function CentrosPage() {
  await requireAbility("list", "Centro");
  const centros = await api.plataforma.centros();

  return (
    <>
      <PageHeader
        eyebrow="Plataforma"
        title="Centros"
        description="Cada centro es una cuenta aislada. Suspender uno corta el acceso de su gente y de sus pacientes, y su portal avisa que no está disponible."
        actions={
          <Button asChild>
            <Link href="/dashboard/alta-centro">
              <Building2 />
              Alta de centro
            </Link>
          </Button>
        }
      />
      <PageBody>
        <CentrosAdmin centros={centros} today={businessToday()} />
      </PageBody>
    </>
  );
}
