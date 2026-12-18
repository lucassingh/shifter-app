import type { Metadata } from "next";
import {
  navigation,
  userNavigation,
  type NavGroup,
  type NavLink,
  type NavSection,
} from "@/config/navigation";
import { DASHBOARD_HOME, siteConfig } from "@/config/site";
import type { Role } from "@/lib/session/users";

export type RouteMatch = {
  link: NavLink;
  group?: NavGroup;
  section?: NavSection;
};

export type Crumb = { label: string; href?: string };

/** `pathname` null = ruta todavía desconocida (ningún item activo). */
export function isActivePath(pathname: string | null, href: string) {
  if (pathname === null) return false;
  if (href === DASHBOARD_HOME) return pathname === DASHBOARD_HOME;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Busca una ruta en la navegación del aside y en la del menú de usuario. */
export function findRoute(pathname: string): RouteMatch | undefined {
  for (const section of navigation) {
    for (const item of section.items) {
      if (item.items) {
        const link = item.items.find((child) => child.href === pathname);
        if (link) return { link, group: item, section };
      } else if (item.href === pathname) {
        return { link: item, section };
      }
    }
  }

  const link = userNavigation.find((entry) => entry.href === pathname);
  return link ? { link } : undefined;
}

/** Título y descripción de una pantalla, tomados de config/navigation.ts. */
export function getRouteMetadata(href: string): Metadata {
  const match = findRoute(href);
  return { title: match?.link.title, description: match?.link.description };
}

/**
 * Las fichas (`/dashboard/pacientes/123`) no están en el menú: se resuelven
 * por su pantalla madre y suman un último paso "Ficha".
 */
function findParentRoute(pathname: string): RouteMatch | undefined {
  const segments = pathname.split("/");
  while (segments.length > 2) {
    segments.pop();
    const match = findRoute(segments.join("/"));
    if (match && match.link.href !== DASHBOARD_HOME) return match;
  }
  return undefined;
}

/** `rootLabel`: la marca del panel (el centro con apariencia propia, o Nodo Salud). */
export function getBreadcrumbs(pathname: string, role?: Role, rootLabel = siteConfig.name): Crumb[] {
  const root: Crumb = { label: rootLabel, href: DASHBOARD_HOME };
  const match = findRoute(pathname);
  const trail = (route: RouteMatch) => [
    ...(route.group ? [{ label: route.group.title }] : []),
    { label: (role && route.link.titleByRole?.[role]) || route.link.title, href: route.link.href },
  ];

  if (match) return [root, ...trail(match)];

  const parent = findParentRoute(pathname);
  if (parent) {
    const last = pathname.split("/").at(-1);
    return [root, ...trail(parent), { label: last === "nuevo" ? "Nuevo" : last === "editar" ? "Editar" : "Ficha" }];
  }

  return [root, { label: "Página no encontrada" }];
}
