import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { Manifesto, ServicesMarquee } from "@/components/landing/motion-sections";
import { LandingNav } from "@/components/landing/nav";
import {
  BookingSteps,
  CoverageFaq,
  FinalCta,
  LandingFooter,
  Services,
  Team,
  Technology,
} from "@/components/landing/sections";

export const metadata: Metadata = {
  title: { absolute: "Bilbao + Bourdichon · Dermatología y estética en Córdoba" },
  description:
    "Dermatología clínica, estética facial y tecnología láser en Córdoba. Reservá tu turno online las 24 horas.",
  openGraph: {
    title: "Bilbao + Bourdichon · Dermatología y estética",
    description: "Cuidamos la salud de tu piel. Turnos online las 24 horas.",
    images: ["/landing/hero-portrait.jpg"],
  },
};

export default function LandingPage() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-[70] rounded-full bg-[var(--l-ink)] px-5 py-3 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <LandingNav />
      <main id="contenido">
        <Hero />
        <ServicesMarquee />
        <Manifesto />
        <Services />
        <Technology />
        <Team />
        <BookingSteps />
        <CoverageFaq />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  );
}
