import type { Professional } from "@/lib/api/types";
import { addDays, weekdayOf } from "@/lib/dates";

/** Primera fecha desde `today + minAhead` en que atiende el profesional. */
export function nextWorkingDate(professional: Professional, today: string, minAhead = 1) {
  const weekdays = new Set(professional.schedule.map((item) => item.weekday));
  for (let offset = minAhead; offset < minAhead + 21; offset++) {
    const date = addDays(today, offset);
    if (weekdays.has(weekdayOf(date))) return date;
  }
  return addDays(today, minAhead);
}

/** Primera fecha desde `today + minAhead` en que el profesional atiende a esa hora. */
export function nextWorkingDateAt(professional: Professional, today: string, minAhead: number, time: string) {
  for (let offset = minAhead; offset < minAhead + 21; offset++) {
    const date = addDays(today, offset);
    const covers = professional.schedule.some(
      (item) => item.weekday === weekdayOf(date) && item.from <= time && time < item.to,
    );
    if (covers) return date;
  }
  return nextWorkingDate(professional, today, minAhead);
}
