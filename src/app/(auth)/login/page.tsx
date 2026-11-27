import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BrandMark, BrandWordmark } from "@/components/brand/brand-mark";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar al panel" };

export default function LoginPage() {
  return (
    <main
      data-theme="light"
      className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-canvas px-4 py-12 text-foreground"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[30rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--color-accent),transparent)] opacity-40"
      />
      <BrandMark
        className="pointer-events-none absolute -right-24 bottom-[-6rem] -z-10 size-[38rem] text-brand-mark opacity-[0.16] [mask-image:radial-gradient(closest-side,black_30%,transparent)]"
        strokeWidth={0.9}
      />

      <Link
        href="/"
        className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-md text-[13px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Volver al sitio
      </Link>

      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-5 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-tile text-brand-mark shadow-[inset_0_0_0_1px_rgb(0_0_0/0.05)]">
            <BrandMark className="size-9" strokeWidth={2} />
          </span>
          <BrandWordmark className="text-[15px] text-foreground" />
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight">Panel del centro</h1>
            <p className="text-sm text-muted-foreground">{siteConfig.location}</p>
          </div>
        </div>

        <Card className="p-6">
          <Suspense>
            <LoginForm />
          </Suspense>
        </Card>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <ShieldCheck aria-hidden className="size-3.5" />
          Conexión segura y contraseña cifrada. Entorno de demostración.
        </p>
      </div>
    </main>
  );
}
