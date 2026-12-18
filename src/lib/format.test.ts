import { describe, expect, it } from "vitest";
import { formatDate, formatRelativeTime } from "./format";

// Estos tests asumen siteConfig.locale = "es-AR". El espacio antes de "%"
// cambia según la versión de ICU (Node vs. navegador), por eso es opcional.

describe("formatDate", () => {
  it("no corre las fechas un día por la zona horaria", () => {
    expect(formatDate("2026-10-24", { day: "numeric", month: "long" })).toBe("24 de octubre");
  });
});

describe("formatRelativeTime", () => {
  const now = Date.parse("2026-10-24T12:00:00Z");
  const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

  it("elige la unidad más grande que corresponda", () => {
    expect(formatRelativeTime(ago(5), now)).toBe("hace 5 minutos");
    expect(formatRelativeTime(ago(180), now)).toBe("hace 3 horas");
    expect(formatRelativeTime(ago(24 * 60), now)).toBe("ayer");
  });
});
