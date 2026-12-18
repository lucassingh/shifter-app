import { Logo } from "@/components/brand/logo";
import type { Apariencia } from "@/lib/api/types";
import { initialsOf, NODO_SALUD } from "@/lib/brand";
import { isHex } from "@/lib/color";
import { cn } from "@/lib/utils";

/**
 * Cómo se ve un centro en las listas del superadmin: su isotipo, su monograma
 * sobre su color o, si no cargó nada, el isotipo de Nodo Salud (así se ve su panel).
 */
export function CentroMark({ nombre, apariencia, className }: { nombre: string; apariencia: Apariencia; className?: string }) {
  if (apariencia.isotipo) return <Logo isotipo={apariencia.isotipo} initials="" className={className} />;
  if (isHex(apariencia.color)) {
    return (
      <span
        aria-hidden
        // El color es un dato del centro, no un color del sistema de diseño.
        style={{ backgroundColor: apariencia.color }}
        className={cn("grid size-8 shrink-0 place-items-center rounded-[9px] text-[11px] font-semibold tracking-wide text-white", className)}
      >
        {initialsOf(nombre)}
      </span>
    );
  }
  return <Logo isotipo={NODO_SALUD.isotipo} initials="NS" className={className} />;
}
