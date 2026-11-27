import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Isotipo de Bilbao + Bourdichon: una "B" llena de líneas onduladas, como una
 * veta o una huella. Es una reinterpretación en SVG del logo del Instagram.
 * Las líneas toman `currentColor`: el color se define desde afuera.
 */
const B_SHAPE =
  "M18 8H60C76 8 84 18 84 31C84 41 79 48 71 52C83 56 90 66 90 80C90 98 78 112 59 112H18Z";

/** Líneas onduladas deterministas (mismo dibujo en servidor y cliente). */
const WAVES = Array.from({ length: 26 }, (_, index) => {
  const y = 9 + index * 4.1;
  const amp = 1.1 + ((index * 37) % 7) * 0.32;
  const phase = (index % 3) * 9;
  const segments = [10, 30, 50, 70, 90, 110]
    .map((x, i) => `${x - phase} ${y + (i % 2 === 0 ? amp : -amp)}`)
    .join(" T ");
  return `M${-10 - phase} ${y} Q ${0 - phase} ${y - amp} ${segments}`;
});

type BrandMarkProps = {
  className?: string;
  /** Grosor de las líneas. */
  strokeWidth?: number;
  /** Texto accesible. Si se omite, el isotipo es decorativo. */
  title?: string;
};

export function BrandMark({ className, strokeWidth = 1.7, title }: BrandMarkProps) {
  const clipId = useId();

  return (
    <svg
      viewBox="0 0 100 120"
      className={cn("size-8", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={B_SHAPE} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round">
        {WAVES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** Wordmark "BILBAO + BOURDICHON" con su bajada, en mayúsculas espaciadas. */
export function BrandWordmark({
  className,
  tagline = "Dermatología y estética",
}: {
  className?: string;
  tagline?: string | null;
}) {
  return (
    <span className={cn("inline-flex flex-col leading-none", className)}>
      <span className="text-[0.95em] font-medium uppercase tracking-[0.28em]">
        Bilbao + Bourdichon
      </span>
      {tagline && (
        <span className="mt-[0.55em] text-[0.48em] uppercase tracking-[0.62em] opacity-70">
          {tagline}
        </span>
      )}
    </span>
  );
}
