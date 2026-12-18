import type { Metadata } from "next";
import type { Apariencia } from "@/lib/api/types";
import { isHex, mix } from "@/lib/color";
import { variablesDeTipografia } from "@/lib/tipografias";
import type { SessionCentro } from "@/lib/session/current";

/**
 * Marca blanca del panel. Cada centro se ve con su apariencia (colores, isotipo,
 * favicon, título de la pestaña); lo que no cargó, y todo lo del superadmin,
 * queda con la marca de Nodo Salud.
 */

/** El centro de la sesión con su marca ya resuelta (lo que no cargó cae en Nodo Salud). */
export type BrandInfo = {
  /** Nombre que encabeza el menú: el del centro, o "Nodo Salud". */
  name: string;
  /** Ícono cuadrado: el isotipo del centro o el de Nodo Salud. null: monograma con las iniciales. */
  isotipo: string | null;
  initials: string;
  /** true si el centro tiene apariencia propia (marca blanca). */
  own: boolean;
  /** El centro de la sesión (null para el superadmin). */
  centroName: string | null;
};

export const NODO_SALUD = {
  name: "Nodo Salud",
  isotipo: "/brand/nodo-salud-isotipo.svg",
  logo: "/brand/nodo-salud.svg",
  favicon: "/brand/favicon.svg",
  appIcon: "/brand/app-icon.svg",
};

const hasOwnBrand = (apariencia: Apariencia | undefined) =>
  Boolean(apariencia && (isHex(apariencia.color) || apariencia.isotipo || apariencia.logo));

export function initialsOf(name: string) {
  const words = name
    .split(/\s+/)
    .filter((word) => word.length > 2 && !/^(de|del|la|las|los)$/i.test(word));
  return (words.length > 1 ? words[0][0] + words.at(-1)![0] : (words[0] ?? name).slice(0, 2)).toUpperCase();
}

export function brandFor(centro: SessionCentro | null): BrandInfo {
  const own = hasOwnBrand(centro?.apariencia);
  if (!centro || !own) {
    return { name: NODO_SALUD.name, isotipo: NODO_SALUD.isotipo, initials: "NS", own: false, centroName: centro?.nombre ?? null };
  }
  return {
    name: centro.nombre,
    isotipo: centro.apariencia.isotipo ?? null,
    initials: initialsOf(centro.nombre),
    own: true,
    centroName: centro.nombre,
  };
}

/**
 * CSS que pisa el bloque MARCA de theme.css con los colores del centro. Usa los
 * mismos selectores que theme.css y se inserta después, así gana sin
 * `!important` y respeta el tema claro u oscuro (y los bloques que fuerzan uno).
 * null: el centro no cargó colores y queda el azul de Nodo Salud.
 */
export function brandCss(apariencia: Apariencia | undefined): string | null {
  const reglas = [colorCss(apariencia), tipografiaCss(apariencia)].filter(Boolean);
  return reglas.length ? reglas.join("") : null;
}

/**
 * Tipografía del centro en el panel y su ingreso. `html:root` le gana a la
 * clase de next/font que define las variables en <html>.
 */
function tipografiaCss(apariencia: Apariencia | undefined) {
  const variables = variablesDeTipografia(apariencia?.tipografia);
  if (!variables) return null;
  const props = Object.entries(variables).map(([key, value]) => `${key}:${value}`).join(";");
  return `html:root{${props}}${TITULOS_SERIF}`;
}

/** Fraunces se usa con su versión suave (manual de La Recta). */
const TITULOS_SERIF = `.font-display{font-variation-settings:"SOFT" 100}`;

function colorCss(apariencia: Apariencia | undefined) {
  const color = apariencia?.color;
  if (!isHex(color)) return null;
  const ink = isHex(apariencia?.ink) ? apariencia.ink : mix(color, 0.55, "#000000");
  const light = isHex(apariencia?.colorOscuro) ? apariencia.colorOscuro : mix(color, 0.45);
  const accent = isHex(apariencia?.accent) ? apariencia.accent : mix(color, 0.3);
  const tint = isHex(apariencia?.tint) ? apariencia.tint : mix(color, 0.9);
  return [
    `:root,[data-theme="light"]{--primary:${color};--primary-foreground:#ffffff;--secondary:${ink};--secondary-foreground:#ffffff;--accent:${accent};--accent-foreground:${ink}}`,
    `[data-theme="dark"]{--primary:${light};--primary-foreground:${ink};--secondary:${tint};--secondary-foreground:${ink};--accent:${accent};--accent-foreground:${ink}}`,
  ].join("");
}

/** Título y favicon de la pestaña del panel. */
export function brandMetadata(centro: SessionCentro | null): Metadata {
  const own = hasOwnBrand(centro?.apariencia);
  const name = own && centro ? centro.nombre : NODO_SALUD.name;
  const favicon = (own && centro?.apariencia.favicon) || NODO_SALUD.favicon;
  return {
    title: { template: `%s · ${name}`, default: name },
    // El favicon del centro es su ícono cuadrado con fondo: sirve también de ícono de app.
    icons: { icon: favicon, apple: (own && (centro?.apariencia.favicon ?? centro?.apariencia.isotipo)) || NODO_SALUD.appIcon },
  };
}

/**
 * Los colores de una apariencia como variables CSS en línea, para la vista
 * previa del editor (modo claro). undefined: queda el azul de Nodo Salud.
 */
export function brandStyle(apariencia: Apariencia | undefined): React.CSSProperties | undefined {
  const color = apariencia?.color;
  const fuentes = variablesDeTipografia(apariencia?.tipografia) ?? {};
  if (!isHex(color)) return Object.keys(fuentes).length ? (fuentes as React.CSSProperties) : undefined;
  const ink = isHex(apariencia?.ink) ? apariencia.ink : mix(color, 0.55, "#000000");
  return {
    "--primary": color,
    "--primary-foreground": "#ffffff",
    "--secondary": ink,
    "--secondary-foreground": "#ffffff",
    "--accent": isHex(apariencia?.accent) ? apariencia.accent : mix(color, 0.3),
    "--accent-foreground": ink,
    ...fuentes,
  } as React.CSSProperties;
}
