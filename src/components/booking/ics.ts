import type { AppointmentView } from "@/lib/api/types";
import { fromMinutes, toMinutes } from "@/lib/dates";

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "jueves 27 de noviembre" sin depender de Intl (mismo texto en servidor y cliente). */
export function longDate(date: string) {
  const value = new Date(`${date}T00:00:00Z`);
  return `${DAYS[value.getUTCDay()]} ${value.getUTCDate()} de ${MONTHS[value.getUTCMonth()]}`;
}

const stamp = (date: string, time: string) => `${date.replaceAll("-", "")}T${time.replace(":", "")}00`;

/** Evento de calendario (.ics) del turno, en hora de Córdoba. */
export function buildIcs(appointment: AppointmentView, centro?: string | null) {
  const end = fromMinutes(toMinutes(appointment.time) + appointment.durationMinutes);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nodo Salud//Turnos//ES",
    "BEGIN:VEVENT",
    `UID:${appointment.id}@nodosalud`,
    `DTSTART;TZID=America/Argentina/Cordoba:${stamp(appointment.date, appointment.time)}`,
    `DTEND;TZID=America/Argentina/Cordoba:${stamp(appointment.date, end)}`,
    `SUMMARY:Turno con ${appointment.professionalName}`,
    `DESCRIPTION:${appointment.specialtyName} · ${appointment.insuranceName}`,
    ...(centro ? [`LOCATION:${centro}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(appointment: AppointmentView, centro?: string | null) {
  const blob = new Blob([buildIcs(appointment, centro)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `turno-${appointment.date}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}
