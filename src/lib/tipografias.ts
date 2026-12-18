/**
 * Tipografías de marca que puede elegir un centro. Las fuentes se cargan en
 * src/config/fonts.ts (variables --font-fraunces y --font-figtree); acá solo
 * está el catálogo, sin dependencias, para usarlo en la API y en el cliente.
 */
/** Pares de tipografía disponibles para la apariencia de un centro. */
export const TIPOGRAFIAS = {
  nodo: { label: "Manrope y Geist (las de Nodo Salud)", display: null, sans: null },
  "fraunces-figtree": { label: "Fraunces y Figtree (serif cálida)", display: "var(--font-fraunces)", sans: "var(--font-figtree)" },
} as const;

export type TipografiaId = keyof typeof TIPOGRAFIAS;

export const esTipografia = (value: unknown): value is TipografiaId =>
  typeof value === "string" && Object.hasOwn(TIPOGRAFIAS, value);

/** Variables CSS que pisan las fuentes de Nodo Salud. null: queda la de Nodo Salud. */
export function variablesDeTipografia(id: TipografiaId | undefined) {
  const par = TIPOGRAFIAS[id ?? "nodo"] ?? TIPOGRAFIAS.nodo;
  if (!par.display) return null;
  return { "--font-brand-display": par.display, "--font-brand-sans": par.sans } as const;
}
