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

/** Celular sin marca: solo el borde, para las pantallas del paciente. */
export function MarcoCelular({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[2.6rem] bg-ns-ink p-[0.55rem] shadow-[0_40px_80px_-36px_rgb(11_26_58/0.6),inset_0_0_0_1px_rgb(255_255_255/0.08)]",
        className,
      )}
    >
      <div className="h-full overflow-hidden rounded-[2.1rem] bg-white">{children}</div>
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
