import { Bot, Clock3, MessageCircle, Phone, Sparkles } from "lucide-react";
import Link from "next/link";
import { ChatActions } from "@/components/comunicacion/chat-actions";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { UrlTabs } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { ChatMessage, ConversationStatus } from "@/lib/api/types";
import { formatDuration } from "@/lib/dates";
import { formatRelativeTime } from "@/lib/format";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";
import { CONVERSATION_STATUS } from "@/lib/turnos/labels";
import { withParams } from "@/lib/url";
import { cn } from "@/lib/utils";

export const metadata = getRouteMetadata("/dashboard/whatsapp");

const FILTERS: { value: string; label: string; statuses?: ConversationStatus[] }[] = [
  { value: "todas", label: "Todas" },
  { value: "atencion", label: "Necesitan a alguien", statuses: ["needs-human"] },
  { value: "asistente", label: "Asistente", statuses: ["assistant"] },
  { value: "recepcion", label: "Recepción", statuses: ["human"] },
  { value: "resueltas", label: "Resueltas", statuses: ["resolved"] },
];

const time = (iso: string) =>
  new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Cordoba" }).format(new Date(iso));

export default async function WhatsAppPage({ searchParams }: PageProps<"/dashboard/whatsapp">) {
  const params = await searchParams;
  await requireRole(["admin"]);
  const filter = FILTERS.find((item) => item.value === params.filtro) ?? FILTERS[0];
  const all = await api.conversations.list();
  const list = all.filter((item) => !filter.statuses || filter.statuses.includes(item.status));
  const selectedId = typeof params.c === "string" ? params.c : list[0]?.id;
  const conversation = selectedId ? await api.conversations.get(selectedId) : null;
  const autonomous = all.filter((item) => item.status === "resolved" || item.status === "assistant").length;

  const stats = [
    { icon: Phone, label: "Números de WhatsApp", value: "1", before: "antes 9" },
    { icon: Clock3, label: "Primera respuesta", value: formatDuration(4), before: "antes 54 min" },
    { icon: Sparkles, label: "Atención", value: "24/7", before: "antes de 9 a 13 h" },
    { icon: Bot, label: "Resueltas por el asistente", value: `${autonomous} de ${all.length}`, before: "sin intervención" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Comunicación"
        title="WhatsApp del centro"
        description="Un solo número para todo el centro. El asistente responde, da turnos y deriva a recepción cuando hace falta."
      />
      <PageBody>
        <section aria-label="Indicadores de WhatsApp" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="flex items-center gap-4 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <stat.icon aria-hidden className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-semibold tabular-nums">{stat.value}</p>
                <p className="text-xs text-success">{stat.before}</p>
              </div>
            </Card>
          ))}
        </section>

        <UrlTabs
          label="Filtrar conversaciones"
          active={filter.value}
          items={FILTERS.map((item) => ({
            value: item.value,
            label: item.label,
            count: all.filter((conv) => !item.statuses || item.statuses.includes(conv.status)).length,
            href: withParams("/dashboard/whatsapp", {}, { filtro: item.value === "todas" ? undefined : item.value }),
          }))}
        />

        <Card className="grid overflow-hidden lg:grid-cols-[22rem_minmax(0,1fr)]">
          <ul className={cn("divide-y divide-border border-border lg:border-r", conversation && "hidden lg:block")} aria-label="Conversaciones">
            {list.length === 0 && <li className="p-6 text-sm text-muted-foreground">No hay conversaciones en este filtro.</li>}
            {list.map((item) => {
              const current = item.id === conversation?.id;
              const { label, tone } = CONVERSATION_STATUS[item.status];
              return (
                <li key={item.id}>
                  <Link
                    href={withParams("/dashboard/whatsapp", { filtro: filter.value === "todas" ? undefined : filter.value }, { c: item.id })}
                    aria-current={current ? "true" : undefined}
                    scroll={false}
                    className={cn("flex gap-3 p-4 transition-colors hover:bg-muted/60", current && "bg-primary/8")}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
                      {item.patientName.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{item.patientName}</span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">{formatRelativeTime(item.lastMessageAt)}</span>
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">{item.topic}</span>
                      <span className="mt-1.5 flex items-center gap-2">
                        <Badge variant={tone} dot>{label}</Badge>
                        {item.unread > 0 && <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{item.unread}</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {conversation ? (
            <section aria-label={`Conversación con ${conversation.patientName}`} className="flex min-h-[34rem] flex-col">
              <header className="flex items-center justify-between gap-3 border-b border-border p-4">
                <div className="min-w-0">
                  <Link href="/dashboard/whatsapp" className="mb-1 inline-block text-xs text-muted-foreground lg:hidden">← Conversaciones</Link>
                  <p className="truncate font-semibold">{conversation.patientName}</p>
                  <p className="text-xs text-muted-foreground">{conversation.phone} · {conversation.topic}</p>
                </div>
                <Badge variant={CONVERSATION_STATUS[conversation.status].tone} dot>{CONVERSATION_STATUS[conversation.status].label}</Badge>
              </header>
              <ol className="flex-1 space-y-3 overflow-y-auto bg-[color-mix(in_oklab,var(--accent)_10%,var(--canvas))] p-4 sm:p-6">
                {conversation.messages.map((message) => (
                  <Bubble key={message.id} message={message} />
                ))}
              </ol>
              <ChatActions conversationId={conversation.id} status={conversation.status} />
            </section>
          ) : (
            <div className="grid min-h-[20rem] place-items-center p-6 text-center text-sm text-muted-foreground">
              <MessageCircle aria-hidden className="mb-2 size-6" />
              Elegí una conversación.
            </div>
          )}
        </Card>
        <p className="text-xs text-muted-foreground">
          En la demo las conversaciones están simuladas. En el sistema real llegan por la API oficial de WhatsApp Business.
        </p>
      </PageBody>
    </>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const mine = message.author !== "patient";
  return (
    <li className={cn("flex flex-col gap-1.5", mine ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-card sm:max-w-[70%]",
          message.author === "patient" && "rounded-tl-md bg-surface",
          message.author === "assistant" && "rounded-tr-md bg-[color-mix(in_oklab,var(--primary)_14%,var(--surface))]",
          message.author === "staff" && "rounded-tr-md bg-[color-mix(in_oklab,var(--secondary)_12%,var(--surface))]",
        )}
      >
        {mine && (
          <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            {message.author === "assistant" ? <Bot aria-hidden className="size-3" /> : null}
            {message.author === "assistant" ? "Asistente" : "Recepción"}
          </p>
        )}
        <p className="whitespace-pre-line">{message.text}</p>
        {message.options && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {message.options.map((option) => (
              <li key={option} className="rounded-full border border-border-strong bg-surface px-2.5 py-1 text-xs">{option}</li>
            ))}
          </ul>
        )}
        <p className="mt-1 text-right text-[10px] tabular-nums text-muted-foreground">{time(message.at)}</p>
      </div>
      {message.action && (
        <span className="rounded-full bg-success/12 px-3 py-1 text-xs font-medium text-success">{message.action.label}</span>
      )}
    </li>
  );
}
