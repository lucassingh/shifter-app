import { CalendarX2, Hourglass, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { OfferButton } from "@/components/comunicacion/offer-button";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api/server";
import type { WaitlistEntry } from "@/lib/api/types";
import { formatShortDate } from "@/lib/dates";
import { formatRelativeTime } from "@/lib/format";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";
import { WAITLIST_STATUS } from "@/lib/turnos/labels";

export const metadata = getRouteMetadata("/dashboard/lista-de-espera");

const STEPS = [
  { icon: CalendarX2, text: "Un paciente cancela desde el recordatorio de WhatsApp." },
  { icon: Send, text: "El sistema le ofrece el lugar al primero de la lista, por WhatsApp." },
  { icon: Sparkles, text: "Si acepta, el turno queda reservado. Si no, pasa al siguiente." },
];

export default async function WaitlistPage() {
  await requireRole(["admin"]);
  const entries = await api.waitlist.list();
  const groups = new Map<string, WaitlistEntry[]>();
  for (const entry of entries) groups.set(entry.professionalId, [...(groups.get(entry.professionalId) ?? []), entry]);

  return (
    <>
      <PageHeader
        eyebrow="Operación"
        title="Lista de espera"
        description="Cada turno que se libera se le ofrece solo a quien lo estaba esperando. Ningún hueco queda vacío."
      />
      <PageBody>
        <Card className="grid gap-4 p-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div key={step.text} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                <step.icon aria-hidden className="size-4" />
              </span>
              <p className="text-sm"><span className="font-semibold">{index + 1}.</span> {step.text}</p>
            </div>
          ))}
        </Card>

        {entries.length === 0 ? (
          <Card className="grid place-items-center gap-2 px-6 py-16 text-center">
            <Hourglass aria-hidden className="size-6 text-muted-foreground" />
            <p className="font-medium">Nadie en lista de espera</p>
          </Card>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            {[...groups.entries()].map(([professionalId, list]) => (
              <Card key={professionalId}>
                <CardHeader>
                  <div>
                    <CardTitle>
                      <Link href={`/dashboard/profesionales/${professionalId}`} className="hover:underline">{list[0].professionalName}</Link>
                    </CardTitle>
                    <p className="text-[13px] text-muted-foreground">{list[0].specialtyName} · {list.filter((item) => item.status === "waiting").length} esperando</p>
                  </div>
                </CardHeader>
                <CardContent className="pt-3">
                  <ul className="divide-y divide-border">
                    {list.map((entry) => (
                      <li key={entry.id} className="flex flex-wrap items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{entry.patientName}</p>
                          <p className="text-xs text-muted-foreground">
                            {entry.preference} · anotado {formatRelativeTime(entry.createdAt)}
                          </p>
                          {entry.offer && (
                            <p className="mt-1 text-xs text-primary">
                              Ofrecido: {formatShortDate(entry.offer.date)} {entry.offer.time}
                            </p>
                          )}
                        </div>
                        <Badge variant={WAITLIST_STATUS[entry.status].tone} dot>{WAITLIST_STATUS[entry.status].label}</Badge>
                        {entry.status === "waiting" && <OfferButton entryId={entry.id} name={entry.patientName} />}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </PageBody>
    </>
  );
}
