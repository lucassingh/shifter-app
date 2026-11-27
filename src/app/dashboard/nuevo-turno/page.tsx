import { PageBody, PageHeader } from "@/components/layout/page-header";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { api } from "@/lib/api/server";
import { getRouteMetadata } from "@/lib/navigation";
import { getCurrentUser } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/nuevo-turno");

const param = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

export default async function NewAppointmentPage({ searchParams }: PageProps<"/dashboard/nuevo-turno">) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const [professionals, insurances, patient] = await Promise.all([
    api.professionals.list(),
    api.insurances.list(),
    user.patientId ? api.patients.get(user.patientId) : Promise.resolve(undefined),
  ]);

  const isPatient = user.role === "patient";
  const isProfessional = user.role === "professional";

  return (
    <>
      <PageHeader
        eyebrow={isPatient ? "Turnos" : "Operación"}
        title={isPatient ? "Sacar turno" : isProfessional ? "Dar un turno" : "Nuevo turno"}
        description={
          isPatient
            ? "Elegí profesional, día y horario. Te confirmamos por WhatsApp."
            : "Profesional, horario, paciente y cobertura: el sistema valida las reglas de atención mientras completás."
        }
      />
      <PageBody>
        <BookingWizard
          mode={isPatient ? "patient" : "staff"}
          channel={isPatient ? "web" : "reception"}
          professionals={professionals.filter((item) => !isProfessional || item.id === user.professionalId)}
          insurances={insurances}
          fixedProfessionalId={isProfessional ? user.professionalId : undefined}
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
