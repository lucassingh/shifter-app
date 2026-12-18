/**
 * Colores de la apariencia de un centro: validación y contraste (WCAG 2.1).
 * Se usa al guardar (API) y en la vista previa en vivo (cliente).
 */

export const isHex = (value: string | undefined): value is string => !!value && /^#[0-9a-f]{6}$/i.test(value);

function channel(value: number) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** El color principal lleva texto blanco encima (botones): tiene que dar AA. */
export const MIN_CONTRAST = 4.5;

export function primaryProblem(hex: string | undefined) {
  if (!isHex(hex)) return "Elegí un color en formato #RRGGBB.";
  const ratio = contrast(hex, "#ffffff");
  return ratio < MIN_CONTRAST
    ? `Con texto blanco da ${ratio.toFixed(1)}:1 y hace falta 4.5:1. Probá con un tono más oscuro.`
    : null;
}

/** Mezcla con blanco: una versión más clara para el modo oscuro y el tinte. */
export function mix(hex: string, amount: number, with_ = "#ffffff") {
  const a = Number.parseInt(hex.slice(1), 16);
  const b = Number.parseInt(with_.slice(1), 16);
  const part = (shift: number) => {
    const x = (a >> shift) & 255;
    const y = (b >> shift) & 255;
    return Math.round(x + (y - x) * amount);
  };
  return `#${[16, 8, 0].map((shift) => part(shift).toString(16).padStart(2, "0")).join("")}`;
}
