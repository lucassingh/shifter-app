"use client";

import { motion } from "motion/react";
import type { AvailabilityDay } from "@/lib/api/types";
import { cn } from "@/lib/utils";

const DAY = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MONTH = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function parts(date: string) {
  const value = new Date(`${date}T00:00:00Z`);
  return { weekday: DAY[value.getUTCDay()], day: value.getUTCDate(), month: MONTH[value.getUTCMonth()] };
}

type Props = {
  days: AvailabilityDay[];
  date: string | null;
  time: string | null;
  onDate: (date: string) => void;
  onTime: (time: string) => void;
  /** Botones más grandes para el celular (reserva del paciente). */
  size?: "md" | "lg";
};

/** Tira de días con turnos libres + grilla de horarios del día elegido. */
export function DaySlotPicker({ days, date, time, onDate, onTime, size = "md" }: Props) {
  const selectedDay = days.find((day) => day.date === date) ?? null;

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Día" className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {days.map((day) => {
          const { weekday, day: number, month } = parts(day.date);
          const active = day.date === date;
          return (
            <button
              key={day.date}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${weekday} ${number} de ${month}, ${day.slots.length} horarios libres`}
              onClick={() => onDate(day.date)}
              className={cn(
                "flex shrink-0 flex-col items-center rounded-xl border px-3 py-2 transition-[background-color,border-color,color,scale] duration-150 ease-snappy active:scale-[0.96]",
                size === "lg" ? "w-[4.6rem]" : "w-16",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-card"
                  : "border-border-strong bg-surface hover:border-primary/60 hover:bg-primary/5",
              )}
            >
              <span className={cn("text-[11px] uppercase tracking-wide", active ? "opacity-90" : "text-muted-foreground")}>
                {weekday}
              </span>
              <span className={cn("font-semibold tabular-nums", size === "lg" ? "text-xl" : "text-lg")}>{number}</span>
              <span className={cn("text-[11px]", active ? "opacity-90" : "text-muted-foreground")}>{month}</span>
            </button>
          );
        })}
      </div>

      {selectedDay ? (
        <motion.div
          key={selectedDay.date}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.35, bounce: 0 }}
          role="radiogroup"
          aria-label="Horario"
          className={cn("grid gap-2", size === "lg" ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-4 sm:grid-cols-6 lg:grid-cols-8")}
        >
          {selectedDay.slots.map((slot) => {
            const active = slot === time;
            return (
              <button
                key={slot}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onTime(slot)}
                className={cn(
                  "rounded-lg border text-sm font-medium tabular-nums transition-[background-color,border-color,color,scale] duration-150 ease-snappy active:scale-[0.96]",
                  size === "lg" ? "h-12 text-base" : "h-10",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border-strong bg-surface hover:border-primary/60 hover:bg-primary/5",
                )}
              >
                {slot}
              </button>
            );
          })}
        </motion.div>
      ) : (
        <p className="text-sm text-muted-foreground">Elegí un día para ver los horarios.</p>
      )}
    </div>
  );
}
