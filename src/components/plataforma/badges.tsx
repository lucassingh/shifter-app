import { Badge } from "@/components/ui/badge";
import type { Cuota, EstadoCentro } from "@/lib/api/types";
import { formatNumericDate } from "@/lib/dates";

export function EstadoBadge({ estado }: { estado: EstadoCentro }) {
  return estado === "activo" ? <Badge variant="success" dot>Activo</Badge> : <Badge variant="danger" dot>Suspendido</Badge>;
}

export function CuotaBadge({ cuota }: { cuota: Cuota }) {
  return cuota.estado === "al-dia" ? (
    <span className="text-xs text-muted-foreground">Al día · vence {formatNumericDate(cuota.fecha)}</span>
  ) : (
    <Badge variant="warning">Vencida desde {formatNumericDate(cuota.fecha)}</Badge>
  );
}
