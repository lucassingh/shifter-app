import {
  BellRing,
  CalendarDays,
  CalendarPlus,
  ChartColumn,
  FolderHeart,
  HeartPulse,
  Hourglass,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/session/users";

/** Destino navegable. Cada `href` necesita su page.tsx en src/app. */
export type NavLink = {
  title: string;
  href: string;
  icon?: LucideIcon;
  /** Se muestra como bajada en el header de la pantalla. */
  description?: string;
  /** Etiqueta corta junto al item (ej. "Nuevo"). */
  badge?: string;
  /** Roles que ven el item. Sin definir: todos. */
  roles?: Role[];
  /** Título distinto según el rol (ej. "Mis turnos" para el paciente). */
  titleByRole?: Partial<Record<Role, string>>;
};

/** Item del aside: un link directo o un grupo desplegable con subitems. */
export type NavItem =
  | (NavLink & { icon: LucideIcon; items?: never })
  | {
      title: string;
      icon: LucideIcon;
      items: NavLink[];
      roles?: Role[];
      href?: never;
      description?: never;
      badge?: never;
      titleByRole?: never;
    };

export type NavGroup = Extract<NavItem, { items: NavLink[] }>;

export type NavSection = {
  label: string;
  items: NavItem[];
};

const STAFF: Role[] = ["admin", "professional"];
const allowed = (roles: Role[] | undefined, role: Role) => !roles || roles.includes(role);
const ADMIN: Role[] = ["admin"];

export const navigation: NavSection[] = [
  {
    label: "Operación",
    items: [
      {
        title: "Inicio",
        href: "/dashboard",
        icon: LayoutGrid,
        description: "Cómo viene el centro hoy y en los últimos 30 días.",
      },
      {
        title: "Agenda",
        href: "/dashboard/agenda",
        icon: CalendarDays,
        roles: STAFF,
        titleByRole: { professional: "Mi agenda" },
        description: "Todos los profesionales en una sola agenda, en tiempo real.",
      },
      {
        title: "Turnos",
        href: "/dashboard/turnos",
        icon: ListChecks,
        titleByRole: { professional: "Mis turnos", patient: "Mis turnos" },
        description: "Buscá, confirmá, recibí y reprogramá turnos.",
      },
      {
        title: "Nuevo turno",
        href: "/dashboard/nuevo-turno",
        icon: CalendarPlus,
        titleByRole: { patient: "Sacar turno", professional: "Dar un turno" },
        description: "Un turno en menos de 30 segundos, con las reglas de cada profesional.",
      },
      {
        title: "Lista de espera",
        href: "/dashboard/lista-de-espera",
        icon: Hourglass,
        roles: ADMIN,
        description: "Cada turno que se libera se ofrece solo a quien lo estaba esperando.",
      },
    ],
  },
  {
    label: "Comunicación",
    items: [
      {
        title: "WhatsApp",
        href: "/dashboard/whatsapp",
        icon: MessageCircle,
        badge: "24/7",
        roles: ADMIN,
        description: "Un solo número para todo el centro: el asistente responde y da turnos.",
      },
      {
        title: "Recordatorios",
        href: "/dashboard/recordatorios",
        icon: BellRing,
        roles: ADMIN,
        description: "Confirmaciones automáticas 48 y 24 horas antes de cada turno.",
      },
    ],
  },
  {
    label: "Centro",
    items: [
      {
        title: "Directorio",
        icon: FolderHeart,
        items: [
          {
            title: "Profesionales",
            href: "/dashboard/profesionales",
            icon: Stethoscope,
            titleByRole: { patient: "Cartilla" },
            description: "Horarios, coberturas y reglas de atención de cada profesional.",
          },
          {
            title: "Especialidades",
            href: "/dashboard/especialidades",
            icon: HeartPulse,
            roles: ["admin", "patient"],
            description: "Las especialidades del centro y quién atiende cada una.",
          },
          {
            title: "Pacientes",
            href: "/dashboard/pacientes",
            icon: Users,
            roles: STAFF,
            titleByRole: { professional: "Mis pacientes" },
            description: "Fichas, historial de turnos y datos de contacto.",
          },
          {
            title: "Obras sociales",
            href: "/dashboard/obras-sociales",
            icon: ShieldCheck,
            roles: ADMIN,
            description: "Coberturas aceptadas, unificadas y sin duplicados.",
          },
        ],
      },
      {
        title: "Reportes",
        href: "/dashboard/reportes",
        icon: ChartColumn,
        roles: ADMIN,
        description: "Ocupación, ausentismo, canales y horarios de mayor demanda.",
      },
      {
        title: "Ajustes",
        href: "/dashboard/ajustes",
        icon: Settings,
        roles: STAFF,
        description: "Apariencia y preferencias de la cuenta.",
      },
    ],
  },
];

/** Links del menú del avatar en la navbar. */
export const userNavigation: NavLink[] = [
  {
    title: "Mi perfil",
    href: "/dashboard/perfil",
    icon: UserRound,
    titleByRole: { patient: "Mis datos" },
    description: "Datos personales y credenciales de acceso.",
  },
  { title: "Ajustes", href: "/dashboard/ajustes", icon: Settings, roles: STAFF },
];

/** Menú del avatar según el rol. */
export function userNavigationFor(role: Role): NavLink[] {
  return userNavigation
    .filter((link) => allowed(link.roles, role))
    .map((link) => ({ ...link, title: link.titleByRole?.[role] ?? link.title }));
}

/** La navegación que ve cada rol, con los títulos propios del rol. */
export function navigationFor(role: Role): NavSection[] {
  const relabel = (link: NavLink): NavLink => ({ ...link, title: link.titleByRole?.[role] ?? link.title });

  return navigation
    .map((section) => ({
      ...section,
      items: section.items.flatMap((item): NavItem[] => {
        if (!allowed(item.roles, role)) return [];
        if (item.items) {
          const children = item.items.filter((child) => allowed(child.roles, role)).map(relabel);
          if (children.length === 0) return [];
          // Un grupo con un solo item se muestra como link directo.
          if (children.length === 1) return [{ ...children[0], icon: children[0].icon ?? item.icon } as NavItem];
          return [{ ...item, items: children }];
        }
        return [relabel(item) as NavItem];
      }),
    }))
    .filter((section) => section.items.length > 0);
}
