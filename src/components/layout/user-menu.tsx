"use client";

import { LogOut, Monitor, Moon, RotateCcw, Sun, SunMoon, UsersRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { userNavigationFor } from "@/config/navigation";
import { useSignOut } from "@/hooks/use-sign-out";
import { useTheme } from "@/hooks/use-theme";
import { useCurrentUser, useDemoAccess } from "@/components/layout/user-provider";
import type { ThemePreference } from "@/lib/preferences";
import { resetDemoAction, switchAccessAction } from "@/lib/session/actions";
import { toast } from "@/lib/toast";

const themeOptions = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Oscuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
] satisfies { value: ThemePreference; label: string; icon: typeof Sun }[];

export function UserMenu() {
  const { theme, setTheme } = useTheme();
  const { signOut } = useSignOut();
  const currentUser = useCurrentUser();
  const accesos = useDemoAccess();
  const router = useRouter();
  const [, startTransition] = useTransition();
  if (!currentUser) return null;

  /** Ayuda de la demo: cambia de rol sin volver a loguearse. */
  function switchTo(id: string, label: string) {
    startTransition(async () => {
      const result = await switchAccessAction(id);
      if (!result.ok) {
        toast.error("No pudimos cambiar de rol");
        return;
      }
      toast.success(`Ahora ves el panel como ${label}`);
      router.push("/dashboard");
      router.refresh();
    });
  }

  function resetDemo() {
    startTransition(async () => {
      await resetDemoAction();
      toast.success("Demo reiniciada", { description: "Todos los centros volvieron a sus datos iniciales." });
      router.refresh();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Menú de usuario de ${currentUser.name}`}
          className="rounded-full transition-[scale] duration-150 ease-snappy active:scale-95"
        >
          <Avatar name={currentUser.name} src={currentUser.avatarUrl} />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center gap-3 py-2 font-normal">
          <Avatar name={currentUser.name} src={currentUser.avatarUrl} className="size-9" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-foreground">
              {currentUser.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">{currentUser.email}</span>
            <span className="mt-1 truncate text-[11px] font-medium uppercase tracking-[0.08em] text-primary">
              {currentUser.roleLabel}
            </span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          {userNavigationFor(currentUser.role).map((link) => {
            const Icon = link.icon;
            return (
              <DropdownMenuItem key={link.href} asChild>
                <Link href={link.href}>
                  {Icon && <Icon aria-hidden />}
                  {link.title}
                </Link>
              </DropdownMenuItem>
            );
          })}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <SunMoon aria-hidden />
              Tema
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup
                value={theme}
                onValueChange={(value) => setTheme(value as ThemePreference)}
              >
                {themeOptions.map(({ value, label, icon: Icon }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    <Icon aria-hidden />
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Demo
        </DropdownMenuLabel>
        <DropdownMenuGroup>
          {accesos.length > 1 && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <UsersRound aria-hidden />
                Ver como…
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-56">
                <DropdownMenuRadioGroup
                  value={accesos.find((item) => item.rol === currentUser.role)?.id}
                  onValueChange={(id) => {
                    const acceso = accesos.find((item) => item.id === id);
                    if (acceso) switchTo(acceso.id, acceso.titulo.toLowerCase());
                  }}
                >
                  {accesos.map((acceso) => (
                    <DropdownMenuRadioItem key={acceso.id} value={acceso.id}>
                      <span className="flex min-w-0 flex-col">
                        <span>{acceso.titulo}</span>
                        <span className="truncate text-xs text-muted-foreground">{acceso.detalle}</span>
                      </span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          )}
          <DropdownMenuItem onSelect={resetDemo}>
            <RotateCcw aria-hidden />
            Reiniciar demo
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOut aria-hidden />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
