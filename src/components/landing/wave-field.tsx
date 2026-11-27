import { cn } from "@/lib/utils";

/**
 * Textura de ondas libres (la misma veta del isotipo, sin la silueta de la
 * "B"), con bordes que se desvanecen: no deja cortes marcados sobre el fondo.
 */
const WIDTH = 800;
const HEIGHT = 600;

const LINES = Array.from({ length: 34 }, (_, index) => {
  const y = 20 + index * 17;
  const amp = 10 + ((index * 37) % 9) * 3;
  const phase = (index % 5) * 40;
  const step = 100;
  let d = `M${-step - phase} ${y}`;
  for (let x = -step - phase, flip = 1; x < WIDTH + step; x += step, flip *= -1) {
    d += ` Q ${x + step / 2} ${y + amp * flip} ${x + step} ${y}`;
  }
  return d;
});

export function WaveField({ className, strokeWidth = 1.2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={cn(
        "pointer-events-none [mask-image:radial-gradient(ellipse_60%_55%_at_60%_50%,black_15%,transparent_75%)]",
        className,
      )}
      fill="none"
    >
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round">
        {LINES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
