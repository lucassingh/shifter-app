import type { CSSProperties } from "react";
import { variablesDeTipografia } from "@/lib/tipografias";
import type { MarcaCentro } from "@/mocks/data/centros";

/**
 * Variables CSS de la marca de un centro. Las usan los tokens `centro-*` de
 * Tailwind (globals.css) en el portal y, con la misma fuente, el panel del
 * centro: así la apariencia se carga una vez y se ve igual en todos lados.
 */
export function estiloCentro(marca: Pick<MarcaCentro, "color" | "deep" | "ink" | "accent" | "tint" | "tipografia" | "pie">): CSSProperties {
  return {
    ...variablesDeTipografia(marca.tipografia),
    // El pie usa los tokens carbon-*: el centro puede pisarlos con su color de pie.
    ...(marca.pie && {
      "--color-carbon": marca.pie.fondo,
      "--color-carbon-line": marca.pie.linea,
      "--color-carbon-text": marca.pie.texto,
      "--color-carbon-muted": marca.pie.suave,
    }),
    "--centro": marca.color,
    "--centro-deep": marca.deep,
    "--centro-ink": marca.ink,
    "--centro-accent": marca.accent,
    "--centro-tint": marca.tint,
  } as CSSProperties;
}
