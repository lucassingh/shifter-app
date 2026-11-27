import { CalendarPlus, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { AppointmentSheet } from "@/components/turnos/appointment-sheet";
import { AppointmentStatusBadge, ChannelBadge } from "@/components/turnos/badges";
import { formatDni } from "@/components/turnos/people";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError } from "@/lib/api/http";
import { api } from "@/lib/api/server";
import { businessToday, formatNumericDate, formatShortDate } from "@/lib/dates";
import { requireRole } from "@/lib/session/current";

export default async function PatientPage({ params }: PageProps<"/dashboard/pacientes/[id]">) {
  const { id } = await params;
  const user = await requireRole(["admin", "professional"]);
  const today = businessToday();
  const patient = await api.patients.get(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const history = await api.appointments.list({
    patientId: patient.id,
    professionalId: user.role === "professional" ? user.professionalId : undefined,
    pageSize: 50,
  });
  if (user.role === "professional" && history.total === 0) redirect("/dashboard/pacientes");

  const whatsapp = `https://wa.me/549${patient.phone.replace(/\D/g, "")}`;

  return (
    <>
      <PageHeader
        eyebrow="Paciente"
        title={patient.fullName}
        description={`${patient.age} años · DNI ${formatDni(patient.dni)} · ${patient.insuranceName}${patient.insuranceNumber ? ` · Afiliado ${patient.insuranceNumber}` : ""}`}
        actions={
          <>
            <Button variant="outline" asChild>
              <a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle />WhatsApp</a>
            </Button>
            <Button asChild>
              <Link href="/dashboard/nuevo-turno"><CalendarPlus />Dar turno</Link>
            </Button>
          </>
        }
      />
      <PageBody>
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Contacto</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="flex items-center gap-2"><Phone aria-hidden className="size-4 text-muted-foreground" />{patient.phone}</p>
                <p className="flex items-center gap-2 break-all"><Mail aria-hidden className="size-4 shrink-0 text-muted-foreground" />{patient.email || "Sin email"}</p>
                <p className="flex items-center gap-2 text-muted-foreground">Alta: {formatNumericDate(patient.createdAt.slice(0, 10))} · <ChannelBadge channel={patient.channel} /></p>
              </CardContent>
            </Card>
            <Card className="flex gap-3 p-5">
              <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
              <div className="space-y-1 text-sm">
                <p className="font-medium">Consentimiento de datos de salud</p>
                <p className="text-muted-foreground">Aceptado al registrarse, según la Ley 25.326. Solo lo ven Dirección y sus profesionales.</p>
              </div>
            </Card>
            <Card className="grid grid-cols-2 gap-4 p-5 text-center">
              <div><p className="text-2xl font-semibold tabular-nums">{patient.visits}</p><p className="text-xs text-muted-foreground">Visitas</p></div>
              <div><p className="text-2xl font-semibold tabular-nums">{patient.noShows}</p><p className="text-xs text-muted-foreground">Ausencias</p></div>
            </Card>
          </div>

          <Card className="xl:col-span-2">
            <CardHeader>
              <div>
                <CardTitle>Historial de turnos</CardTitle>
                <CardDescription>{history.total} turnos{user.role === "professional" ? " con vos" : " en el centro"}.</CardDescription>
              </div>
              {patient.tags.includes("Nuevo") && <Badge variant="success">Paciente nuevo</Badge>}
            </CardHeader>
            <CardContent className="pt-2">
              <ul className="divide-y divide-border">
                {history.data.map((item) => (
                  <li key={item.id}>
                    <AppointmentSheet appointment={item} role={user.role} today={today}>
                      <button type="button" className="flex w-full items-center gap-3 rounded-md py-2.5 text-left text-sm transition-colors hover:bg-muted/60">
                        <span className="w-28 shrink-0 tabular-nums text-muted-foreground">{formatShortDate(item.date)} · {item.time}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{item.professionalName}</span>
                          <span className="block truncate text-xs text-muted-foreground">{item.specialtyName} · {item.insuranceName}</span>
                        </span>
                        <AppointmentStatusBadge status={item.status} />
                      </button>
                    </AppointmentSheet>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </PageBody>
    </>
  );
}
