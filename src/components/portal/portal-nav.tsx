"use client";

import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SECCIONES = [
  { href: "#especialidades", label: "Especialidades" },
  { href: "#profesionales", label: "Profesionales" },
  { href: "#coberturas", label: "Coberturas" },
  { href: "#como-funciona", label: "Cómo sacar turno" },
];

/**
 * Navbar de Nodo Salud para el portal de un centro: el logo del centro a la
 * izquierda, la firma "con nodo salud" y las acciones del paciente.
 */
export function PortalNav({
  nombre,
  logo,
  slug,
  sacarTurno,
}: {
  nombre: string;
  logo: string;
  slug: string;
  sacarTurno: string;
}) {
  const ingresar = `/${slug}/ingresar`;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled || open
          ? "border-[#e2e8f2] bg-white/90 shadow-[0_8px_30px_-20px_rgb(11_26_58/0.35)] backdrop-blur-xl"
          : "border-transparent bg-white/0",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center gap-4 px-5 sm:px-8">
        <Link href="#inicio" className="flex shrink-0 items-center rounded-md" aria-label={`${nombre}, ir al inicio`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" width={163} height={29} className="h-[29px] w-auto sm:h-8" />
        </Link>
        <span aria-hidden className="hidden h-6 w-px bg-[#e2e8f2] md:block" />
        <span className="hidden items-center gap-1.5 text-[12px] text-[#66728a] md:flex">
          con
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/nodo-salud.svg" alt="Nodo Salud" width={103} height={14} className="h-3.5 w-auto" />
        </span>

        <nav aria-label="Secciones" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {SECCIONES.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-[#3b4760] transition-colors hover:bg-centro-tint hover:text-centro-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-4">
          <Link
            href={ingresar}
            className="hidden h-10 items-center rounded-xl px-4 text-[14.5px] font-semibold text-centro-ink transition-colors hover:bg-centro-tint sm:inline-flex"
          >
            Mis turnos
          </Link>
          <Link
            href={sacarTurno}
            className="inline-flex h-10 items-center rounded-xl bg-centro px-4 text-[14.5px] font-semibold text-white shadow-[0_8px_20px_-10px_var(--centro)] transition-[background-color,transform] duration-200 ease-snappy hover:bg-centro-deep active:scale-[0.97]"
          >
            Sacar turno
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="portal-menu"
            className="inline-flex size-11 items-center justify-center rounded-xl text-centro-ink transition-colors hover:bg-centro-tint lg:hidden"
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="portal-menu"
            aria-label="Secciones"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", duration: 0.45, bounce: 0 }}
            className="overflow-hidden border-t border-[#e2e8f2] lg:hidden"
          >
            <ul className="mx-auto grid max-w-[1240px] gap-1 px-5 py-4 sm:px-8">
              {SECCIONES.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex h-12 items-center rounded-xl px-3 text-base font-medium text-ns-ink hover:bg-centro-tint"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href={ingresar} className="flex h-12 items-center rounded-xl px-3 text-base font-medium text-ns-ink hover:bg-centro-tint">
                  Mis turnos
                </Link>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
