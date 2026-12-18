"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EASE } from "@/components/portal/motion";
import { cn } from "@/lib/utils";
import { EXTERNO, SECCIONES, kickoffHref } from "./datos";

/**
 * Navbar de la landing: logo, secciones y las dos acciones (entrar al panel y
 * coordinar un kickoff). Se esconde al bajar y vuelve al subir.
 */
export function NodoNav() {
  const [scrolled, setScrolled] = useState(false);
  const [oculto, setOculto] = useState(false);
  const [open, setOpen] = useState(false);
  const ultimo = useRef(0);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - ultimo.current;
      setScrolled(y > 12);
      if (y < 640) setOculto(false);
      else if (delta > 3) setOculto(true);
      else if (delta < -3) setOculto(false);
      ultimo.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      boton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[transform,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
        oculto && !open ? "-translate-y-full focus-within:translate-y-0" : "translate-y-0",
        scrolled || open
          ? "border-b border-ns-ink/8 bg-white/85 shadow-[0_10px_40px_-28px_rgb(11_26_58/0.45)] backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center gap-6 px-5 sm:h-[76px] sm:px-8">
        <Link href="#inicio" className="flex shrink-0 items-center rounded-md" aria-label="Nodo Salud, ir al inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/nodo-salud.svg" alt="" width={618} height={108} className="h-[26px] w-auto sm:h-[30px]" />
        </Link>

        <nav aria-label="Secciones" className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {SECCIONES.map((seccion) => (
              <li key={seccion.id}>
                <a
                  href={`#${seccion.id}`}
                  className="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-ns-ink/70 transition-colors duration-200 hover:bg-ns-ink/[0.05] hover:text-ns-ink"
                >
                  {seccion.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-full px-4 py-2 text-[14.5px] font-medium text-ns-ink/75 transition-colors hover:text-ns-ink sm:inline-flex"
          >
            Ingresar
          </Link>
          <a
            href={kickoffHref}
            {...EXTERNO}
            className="group hidden h-11 items-center gap-2 rounded-full bg-ns-ink pl-5 pr-4 text-[14.5px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-ns-blue active:scale-[0.97] sm:inline-flex"
          >
            Coordinar un kickoff
            <span className="sr-only"> (por WhatsApp, se abre en otra pestaña)</span>
            <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <button
            ref={boton}
            type="button"
            onClick={() => setOpen((valor) => !valor)}
            aria-expanded={open}
            aria-controls="nodo-menu"
            aria-label={open ? "Cerrar el menú" : "Abrir el menú"}
            className="grid size-11 place-items-center rounded-full text-ns-ink transition-colors hover:bg-ns-ink/[0.06] active:scale-[0.96] lg:hidden"
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="nodo-menu"
            aria-label="Secciones"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden border-t border-ns-ink/8 lg:hidden"
          >
            <ul className="mx-auto max-w-[1360px] px-5 pb-6 pt-3 sm:px-8">
              {SECCIONES.map((seccion, index) => (
                <li key={seccion.id} className="border-b border-ns-ink/8">
                  <a
                    href={`#${seccion.id}`}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-4 font-display text-[1.65rem] font-extrabold tracking-[-0.035em] text-ns-ink"
                  >
                    <span className="font-mono text-[12px] font-normal tracking-normal text-ns-blue">0{index + 1}</span>
                    {seccion.label}
                  </a>
                </li>
              ))}
              <li className="flex flex-wrap gap-3 pt-5">
                <a href={kickoffHref} {...EXTERNO} className="inline-flex h-12 items-center rounded-full bg-ns-ink px-6 font-semibold text-white">
                  Coordinar un kickoff
                  <span className="sr-only"> (por WhatsApp, se abre en otra pestaña)</span>
                </a>
                <Link href="/login" className="inline-flex h-12 items-center rounded-full border border-ns-ink/15 px-6 font-semibold text-ns-ink">
                  Ingresar
                </Link>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
