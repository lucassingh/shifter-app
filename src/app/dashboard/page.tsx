import { Building2, CalendarDays, CalendarPlus } from "lucide-react";
import Link from "next/link";
import { AdminHome, PatientHome, ProfessionalHome } from "@/components/inicio/homes";
import { PlataformaHome } from "@/components/inicio/plataforma-home";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { businessNowTime, businessToday, capitalize, formatLongDate } from "@/lib/dates";
import { getRouteMetadata } from "@/lib/navigation";
import { getCurrentUser } from "@/lib/session/current";
import { ROLE_HOME_DESCRIPTION } from "@/lib/session/users";

export const metadata = getRouteMetadata("/dashboard");

function greeting(time: string) {
  const hour = Number(time.slice(0, 2));
  if (hour < 13) return "Buen día";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

export default async function HomePage() {
  const user = await getCurrentUser();
  const today = businessToday();
  const date = formatLongDate(today);

  return (
    <>
      <PageHeader
        eyebrow={capitalize(date)}
        title={`${greeting(businessNowTime())}, ${user.greetingName}`}
        description={ROLE_HOME_DESCRIPTION[user.role]}
        actions={
          user.role === "superadmin" ? (
            <Button asChild>
              <Link href="/dashboard/alta-centro">
                <Building2 />
                Alta de centro
              </Link>
            </Button>
          ) : (
          <>
            {user.role !== "patient" && (
              <Button variant="outline" asChild>
                <Link href="/dashboard/agenda"><CalendarDays />Agenda</Link>
              </Button>
            )}
            <Button asChild>
              <Link href="/dashboard/nuevo-turno">
                <CalendarPlus />
                {user.role === "patient" ? "Sacar turno" : "Nuevo turno"}
              </Link>
            </Button>
          </>
          )
        }
      />
      <PageBody>
        {user.role === "superadmin" && <PlataformaHome />}
        {user.role === "admin" && <AdminHome today={today} />}
        {user.role === "professional" && <ProfessionalHome user={user} today={today} />}
        {user.role === "patient" && <PatientHome user={user} today={today} />}
      </PageBody>
    </>
  );
}
