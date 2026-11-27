import { AtSign, Globe, MessageCircle, Moon, PhoneCall } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AppointmentStatus, Channel } from "@/lib/api/types";
import { APPOINTMENT_STATUS, CHANNEL } from "@/lib/turnos/labels";
import { cn } from "@/lib/utils";

/** Estado de un turno: color + punto + texto (nunca solo color). */
export function AppointmentStatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  const { label, tone } = APPOINTMENT_STATUS[status];
  return (
    <Badge variant={tone} dot className={className}>
      {label}
    </Badge>
  );
}

const CHANNEL_ICON = {
  whatsapp: MessageCircle,
  web: Globe,
  reception: PhoneCall,
  instagram: AtSign,
} satisfies Record<Channel, typeof Globe>;

/** Canal por el que se reservó el turno. */
export function ChannelBadge({
  channel,
  afterHours = false,
  className,
}: {
  channel: Channel;
  /** Se reservó fuera del horario de atención humana. */
  afterHours?: boolean;
  className?: string;
}) {
  const Icon = CHANNEL_ICON[channel];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground",
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {CHANNEL[channel].label}
      {afterHours && (
        <span title="Reservado fuera del horario de atención" className="inline-flex items-center">
          <Moon aria-hidden className="size-3 text-primary" />
          <span className="sr-only">(fuera de horario)</span>
        </span>
      )}
    </span>
  );
}
