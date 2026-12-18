import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Nodo Salud" },
  description: "Turnos y gestión para centros de salud.",
};

/**
 * Lugar reservado para la landing del producto (Nodo Salud), que se arma en la
 * etapa 4 del plan (docs/plan-de-trabajo.md). La landing de Bilbao + Bourdichon
 * se movió a su propio proyecto: turnero-workspace/landing-b-b.
 */
export default function HomePage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-6">
      <div className="max-w-md space-y-4 text-center">
        <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-muted-foreground">En construcción</p>
        <h1 className="text-3xl font-semibold tracking-tight">Nodo Salud</h1>
        <p className="text-muted-foreground">
          Turnos y gestión para centros de salud. La landing del producto está en camino.
        </p>
        <Link
          href="/login"
          className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform active:scale-[0.97]"
        >
          Ingresar al panel
        </Link>
      </div>
    </main>
  );
}
