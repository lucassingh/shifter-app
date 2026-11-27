"use client";

import { CalendarCheck2, Check, LockKeyhole, MessageCircle, Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { BrandMark } from "@/components/brand/brand-mark";
import { cn } from "@/lib/utils";

/**
 * Demo animada (en bucle) de la reserva y del acceso del paciente a sus
 * turnos. Es ilustrativa: el texto real de cada paso está en la sección.
 */

const TABS = [
  { id: "reservar", label: "Reservar un turno" },
  { id: "mis-turnos", label: "Ver mis turnos" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function BookingDemo() {
  const [tab, setTab] = useState<TabId>("reservar");
  const baseId = useId();

  return (
    <div className="mx-auto w-full max-w-sm">
      <div role="tablist" aria-label="Demostración" className="mb-6 grid grid-cols-2 rounded-full border border-[var(--l-line)] bg-white/60 p-1 backdrop-blur">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${baseId}-${item.id}`}
              aria-selected={active}
              aria-controls={`${baseId}-${item.id}-panel`}
              onClick={() => setTab(item.id)}
              className="relative rounded-full px-4 py-2.5 text-sm font-medium"
            >
              {active && (
                <motion.span
                  layoutId={`${baseId}-pill`}
                  className="absolute inset-0 rounded-full bg-[var(--l-ink)]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className={cn("relative transition-colors", active ? "text-white" : "text-[var(--l-ink-2)]")}>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${baseId}-${tab}-panel`} aria-labelledby={`${baseId}-${tab}`}>
        <Phone>{tab === "reservar" ? <BookingLoop /> : <PatientLoop />}</Phone>
      </div>

      <p className="mt-5 text-center text-sm text-[var(--l-ink-2)]">
        {tab === "reservar" ? (
          <>Sin cuenta ni contraseña: confirmás con tu DNI y un código por WhatsApp.</>
        ) : (
          <>
            Tus turnos, siempre a mano.{" "}
            <Link href="/login" className="font-medium text-[var(--l-ink)] underline underline-offset-4">
              Probalo como paciente
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div
      aria-hidden
      className="relative h-[33rem] overflow-hidden rounded-[2.6rem] border-[10px] border-[var(--l-ink)] bg-[var(--l-paper)] shadow-[0_50px_100px_-50px_rgb(28_29_31/0.6)]"
    >
      <div className="flex items-center gap-2 px-5 pb-2 pt-5">
        <BrandMark className="h-6 w-5 text-[var(--l-sand)]" strokeWidth={2.6} />
        <span className="text-[10px] font-medium uppercase tracking-[0.24em]">Bilbao + Bourdichon</span>
      </div>
      <div className="px-5">{children}</div>
    </div>
  );
}

/** Avanza un paso cada `ms` y vuelve a empezar. Con reducir movimiento, queda fijo. */
function useLoop(steps: number, ms: number, still: number) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setStep((value) => (value + 1) % steps), ms);
    return () => clearInterval(timer);
  }, [reduce, steps, ms]);
  return reduce ? still : step;
}

const screen = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
  transition: { type: "spring" as const, duration: 0.5, bounce: 0 },
};

/** Marca de "toque" sobre el elemento elegido. */
function Tap() {
  return (
    <motion.span
      className="pointer-events-none absolute right-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-[var(--l-taupe)]/30"
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: [0.4, 1.3, 1], opacity: [0, 1, 0.6] }}
      transition={{ duration: 0.7, delay: 0.5 }}
    />
  );
}

function Progress({ step, total = 3 }: { step: number; total?: number }) {
  return (
    <div className="mt-2 flex gap-1.5">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--l-pearl)]">
          <motion.span
            className="block h-full rounded-full bg-[var(--l-ink)]"
            initial={false}
            animate={{ width: index < step ? "100%" : "0%" }}
            transition={{ duration: 0.6 }}
          />
        </span>
      ))}
    </div>
  );
}

const PROS = [
  ["Dr. Fernando Bilbao", "Dermatología"],
  ["Dra. Mercedes Bourdichon", "Medicina estética"],
  ["Mapeo de lunares", "Dermatoscopía digital"],
] as const;
const DAYS = ["mar 1", "jue 3", "lun 7", "mar 8"];
const TIMES = ["09:00", "09:15", "10:15", "10:45", "11:30", "12:00"];

function BookingLoop() {
  const step = useLoop(5, 2200, 2);
  return (
    <AnimatePresence mode="wait">
      <motion.div key={step} {...screen} className="pt-3">
        {step === 0 && (
          <>
            <p className="text-xs text-[var(--l-ink-2)]">Paso 1 de 3</p>
            <Progress step={0} />
            <p className="font-display mt-3 text-3xl">¿Con quién?</p>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--l-line)] px-3 py-2.5 text-xs text-[var(--l-ink-2)]">
              <Search className="size-3.5" /> Profesional o tratamiento
            </div>
            <ul className="mt-3 space-y-2">
              {PROS.map(([name, role], index) => (
                <li
                  key={name}
                  className={cn(
                    "relative rounded-xl border px-3 py-2.5 transition-colors duration-500",
                    index === 0 ? "border-[var(--l-ink)] bg-[var(--l-bone)]" : "border-[var(--l-line)]",
                  )}
                >
                  <p className="text-sm font-medium">{name}</p>
                  <p className="text-xs text-[var(--l-ink-2)]">{role}</p>
                  {index === 0 && <Tap />}
                </li>
              ))}
            </ul>
          </>
        )}
        {(step === 1 || step === 2) && (
          <>
            <p className="text-xs text-[var(--l-ink-2)]">Paso 2 de 3</p>
            <Progress step={1} />
            <p className="font-display mt-3 text-3xl">¿Cuándo?</p>
            <div className="mt-4 flex gap-2">
              {DAYS.map((day, index) => (
                <span
                  key={day}
                  className={cn(
                    "relative flex-1 rounded-xl border px-1 py-2 text-center text-xs transition-colors duration-500",
                    index === 1 ? "border-[var(--l-ink)] bg-[var(--l-ink)] text-white" : "border-[var(--l-line)]",
                  )}
                >
                  {day}
                </span>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {TIMES.map((time, index) => (
                <span
                  key={time}
                  className={cn(
                    "relative rounded-lg border py-2.5 text-center text-sm tabular-nums transition-colors duration-500",
                    step === 2 && index === 2 ? "border-[var(--l-taupe)] bg-[var(--l-sand-soft)] font-medium" : "border-[var(--l-line)]",
                  )}
                >
                  {time}
                  {step === 2 && index === 2 && <Tap />}
                </span>
              ))}
            </div>
            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--l-bone)] p-3 text-xs">
                <CalendarCheck2 className="size-4 text-[var(--l-taupe)]" />
                Jue 3/12 · 10:15 · Dr. Fernando Bilbao
              </motion.div>
            )}
          </>
        )}
        {step === 3 && (
          <>
            <p className="text-xs text-[var(--l-ink-2)]">Paso 3 de 3</p>
            <Progress step={2} />
            <p className="font-display mt-3 text-3xl">Tus datos</p>
            <p className="mt-4 text-xs font-medium">DNI</p>
            <Typewriter text="40.123.456" className="mt-1.5 rounded-xl border border-[var(--l-ink)] px-3 py-2.5 text-sm tabular-nums" />
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs text-[var(--l-ink-2)]">
                <MessageCircle className="size-3.5" /> Te enviamos un código por WhatsApp
              </p>
              <div className="flex gap-2">
                {["4", "8", "2", "1"].map((digit, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 + index * 0.15 }}
                    className="grid h-11 flex-1 place-items-center rounded-lg border border-[var(--l-line)] text-lg font-medium"
                  >
                    {digit}
                  </motion.span>
                ))}
              </div>
            </motion.div>
            <span className="mt-5 flex h-11 items-center justify-center rounded-full bg-[var(--l-ink)] text-sm font-medium text-white">Reservar turno</span>
          </>
        )}
        {step === 4 && (
          <div className="grid place-items-center pt-14 text-center">
            <motion.span
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", bounce: 0.45, duration: 0.7 }}
              className="grid size-16 place-items-center rounded-full bg-[#2d6e4e] text-white"
            >
              <Check className="size-8" />
            </motion.span>
            <p className="font-display mt-5 text-3xl">¡Turno reservado!</p>
            <p className="mt-2 text-sm text-[var(--l-ink-2)]">Jueves 3 de diciembre · 10:15</p>
            <p className="text-sm text-[var(--l-ink-2)]">Dr. Fernando Bilbao</p>
            <p className="mt-6 flex items-center gap-1.5 rounded-full bg-[var(--l-bone)] px-3 py-2 text-xs">
              <MessageCircle className="size-3.5" /> Te confirmamos por WhatsApp
            </p>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function PatientLoop() {
  const step = useLoop(3, 2600, 2);
  return (
    <AnimatePresence mode="wait">
      <motion.div key={step} {...screen} className="pt-3">
        {step < 2 ? (
          <>
            <p className="font-display mt-2 text-3xl">Mis turnos</p>
            <p className="mt-1 text-sm text-[var(--l-ink-2)]">Ingresá con tu celular, sin contraseña.</p>
            <p className="mt-6 text-xs font-medium">Celular</p>
            <div className="mt-1.5 rounded-xl border border-[var(--l-line)] px-3 py-2.5 text-sm tabular-nums">351 811-4420</div>
            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-2">
                <p className="flex items-center gap-1.5 text-xs text-[var(--l-ink-2)]">
                  <LockKeyhole className="size-3.5" /> Código que te llegó por WhatsApp
                </p>
                <div className="flex gap-2">
                  {["7", "3", "0", "9"].map((digit, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 + index * 0.18 }}
                      className="grid h-11 flex-1 place-items-center rounded-lg border border-[var(--l-ink)] text-lg font-medium"
                    >
                      {digit}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}
            <span className="mt-6 flex h-11 items-center justify-center rounded-full bg-[var(--l-ink)] text-sm font-medium text-white">
              {step === 0 ? "Enviarme el código" : "Ingresar"}
            </span>
          </>
        ) : (
          <>
            <p className="text-xs text-[var(--l-ink-2)]">Hola, Francisco</p>
            <p className="font-display text-3xl">Tu próximo turno</p>
            <div className="mt-4 rounded-2xl bg-[var(--l-bone)] p-4">
              <p className="text-lg font-semibold">Jue 3/12 · 10:15</p>
              <p className="text-sm text-[var(--l-ink-2)]">Dr. Fernando Bilbao · Dermatología</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#e5f0ea] px-2.5 py-1 text-xs font-medium text-[#2d6e4e]">
                <Check className="size-3" /> Confirmado
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-medium">
                <span className="rounded-full border border-[var(--l-line)] bg-white py-2 text-center">Reprogramar</span>
                <span className="rounded-full border border-[var(--l-line)] bg-white py-2 text-center">Cancelar</span>
              </div>
            </div>
            <p className="mt-5 text-xs font-medium text-[var(--l-ink-2)]">Anteriores</p>
            <ul className="mt-2 divide-y divide-[var(--l-line)] text-sm">
              <li className="flex justify-between py-2"><span>Mapeo de lunares</span><span className="text-[var(--l-ink-2)]">12/09</span></li>
              <li className="flex justify-between py-2"><span>Dr. Fernando Bilbao</span><span className="text-[var(--l-ink-2)]">04/06</span></li>
            </ul>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function Typewriter({ text, className }: { text: string; className?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setCount((value) => Math.min(text.length, value + 1)), 70);
    return () => clearInterval(timer);
  }, [text]);
  return (
    <div className={className}>
      {text.slice(0, count)}
      <span className="ml-px inline-block h-4 w-px animate-pulse bg-[var(--l-ink)] align-middle" />
    </div>
  );
}
