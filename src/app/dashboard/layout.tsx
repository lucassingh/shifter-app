import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { AppSidebar } from "@/components/layout/sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-provider";
import { Topbar } from "@/components/layout/topbar";
import { UserProvider } from "@/components/layout/user-provider";
import { PageSkeleton } from "@/components/views/skeletons";
import { brandCss, brandFor, brandMetadata } from "@/lib/brand";
import { accesosDe } from "@/lib/session/accesos";
import { getSession, type SessionCentro } from "@/lib/session/current";
import { centroDeSesion } from "@/lib/session/resolve";
import { SESSION_COOKIE } from "@/lib/session/token";

/**
 * Título y favicon de la pestaña según el centro de la sesión: el panel de la
 * Recta se llama "… · Consultorios de la Recta" y lleva su favicon; el de un
 * centro sin apariencia propia, y el del superadmin, los de Nodo Salud.
 */
export async function generateMetadata(): Promise<Metadata> {
  const registro = centroDeSesion((await cookies()).get(SESSION_COOKIE)?.value);
  const centro: SessionCentro | null = registro
    ? { id: registro.id, slug: registro.slug, nombre: registro.nombre, apariencia: registro.apariencia }
    : null;
  return brandMetadata(centro);
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-surface px-4 py-2 text-sm font-medium shadow-popover focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100]"
      >
        Saltar al contenido
      </a>
      {/* La sesión vive en una cookie: el panel se arma por request, según el centro y el rol. */}
      <Suspense fallback={<PageSkeleton />}>
        <SessionShell>{children}</SessionShell>
      </Suspense>
    </SidebarProvider>
  );
}

async function SessionShell({ children }: { children: React.ReactNode }) {
  const { user, centro, via } = await getSession();
  const css = brandCss(centro?.apariencia);
  const accesos = accesosDe(via === "nodo" ? null : (centro?.id ?? null));

  return (
    <UserProvider value={{ user, brand: brandFor(centro), accesos }}>
      {/* Marca blanca: los colores del centro pisan el bloque MARCA de theme.css. */}
      {css && <style>{css}</style>}
      <div className="flex min-h-dvh" data-centro={centro?.id}>
        <AppSidebar />
        <MobileSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
        </div>
      </div>
    </UserProvider>
  );
}
