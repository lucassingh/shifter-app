import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BrandMark, BrandWordmark } from "@/components/brand/brand-mark";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { PageSkeleton } from "@/components/views/skeletons";
import { api } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Reservar turno",
  description: "Reservá tu turno en Bilbao + Bourdichon en tres pasos, desde el celular.",
};

export default function ReservePage({ searchParams }: PageProps<"/reservar">) {
  return (
    <div data-theme="light" className="min-h-dvh bg-canvas text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3" aria-label="Volver al sitio de Bilbao + Bourdichon">
            <BrandMark className="h-8 w-7 text-brand-mark" strokeWidth={2.4} />
            <BrandWordmark className="hidden text-[13px] sm:inline-flex" />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft aria-hidden className="size-4" />
            Volver al sitio
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-primary">Turnos online · 24 h</p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Reservá tu turno en tres pasos</h1>
          <p className="text-muted-foreground">Elegí con quién y cuándo, y confirmá con tu DNI. Te escribimos por WhatsApp para confirmar.</p>
        </div>
        <Suspense fallback={<PageSkeleton />}>
          <PublicBooking searchParams={searchParams} />
        </Suspense>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck aria-hidden className="size-4" />
          Conexión segura. Tus datos de salud se tratan según la Ley 25.326.
        </p>
      </main>
    </div>
  );
}

async function PublicBooking({ searchParams }: Pick<PageProps<"/reservar">, "searchParams">) {
  const params = await searchParams;
  const [professionals, insurances] = await Promise.all([api.professionals.list(), api.insurances.list()]);
  const professionalId = typeof params.profesional === "string" ? params.profesional : undefined;

  return (
    <BookingWizard
      mode="public"
      channel="web"
      professionals={professionals}
      insurances={insurances}
      initial={{ professionalId }}
      doneHref="/"
    />
  );
}
