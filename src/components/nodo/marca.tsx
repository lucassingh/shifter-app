import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * El isotipo de Nodo Salud (manual de marca, v2): el arco es la puerta del
 * centro y el nodo cian, el turno que completa el recorrido. Grilla de 64.
 */
export const ARCO = "M14 53V29a18 18 0 0 1 36 0v3";
/** El mismo arco, seguido hasta el lugar del nodo: el recorrido completo del turno. */
export const RECORRIDO = "M14 53V29a18 18 0 0 1 36 0v18.5";
export const NODO = { cx: 50, cy: 47.5, r: 6.75 } as const;
export const TRAZO = 9.5;

export function Isotipo({ className, arco = "currentColor", nodo = "#22B3E6" }: { className?: string; arco?: string; nodo?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <path d={ARCO} fill="none" stroke={arco} strokeWidth={TRAZO} strokeLinecap="round" />
      <circle cx={NODO.cx} cy={NODO.cy} r={NODO.r} fill={nodo} />
    </svg>
  );
}

/** Ventana de navegador con la dirección del centro: enmarca las capturas del panel. */
export function MarcoNavegador({
  url,
  children,
  accion,
  className,
}: {
  url: string;
  children: React.ReactNode;
  accion?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[14px] border border-ns-ink/10 bg-white shadow-[0_40px_90px_-40px_rgb(11_26_58/0.45),0_12px_30px_-18px_rgb(11_26_58/0.25)]",
        className,
      )}
    >
      <div className="relative flex h-9 items-center justify-center border-b border-ns-ink/8 bg-[#f8fafd] px-3 sm:h-10">
        <p className="flex min-w-0 items-center gap-1.5 rounded-md bg-ns-ink/[0.045] px-3 py-1 font-mono text-[11px] text-ns-ink/65 sm:text-[12px]">
          <Lock aria-hidden className="size-3 shrink-0" strokeWidth={2.2} />
          <span className="truncate">{url}</span>
        </p>
        {accion && <div className="absolute right-2 top-1/2 -translate-y-1/2">{accion}</div>}
      </div>
      {children}
    </div>
  );
}

/**
 * Celular sin marca, para las pantallas del paciente. La captura va entre la
 * barra de estado y la del inicio, como en un teléfono real: así las esquinas
 * redondeadas de la pantalla no cortan el contenido de la app.
 */
export function MarcoCelular({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[2.6rem] bg-ns-ink p-[0.55rem] shadow-[0_40px_80px_-36px_rgb(11_26_58/0.6),inset_0_0_0_1px_rgb(255_255_255/0.08)]",
        className,
      )}
    >
      <div className="@container h-full overflow-hidden rounded-[2.1rem] bg-white">
        <div className="flex h-full flex-col">
          {/* Barra de estado: hora, isla y batería. */}
          <div aria-hidden className="relative flex h-[13cqw] shrink-0 items-center justify-between px-[9cqw] pt-[1cqw] text-[4.6cqw] font-semibold text-ns-ink">
            <span className="tabular-nums">9:41</span>
            <span className="absolute left-1/2 top-[2.8cqw] h-[8.4cqw] w-[29cqw] -translate-x-1/2 rounded-full bg-ns-ink" />
            <span className="flex items-center gap-[1.4cqw]">
              <svg viewBox="0 0 17 11" className="h-[3.6cqw] w-auto fill-ns-ink">
                <rect x="0" y="7" width="3" height="4" rx="1" />
                <rect x="4.5" y="5" width="3" height="6" rx="1" />
                <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
                <rect x="13.5" y="0" width="3" height="11" rx="1" />
              </svg>
              <svg viewBox="0 0 26 12" className="h-[3.8cqw] w-auto">
                <rect x="0.5" y="0.5" width="22" height="11" rx="3.2" className="fill-none stroke-ns-ink/40" />
                <rect x="2.5" y="2.5" width="16" height="7" rx="1.8" className="fill-ns-ink" />
                <path d="M24 4v4" strokeLinecap="round" strokeWidth="1.6" className="stroke-ns-ink/40" />
              </svg>
            </span>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
          {/* Barra de inicio. */}
          <div aria-hidden className="flex h-[10cqw] shrink-0 items-center justify-center">
            <span className="h-[1.4cqw] w-[35cqw] rounded-full bg-ns-ink/85" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Cabecera de cada sección: número y nombre en mono, sobre una línea fina. */
export function Rotulo({ numero, children, tono = "claro", className }: { numero: string; children: React.ReactNode; tono?: "claro" | "oscuro"; className?: string }) {
  const oscuro = tono === "oscuro";
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em]",
        oscuro ? "text-white/60" : "text-ns-ink/55",
        className,
      )}
    >
      <span className={oscuro ? "text-ns-cyan-light" : "text-ns-blue"}>{numero}</span>
      <span aria-hidden className={cn("h-px w-8", oscuro ? "bg-white/25" : "bg-ns-ink/20")} />
      {children}
    </p>
  );
}
