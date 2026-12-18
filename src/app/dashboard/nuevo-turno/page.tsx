import { PageBody, PageHeader } from "@/components/layout/page-header";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { api } from "@/lib/api/server";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/nuevo-turno");

const param = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

/** Sacar turno: lo hace el paciente, para sí (src/lib/permisos). */
export default async function NewAppointmentPage({ searchParams }: PageProps<"/dashboard/nuevo-turno">) {
  const params = await searchParams;
  const { user } = await requireAbility("create", "Appointment");
  const [professionals, insurances, patient] = await Promise.all([
    api.professionals.list(),
    api.insurances.list(),
    user.patientId ? api.patients.get(user.patientId) : Promise.resolve(undefined),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Turnos"
        title="Sacar turno"
        description="Elegí profesional, día y horario. Te confirmamos por WhatsApp."
      />
      <PageBody>
        <BookingWizard
          mode="patient"
          channel="web"
          professionals={professionals}
          insurances={insurances}
          patient={patient}
          initial={{
            professionalId: param(params.profesional),
            date: param(params.fecha),
            time: param(params.hora),
          }}
          doneHref="/dashboard/turnos"
        />
      </PageBody>
    </>
  );
}
