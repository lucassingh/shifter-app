import {
  Blocks,
  Building2,
  CalendarDays,
  CalendarPlus,
  CirclePlus,
  DoorOpen,
  FolderHeart,
  Globe,
  HeartPulse,
  LayoutGrid,
  ListChecks,
  Palette,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Accion, AppAbility, Sujeto } from "@/lib/permisos";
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
  /** Permiso que hace falta para verlo (src/lib/permisos). Sin definir: cualquiera con sesión. */
  permiso?: [Accion, Sujeto];
  /** Título distinto según el rol (ej. "Mis turnos" para el paciente). Es texto, no permiso. */
  titleByRole?: Partial<Record<Role, string>>;
};

/** Item del aside: un link directo o un grupo desplegable con subitems. */
export type NavItem =
  | (NavLink & { icon: LucideIcon; items?: never })
  | {
      title: string;
      icon: LucideIcon;
      items: NavLink[];
      permiso?: never;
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

/**
 * Cada item pide un permiso; quién lo tiene se define una sola vez en
 * src/lib/permisos. En resumen:
 * - Superadmin: la plataforma (centros, fee, licencias, URL). Nada de un centro por dentro.
 * - Secretaría: todo su centro, su apariencia, consultorios y profesionales. No saca turnos.
 * - Profesional: su agenda, sus turnos y sus pacientes. No da turnos.
 * - Paciente: sus turnos, sacar turno y la cartilla.
 */
export const navigation: NavSection[] = [
  {
    label: "Plataforma",
    items: [
      {
        title: "Inicio",
        href: "/dashboard",
        icon: LayoutGrid,
        permiso: ["read", "Plataforma"],
        description: "Los centros de Nodo Salud de un vistazo.",
      },
      {
        title: "Centros",
        href: "/dashboard/centros",
        icon: Building2,
        permiso: ["list", "Centro"],
        description: "Cuenta de cada centro: fee, licencias y estado.",
      },
      {
        title: "Alta de centro",
        href: "/dashboard/alta-centro",
        icon: CirclePlus,
        permiso: ["create", "Centro"],
        description: "Un centro nuevo, con su apariencia, listo en minutos.",
      },
      {
        title: "Portales y URL",
        href: "/dashboard/portales",
        icon: Globe,
        permiso: ["update", "Centro"],
        description: "La dirección pública de cada centro y si está publicada.",
      },
    ],
  },
  {
    label: "Operación",
    items: [
      {
        title: "Inicio",
        href: "/dashboard",
        icon: LayoutGrid,
        permiso: ["read", "MiCentro"],
        description: "Cómo viene el centro hoy y en los últimos 30 días.",
      },
      {
        title: "Agenda",
        href: "/dashboard/agenda",
        icon: CalendarDays,
        permiso: ["read", "Agenda"],
        titleByRole: { professional: "Mi agenda" },
        description: "Todos los profesionales en una sola agenda, en tiempo real.",
      },
      {
        title: "Turnos",
        href: "/dashboard/turnos",
        icon: ListChecks,
        permiso: ["list", "Appointment"],
        titleByRole: { professional: "Mis turnos", patient: "Mis turnos" },
        description: "Buscá, confirmá, recibí y reprogramá turnos.",
      },
      {
        title: "Sacar turno",
        href: "/dashboard/nuevo-turno",
        icon: CalendarPlus,
        permiso: ["create", "Appointment"],
        description: "Elegí profesional, día y horario. Te confirmamos por WhatsApp.",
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
            permiso: ["list", "Professional"],
            titleByRole: { patient: "Cartilla" },
            description: "Horarios, coberturas y reglas de atención de cada profesional.",
          },
          {
            title: "Especialidades",
            href: "/dashboard/especialidades",
            icon: HeartPulse,
            permiso: ["list", "Specialty"],
            description: "Las especialidades del centro y quién atiende cada una.",
          },
          {
            title: "Pacientes",
            href: "/dashboard/pacientes",
            icon: Users,
            permiso: ["list", "Patient"],
            titleByRole: { professional: "Mis pacientes" },
            description: "Fichas, historial de turnos y datos de contacto.",
          },
          {
            title: "Obras sociales",
            href: "/dashboard/obras-sociales",
            icon: ShieldCheck,
            permiso: ["list", "Insurance"],
            description: "Coberturas aceptadas, unificadas y sin duplicados.",
          },
        ],
      },
      {
        title: "Consultorios",
        href: "/dashboard/consultorios",
        icon: DoorOpen,
        permiso: ["list", "Consultorio"],
        description: "Los consultorios del centro y quién atiende en cada uno.",
      },
      {
        title: "Apariencia",
        href: "/dashboard/apariencia",
        icon: Palette,
        permiso: ["update", "Apariencia"],
        description: "Logo, colores y favicon del centro: así lo ven tu equipo y tus pacientes.",
      },
      {
        title: "Módulos opcionales",
        href: "/dashboard/modulos",
        icon: Blocks,
        permiso: ["list", "Modulo"],
        description: "Lo que se puede sumar al centro cuando haga falta.",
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
];

const puede = (ability: AppAbility, link: Pick<NavLink, "permiso">) => !link.permiso || ability.can(...link.permiso);
const titulo = (role: Role) => (link: NavLink): NavLink => ({ ...link, title: link.titleByRole?.[role] ?? link.title });

/** Menú del avatar: lo que permite la sesión, con los títulos de su rol. */
export function userNavigationFor(ability: AppAbility, role: Role): NavLink[] {
  return userNavigation.filter((link) => puede(ability, link)).map(titulo(role));
}

/** La navegación de la sesión: solo lo que sus permisos dejan ver, con los títulos de su rol. */
export function navigationFor(ability: AppAbility, role: Role): NavSection[] {
  const relabel = titulo(role);
  return navigation
    .map((section) => ({
      ...section,
      items: section.items.flatMap((item): NavItem[] => {
        if (item.items) {
          const children = item.items.filter((child) => puede(ability, child)).map(relabel);
          if (children.length === 0) return [];
          // Un grupo con un solo item se muestra como link directo.
          if (children.length === 1) return [{ ...children[0], icon: children[0].icon ?? item.icon } as NavItem];
          return [{ ...item, items: children }];
        }
        return puede(ability, item) ? [relabel(item) as NavItem] : [];
      }),
    }))
    .filter((section) => section.items.length > 0);
}
