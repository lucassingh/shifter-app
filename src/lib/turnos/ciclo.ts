import type { AppointmentStatus } from "@/lib/api/types";
import { turno, type AppAbility } from "@/lib/permisos";

/**
 * Ciclo de un turno: qué acciones tienen sentido según su estado y su fecha.
 * Quién puede hacer cada una lo deciden los permisos (src/lib/permisos); acá
 * solo se mira el turno. La API y la ficha del turno usan las dos cosas.
 */

export type AccionTurno = "check-in" | "call" | "attend" | "confirm" | "no-show" | "cancel" | "reschedule";

/** Orden en que se muestran; la primera que corresponde es la principal. */
export const ORDEN_TURNO: AccionTurno[] = ["call", "check-in", "attend", "confirm", "no-show", "cancel", "reschedule"];

type TurnoEnCiclo = { status: AppointmentStatus; date: string; calledAt?: string | null };

const ACTIVOS: AppointmentStatus[] = ["pending", "confirmed", "checked-in"];

const VALE: Record<AccionTurno, (item: TurnoEnCiclo, today: string) => boolean> = {
  "check-in": (item, today) => (item.status === "pending" || item.status === "confirmed") && item.date === today,
  call: (item) => item.status === "checked-in" && !item.calledAt,
  attend: (item) => item.status === "checked-in",
  confirm: (item, today) => item.status === "pending" && item.date >= today,
  "no-show": (item, today) => ACTIVOS.includes(item.status) && item.date <= today,
  cancel: (item, today) => item.status !== "checked-in" && ACTIVOS.includes(item.status) && item.date >= today,
  reschedule: (item, today) => (item.status === "pending" || item.status === "confirmed") && item.date >= today,
};

export const accionValida = (accion: AccionTurno, item: TurnoEnCiclo, today: string) => VALE[accion](item, today);

/** Estado al que pasa el turno con cada acción (las que cambian el estado). */
export const ESTADO_TRAS: Partial<Record<AccionTurno, AppointmentStatus>> = {
  "check-in": "checked-in",
  attend: "completed",
  confirm: "confirmed",
  "no-show": "no-show",
  cancel: "cancelled",
};

/** Acción que pide un cambio de estado; null si no hay ninguna que lleve a ese estado. */
export function accionHacia(status: AppointmentStatus): AccionTurno | null {
  const found = Object.entries(ESTADO_TRAS).find(([, value]) => value === status);
  return (found?.[0] as AccionTurno | undefined) ?? null;
}

/** Lo que esta persona puede hacer ahora con este turno, en orden de importancia. */
export function accionesDisponibles(
  ability: AppAbility,
  item: TurnoEnCiclo & { professionalId: string; patientId: string },
  today: string,
): AccionTurno[] {
  return ORDEN_TURNO.filter((accion) => accionValida(accion, item, today) && ability.can(accion, turno(item)));
}
