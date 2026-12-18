import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import type { Acceso } from "@/lib/session/accesos";
import { LoginForm } from "./login-form";

type Props = {
  /** Logo completo de la marca (horizontal). Sin logo: isotipo o monograma con el nombre. */
  logo: string | null;
  isotipo: string | null;
  initials: string;
  name: string;
  title: string;
  subtitle: string;
  back: { href: string; label: string };
  accesos: Acceso[];
  /** Slug del centro; vacío en /login. */
  centro?: string;
  /** CSS de marca blanca del centro (colores). */
  css?: string | null;
};

/**
 * Pantalla de ingreso, la misma para Nodo Salud (/login) y para cada centro
 * (/<slug>/ingresar): cambia la marca (logo, colores) y los accesos de la demo.
 */
export function LoginScreen({ logo, isotipo, initials, name, title, subtitle, back, accesos, centro, css }: Props) {
  return (
    <main
      data-theme="light"
      className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-canvas px-4 py-12 text-foreground"
    >
      {css && <style>{css}</style>}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[30rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--color-accent),transparent)] opacity-30"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-40 -z-10 size-[34rem] rounded-full bg-[radial-gradient(closest-side,var(--color-primary),transparent)] opacity-[0.08]"
      />

      <Link
        href={back.href}
        className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-md text-[13px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {back.label}
      </Link>

      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-5 text-center">
          {logo ? (
            // Logo del centro o de Nodo Salud: un archivo de su marca.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={name} className="h-11 w-auto max-w-[16rem] object-contain" />
          ) : (
            <span className="flex items-center gap-3">
              <Logo isotipo={isotipo} initials={initials} className="size-11 rounded-xl text-sm" />
              <span className="text-lg font-semibold tracking-tight">{name}</span>
            </span>
          )}
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        <Card className="p-6">
          <Suspense>
            <LoginForm accesos={accesos} centro={centro} remitente={name} />
          </Suspense>
        </Card>

        {/* Una sola línea corta: el escudo queda alineado con el texto en cualquier ancho. */}
        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs leading-none text-muted-foreground">
          <ShieldCheck aria-hidden className="size-3.5 shrink-0" />
          <span className="whitespace-nowrap">Conexión cifrada · Demo con datos ficticios</span>
        </p>
      </div>
    </main>
  );
}
