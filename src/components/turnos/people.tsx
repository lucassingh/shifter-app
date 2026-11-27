import { getInitials } from "@/lib/utils";
import { AGENDA_COLORS } from "@/lib/turnos/labels";
import { cn } from "@/lib/utils";

/** Iniciales del profesional sobre el color de su columna en la agenda. */
export function ProfessionalAvatar({
  name,
  colorIndex,
  className,
}: {
  name: string;
  colorIndex: number;
  className?: string;
}) {
  const initials = getInitials(name.replace(/^(Dr\.|Dra\.|Lic\.)\s*/, ""));
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl border-l-[3px] text-[13px] font-semibold tracking-wide text-foreground",
        AGENDA_COLORS[colorIndex % AGENDA_COLORS.length],
        className,
      )}
    >
      {initials}
    </span>
  );
}

/** Barra de ocupación con su porcentaje (no depende solo del color). */
export function OccupancyBar({ value, label }: { value: number; label: string }) {
  const percent = Math.round(value * 100);
  const tone = percent >= 85 ? "bg-primary" : percent >= 55 ? "bg-secondary" : "bg-accent";
  return (
    <div className="flex items-center gap-2">
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${percent}%` }} />
      </div>
      <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{percent} %</span>
    </div>
  );
}

/** "12.345.678" */
export function formatDni(dni: string) {
  return dni.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
