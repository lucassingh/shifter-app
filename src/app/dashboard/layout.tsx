import { Suspense } from "react";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { AppSidebar } from "@/components/layout/sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-provider";
import { Topbar } from "@/components/layout/topbar";
import { UserProvider } from "@/components/layout/user-provider";
import { PageSkeleton } from "@/components/views/skeletons";
import { getCurrentUser } from "@/lib/session/current";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-surface px-4 py-2 text-sm font-medium shadow-popover focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100]"
      >
        Saltar al contenido
      </a>
      {/* La sesión vive en una cookie: el panel se arma por request, según el rol. */}
      <Suspense fallback={<PageSkeleton />}>
        <SessionShell>{children}</SessionShell>
      </Suspense>
    </SidebarProvider>
  );
}

async function SessionShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <UserProvider user={user}>
      <div className="flex min-h-dvh">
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
