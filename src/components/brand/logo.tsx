import { cn } from "@/lib/utils";

/**
 * Ícono de la marca en el panel: el isotipo del centro, el de Nodo Salud o, si
 * el centro cargó colores pero no un isotipo, un monograma con sus iniciales
 * sobre su color. Es decorativo: el nombre siempre aparece como texto al lado.
 */
export function Logo({
  isotipo,
  initials,
  className,
}: {
  isotipo: string | null;
  initials: string;
  className?: string;
}) {
  if (isotipo) {
    return (
      // El isotipo es un archivo del centro (o un data URL que subió): no pasa por next/image.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={isotipo} alt="" aria-hidden className={cn("size-8 shrink-0 rounded-[9px] object-contain", className)} />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-[9px] bg-primary text-[11px] font-semibold tracking-wide text-primary-foreground",
        className,
      )}
    >
      {initials}
    </span>
  );
}
