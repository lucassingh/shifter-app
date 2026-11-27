"use client";

import { Building2, Eye, EyeOff, LoaderCircle, LockKeyhole, Stethoscope, UserRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { signInAction, type SignInState } from "@/lib/session/actions";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

/**
 * Cuentas de la demo. La contraseña va fija a propósito (es una maqueta):
 * el servidor la valida contra su hash, nunca contra el texto.
 */
const DEMO_PASSWORD = "Admin123456!";
const DEMO_ACCOUNTS = [
  { email: "direccion@bilbaobourdichon.test", label: "Dirección", hint: "Todo el centro", icon: Building2 },
  { email: "profesional@bilbaobourdichon.test", label: "Profesional", hint: "Dr. Bilbao", icon: Stethoscope },
  { email: "cliente@bilbaobourdichon.test", label: "Paciente", hint: "Francisco", icon: UserRound },
] as const;

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "";
  const [email, setEmail] = useState<string>(DEMO_ACCOUNTS[0].email);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<SignInState, FormData>(signInAction, {
    status: "idle",
  });

  useEffect(() => {
    if (state.status === "success") {
      toast.success("Sesión iniciada", { description: `Hola, ${state.name}.` });
      router.push(state.redirectTo);
    }
  }, [state, router]);

  const error = state.status === "error" ? state.message : null;

  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-[13px] font-medium">Entrar como</legend>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon;
            const active = email === account.email;
            return (
              <button
                key={account.email}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setEmail(account.email);
                  setPassword(DEMO_PASSWORD);
                }}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-center transition-[background-color,border-color,scale] duration-150 ease-snappy active:scale-[0.97]",
                  active
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border-strong bg-surface text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon aria-hidden className={cn("size-4", active && "text-primary")} />
                <span className="text-[13px] font-medium text-foreground">{account.label}</span>
                <span className="text-[11px] leading-tight">{account.hint}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="next" value={next} />

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : "password-hint"}
              required
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:-outline-offset-2"
            >
              {showPassword ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
            </button>
          </div>
          <p id="password-hint" className="text-xs text-muted-foreground">
            Demo: elegí un perfil arriba y se completa solo.
          </p>
        </div>

        {error && (
          <p
            id="login-error"
            role="alert"
            className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-[13px] text-danger"
          >
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <LockKeyhole aria-hidden />}
          {pending ? "Ingresando…" : "Ingresar al panel"}
        </Button>
      </form>
    </div>
  );
}
