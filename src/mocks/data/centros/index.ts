import { conRecta } from "./con-recta";
import { centroDemo, demoSur } from "./ficticios";
import type { CentroSeed } from "./types";

/**
 * Centros de la demo. Para sumar uno: crear su archivo con la misma forma que
 * con-recta.ts, poner su marca en /public/centros/<id>/ y agregarlo acá.
 * Los ficticios (ficticios.ts) existen para mostrar el producto.
 */
export const centrosSeed: CentroSeed[] = [conRecta, centroDemo, demoSur];

/** El centro de la demo que se usa al entrar por /login (sin apariencia propia). */
export const CENTRO_DEMO_ID = centroDemo.id;

export type * from "./types";
