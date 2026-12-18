import { Building2, CalendarPlus } from "lucide-react";
import Link from "next/link";
import { AdminHome, PatientHome, ProfessionalHome } from "@/components/inicio/homes";
import { PlataformaHome } from "@/components/inicio/plataforma-home";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { businessNowTime, businessToday, capitalize, formatLongDate } from "@/lib/dates";
import { getRouteMetadata } from "@/lib/navigation";
import { getAbility } from "@/lib/session/current";
import { ROLE_HOME_DESCRIPTION, type Role, type SessionUser } from "@/lib/session/users";

export const metadata = getRouteMetadata("/dashboard");

function greeting(time: string) {
  const hour = Number(time.slice(0, 2));
  if (hour < 13) return "Buen día";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

/** El inicio de cada rol: un tablero distinto, con lo que sus permisos le dejan ver. */
const INICIO: Record<Role, (props: { user: SessionUser; today: string }) => React.ReactNode> = {
  superadmin: () => <PlataformaHome />,
  admin: ({ today }) => <AdminHome today={today} />,
  professional: ({ user, today }) => <ProfessionalHome user={user} today={today} />,
  patient: ({ user, today }) => <PatientHome user={user} today={today} />,
};

export default async function HomePage() {
  const { user, ability } = await getAbility();
  const Inicio = INICIO[user.role];
  const today = businessToday();
  const date = formatLongDate(today);

  return (
    <>
      <PageHeader
        eyebrow={capitalize(date)}
        title={`${greeting(businessNowTime())}, ${user.greetingName}`}
        description={ROLE_HOME_DESCRIPTION[user.role]}
        actions={
          <>
            {ability.can("create", "Centro") && (
              <Button asChild>
                <Link href="/dashboard/alta-centro"><Building2 />Alta de centro</Link>
              </Button>
            )}
            {ability.can("create", "Appointment") && (
              <Button asChild>
                <Link href="/dashboard/nuevo-turno"><CalendarPlus />Sacar turno</Link>
              </Button>
            )}
          </>
        }
      />
      <PageBody>
        <Inicio user={user} today={today} />
      </PageBody>
    </>
  );
}
