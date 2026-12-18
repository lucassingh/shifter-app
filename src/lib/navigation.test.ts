import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { navigation, navigationFor, userNavigation, type NavLink } from "@/config/navigation";
import type { Role } from "@/lib/api/types";
import { DASHBOARD_HOME, siteConfig } from "@/config/site";
import { defineAbilityFor } from "@/lib/permisos";
import { usuarioDePrueba } from "@/test/usuarios";
import { findRoute, getBreadcrumbs, getRouteMetadata, isActivePath } from "./navigation";

// Las expectativas salen de config/navigation.ts: siguen valiendo al rebrandear.
const items = navigation.flatMap((section) => section.items);
const group = items.find((item) => item.items !== undefined);
const links: NavLink[] = [
  ...items.flatMap((item) => (item.items ? item.items : [item])),
  ...userNavigation,
];

/** Los href del aside que ve un rol, con sus permisos reales. */
const hrefsDe = (role: Role) =>
  navigationFor(defineAbilityFor(usuarioDePrueba(role)), role)
    .flatMap((section) => section.items)
    .flatMap((item) => (item.items ? item.items : [item]))
    .map((l) => l.href);

describe("config/navigation", () => {
  it("cada href tiene su page.tsx en src/app", () => {
    const missing = links
      .map((link) => link.href)
      .filter((href) => {
        const page = join(process.cwd(), "src/app", href, "page.tsx");
        return !existsSync(page);
      });
    expect(missing, "Creá estas pantallas o quitalas de la navegación").toEqual([]);
  });

  it.each<Role>(["superadmin", "admin", "professional", "patient"])("no repite hrefs en el aside de %s", (role) => {
    const hrefs = hrefsDe(role);
    expect(hrefs.length).toBeGreaterThan(0);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("el superadmin no tiene pantallas con datos de pacientes", () => {
    const hrefs = hrefsDe("superadmin");
    for (const href of ["/dashboard/pacientes", "/dashboard/turnos", "/dashboard/agenda"]) expect(hrefs).not.toContain(href);
  });

  it("solo el paciente ve 'Sacar turno': ni la secretaría ni el profesional dan turnos", () => {
    expect(hrefsDe("patient")).toContain("/dashboard/nuevo-turno");
    for (const role of ["superadmin", "admin", "professional"] as const) expect(hrefsDe(role)).not.toContain("/dashboard/nuevo-turno");
  });

  it("cada rol ve solo lo suyo", () => {
    expect(hrefsDe("superadmin")).toEqual(["/dashboard", "/dashboard/centros", "/dashboard/alta-centro", "/dashboard/portales"]);
    expect(hrefsDe("professional")).toEqual(["/dashboard", "/dashboard/agenda", "/dashboard/turnos", "/dashboard/pacientes"]);
    expect(hrefsDe("patient")).toEqual([
      "/dashboard",
      "/dashboard/turnos",
      "/dashboard/nuevo-turno",
      "/dashboard/profesionales",
      "/dashboard/especialidades",
    ]);
    expect(hrefsDe("admin")).not.toContain("/dashboard/centros");
  });
});

describe("isActivePath", () => {
  it("la raíz del panel solo está activa en sí misma", () => {
    expect(isActivePath(DASHBOARD_HOME, DASHBOARD_HOME)).toBe(true);
    expect(isActivePath(`${DASHBOARD_HOME}/agenda`, DASHBOARD_HOME)).toBe(false);
  });

  it("marca la ruta exacta y sus subrutas, sin falsos prefijos", () => {
    expect(isActivePath("/item-1", "/item-1")).toBe(true);
    expect(isActivePath("/item-1/detalle", "/item-1")).toBe(true);
    expect(isActivePath("/item-10", "/item-1")).toBe(false);
  });
});

describe("findRoute y getBreadcrumbs", () => {
  it("resuelve un subitem con su grupo y su sección", () => {
    if (!group) return;
    const child = group.items[0];
    const match = findRoute(child.href);

    expect(match?.link.title).toBe(child.title);
    expect(match?.group?.title).toBe(group.title);
    expect(getBreadcrumbs(child.href)).toEqual([
      { label: siteConfig.name, href: DASHBOARD_HOME },
      { label: group.title },
      { label: child.title, href: child.href },
    ]);
  });

  it("incluye los links del menú de usuario", () => {
    const [link] = userNavigation;
    expect(findRoute(link.href)?.link.title).toBe(link.title);
  });

  it("resuelve una ficha por su pantalla madre", () => {
    expect(getBreadcrumbs("/dashboard/pacientes/p-001")).toEqual([
      { label: siteConfig.name, href: DASHBOARD_HOME },
      { label: "Directorio" },
      { label: "Pacientes", href: "/dashboard/pacientes" },
      { label: "Ficha" },
    ]);
  });

  it("devuelve un breadcrumb de 'no encontrada' para rutas desconocidas", () => {
    expect(findRoute("/no-existe")).toBeUndefined();
    expect(getBreadcrumbs("/no-existe").at(-1)).toEqual({ label: "Página no encontrada" });
  });

  it("toma el título de la pantalla para la metadata", () => {
    const [first] = links;
    expect(getRouteMetadata(first.href).title).toBe(first.title);
  });
});
