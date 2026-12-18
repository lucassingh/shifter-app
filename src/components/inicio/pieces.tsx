import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DailyPoint } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/** Tarjeta de indicador: ícono, valor grande y una línea de contexto. */
export function Stat({
  icon: Icon,
  label,
  value,
  hint,
  trend,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: React.ReactNode;
  /** Cambio respecto de antes, ya formateado, y si es bueno. */
  trend?: { text: string; good: boolean };
}) {
  return (
    <Card className="p-5">
      <p className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
        <Icon aria-hidden className="size-4" />
        {label}
      </p>
      <p className="mt-3 text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums">{value}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
        {trend && (
          <span className={cn("font-medium", trend.good ? "text-success" : "text-danger")}>{trend.text}</span>
        )}
        {hint}
      </p>
    </Card>
  );
}

const SERIES = [
  { key: "whatsapp", label: "WhatsApp", className: "fill-primary" },
  { key: "web", label: "Web", className: "fill-secondary" },
  { key: "reception", label: "Recepción", className: "fill-accent" },
  { key: "instagram", label: "Instagram", className: "fill-muted-foreground/45" },
] as const;

const LEGEND_BG = {
  whatsapp: "bg-primary",
  web: "bg-secondary",
  reception: "bg-accent",
  instagram: "bg-muted-foreground/45",
} as const;

/** Turnos por día apilados por canal. Accesible: resumen en aria-label y tabla oculta. */
export function DailyChannelsChart({ data }: { data: DailyPoint[] }) {
  const max = Math.max(1, ...data.map((point) => point.total));
  const width = 600;
  const height = 180;
  const gap = 3;
  const barWidth = width / data.length - gap;
  const totals = SERIES.map((series) => ({
    ...series,
    value: data.reduce((sum, point) => sum + point[series.key], 0),
  }));
  const total = totals.reduce((sum, item) => sum + item.value, 0);

  return (
    <figure className="space-y-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-44 w-full"
        role="img"
        aria-label={`Turnos por día de los últimos ${data.length} días: ${total} en total, ${totals.map((item) => `${item.value} por ${item.label}`).join(", ")}.`}
        preserveAspectRatio="none"
      >
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line key={ratio} x1={0} x2={width} y1={height * ratio} y2={height * ratio} className="stroke-border" strokeDasharray="3 4" />
        ))}
        {data.map((point, index) => {
          let y = height;
          return (
            <g key={point.date}>
              {SERIES.map((series) => {
                const h = (point[series.key] / max) * (height - 8);
                y -= h;
                return h > 0 ? (
                  <rect key={series.key} x={index * (barWidth + gap)} y={y} width={barWidth} height={h} rx={1.5} className={series.className} />
                ) : null;
              })}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {totals.map((item) => (
          <span key={item.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("size-2.5 rounded-sm", LEGEND_BG[item.key])} />
            {item.label} · <span className="tabular-nums text-foreground">{total ? Math.round((item.value / total) * 100) : 0} %</span>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
