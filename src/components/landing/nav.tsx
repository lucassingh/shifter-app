"use client";

import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { BrandMark } from "@/components/brand/brand-mark";
import { cn } from "@/lib/utils";
import { useIntroDone } from "./intro";
import Magnet from "./react-bits/Magnet";

const LINKS = [
  { id: "servicios", label: "Servicios" },
  { id: "equipo", label: "Equipo" },
  { id: "reservar", label: "Cómo reservar" },
  { id: "coberturas", label: "Coberturas" },
];

/** Sección que ocupa el centro de la pantalla (para marcar el link activo). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        setActive(ids.find((id) => visible.get(id)) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

const IDS = LINKS.map((link) => link.id);

export function LandingNav() {
  const { scrollY } = useScroll();
  const ready = useIntroDone();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(IDS);
  const pillId = useId();
  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 24));

  return (
    <motion.header
      initial={false}
      animate={ready ? { y: 0, opacity: 1 } : { y: -24, opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: ready ? 0.4 : 0 }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled || open ? "bg-[color-mix(in_oklab,var(--l-bone)_82%,transparent)] shadow-[0_1px_0_var(--l-line)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-[90rem] items-center gap-6 px-5 sm:px-8">
        <a href="#inicio" className="flex items-center gap-3" aria-label="Bilbao + Bourdichon, volver al inicio">
          <BrandMark className="h-8 w-7 text-[var(--l-sand)]" strokeWidth={2.4} />
          <span className="hidden text-[0.78rem] font-medium uppercase tracking-[0.28em] sm:inline">Bilbao + Bourdichon</span>
        </a>
        <ul className="ml-auto hidden items-center gap-1 text-sm lg:flex">
          {LINKS.map((link) => {
            const current = active === link.id;
            return (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={current ? "true" : undefined}
                  className={cn(
                    "relative inline-flex h-9 items-center rounded-full px-4 transition-colors duration-300",
                    current ? "text-[var(--l-ink)]" : "text-[var(--l-ink-2)] hover:text-[var(--l-ink)]",
                  )}
                >
                  {current && (
                    <motion.span
                      layoutId={pillId}
                      className="absolute inset-0 -z-10 rounded-full bg-[color-mix(in_oklab,var(--l-sand)_28%,transparent)]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm text-[var(--l-ink-2)] transition-colors hover:text-[var(--l-ink)] sm:inline-flex">
            Ingresar
          </Link>
          <Magnet padding={40} magnetStrength={4}>
            <Link
              href="/reservar"
              className="inline-flex h-10 items-center rounded-full bg-[var(--l-ink)] px-5 text-sm font-medium text-white transition-transform duration-200 active:scale-[0.97]"
            >
              Reservar turno
            </Link>
          </Magnet>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full lg:hidden"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden px-5 lg:hidden"
          >
            {[...LINKS.map((link) => ({ href: `#${link.id}`, label: link.label, id: link.id })), { href: "/login", label: "Ingresar al panel", id: "login" }].map((link) => (
              <li key={link.href} className="border-t border-[var(--l-line)]">
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active === link.id ? "true" : undefined}
                  className={cn("font-display block py-4 text-3xl", active === link.id && "text-[var(--l-taupe)]")}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
