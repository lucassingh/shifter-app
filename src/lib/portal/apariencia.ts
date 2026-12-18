import type { CSSProperties } from "react";
import type { MarcaCentro } from "@/mocks/data/centros";

/**
 * Variables CSS de la marca de un centro. Las usan los tokens `centro-*` de
 * Tailwind (globals.css) en el portal y, con la misma fuente, el panel del
 * centro: así la apariencia se carga una vez y se ve igual en todos lados.
 */
export function estiloCentro(marca: Pick<MarcaCentro, "color" | "deep" | "ink" | "accent" | "tint">): CSSProperties {
  return {
    "--centro": marca.color,
    "--centro-deep": marca.deep,
    "--centro-ink": marca.ink,
    "--centro-accent": marca.accent,
    "--centro-tint": marca.tint,
  } as CSSProperties;
}
