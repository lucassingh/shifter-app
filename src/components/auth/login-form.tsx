"use client";

import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  Stethoscope,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { Role } from "@/lib/api/types";
import type { Acceso } from "@/lib/session/accesos";
import {
  patientSignInAction,
  requestCodeAction,
  signInAction,
  type CodeState,
  type SignInState,
} from "@/lib/session/actions";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

/**
 * La contraseña de demo va fija a propósito (es una maqueta): el servidor la
 * valida contra su hash, nunca contra el texto.
 */
const DEMO_PASSWORD = "Admin123456!";

const ICON: Record<Role, LucideIcon> = {
  superadmin: ShieldCheck,
  admin: Building2,
  professional: Stethoscope,
  patient: UserRound,
};

type Personal = Extract<Acceso, { tipo: "personal" }>;
type Paciente = Extract<Acceso, { tipo: "paciente" }>;
const isPersonal = (item: Acceso): item is Personal => item.tipo === "personal";
const isPaciente = (item: Acceso): item is Paciente => item.tipo === "paciente";

type Props = {
  /** Accesos rápidos de la demo (pills). Con uno solo no hay pills: se precarga. */
  accesos: Acceso[];
  /** Slug del centro de esta pantalla; vacío en /login (Nodo Salud, sin pacientes). */
  centro?: string;
  /** Nombre que firma el mensaje de WhatsApp del código. */
  remitente: string;
};

export function LoginForm({ accesos, centro = "", remitente }: Props) {
  const router = useRouter();
  const go = useCallback((to: string) => router.push(to), [router]);
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const cerrada = params.get("sesion") === "cerrada";

  // Viene de "Cerrar sesión": se avisa una vez y se limpia la URL.
  useEffect(() => {
    if (!cerrada) return;
    toast.success("Cerraste sesión", { id: "sesion-cerrada", description: "Te esperamos de vuelta." });
    window.history.replaceState(null, "", window.location.pathname);
  }, [cerrada]);
  const first = accesos.find((item) => item.tipo === "personal") ?? accesos[0];
  const [selected, setSelected] = useState(first?.id ?? "");
  const [mode, setMode] = useState<"personal" | "paciente">(first?.tipo ?? "personal");

  function pick(acceso: Acceso) {
    setSelected(acceso.id);
    setMode(acceso.tipo);
  }

  return (
    <div className="space-y-6">
      {accesos.length > 1 && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-[13px] font-medium">Entrar como</legend>
          <div className={cn("grid gap-2", accesos.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
            {accesos.map((acceso) => {
              const Icon = ICON[acceso.rol];
              const active = selected === acceso.id;
              return (
                <button
                  key={acceso.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => pick(acceso)}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-1 rounded-xl border px-2 py-3 text-center transition-[background-color,border-color,scale] duration-150 ease-snappy active:scale-[0.97]",
                    active
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border-strong bg-surface text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden className={cn("size-4", active && "text-primary")} />
                  <span className="text-[13px] font-medium text-foreground">{acceso.titulo}</span>
                  <span className="w-full truncate text-[11px] leading-tight">{acceso.detalle}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {mode === "personal" ? (
        <StaffForm
          key={selected}
          email={accesos.filter(isPersonal).find((item) => item.id === selected)?.email ?? ""}
          centro={centro}
          next={next}
          onDone={go}
        />
      ) : (
        <PatientForm
          key={selected}
          acceso={accesos.filter(isPaciente).find((item) => item.id === selected)}
          centro={centro}
          next={next}
          remitente={remitente}
          onDone={go}
        />
      )}

      {/* Los pacientes entran solo por el ingreso de su centro. */}
      {centro && (
      <p className="text-center text-[13px] text-muted-foreground">
        {mode === "personal" ? "¿Sos paciente? " : "¿Sos del equipo del centro? "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "personal" ? "paciente" : "personal");
            setSelected("");
          }}
          className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
        >
          {mode === "personal" ? "Entrá con tu DNI" : "Entrá con tu email"}
        </button>
      </p>
      )}
    </div>
  );
}

function useSuccess(state: SignInState, onDone: (to: string) => void) {
  useEffect(() => {
    if (state.status === "success") {
      toast.success("Sesión iniciada", { description: `Hola, ${state.name}.` });
      onDone(state.redirectTo);
    }
  }, [state, onDone]);
}

function ErrorText({ id, message }: { id: string; message: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-[13px] text-danger">
      {message}
    </p>
  );
}

/* ------------------------------------------------------------- Personal */

function StaffForm({ email: initial, centro, next, onDone }: { email: string; centro: string; next: string; onDone: (to: string) => void }) {
  const [email, setEmail] = useState(initial);
  const [password, setPassword] = useState(initial ? DEMO_PASSWORD : "");
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<SignInState, FormData>(signInAction, { status: "idle" });
  useSuccess(state, onDone);
  const error = state.status === "error" ? state.message : null;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="centro" value={centro} />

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
          Demo: los datos de acceso ya vienen completos.
        </p>
      </div>

      <ErrorText id="login-error" message={error} />

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <LockKeyhole aria-hidden />}
        {pending ? "Ingresando…" : "Ingresar al panel"}
      </Button>
    </form>
  );
}

/* ------------------------------------------------------------- Paciente */

function PatientForm({
  acceso,
  centro,
  next,
  remitente,
  onDone,
}: {
  acceso: Paciente | undefined;
  centro: string;
  next: string;
  remitente: string;
  onDone: (to: string) => void;
}) {
  const [codeState, requestCode, requesting] = useActionState<CodeState, FormData>(requestCodeAction, { status: "idle" });
  const [state, signIn, pending] = useActionState<SignInState, FormData>(patientSignInAction, { status: "idle" });
  // "Cambiar mis datos" descarta el código mostrado; un pedido nuevo trae otro estado y se vuelve a ver.
  const [dismissed, setDismissed] = useState<CodeState | null>(null);
  useSuccess(state, onDone);

  const sent = codeState.status === "sent" && codeState !== dismissed ? codeState : null;

  if (!sent) {
    const error = codeState.status === "error" ? codeState.message : null;
    return (
      <form action={requestCode} className="space-y-5" noValidate>
        <input type="hidden" name="centro" value={centro} />
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre y apellido</Label>
          <Input id="nombre" name="nombre" autoComplete="name" defaultValue={acceso?.nombre ?? ""} required aria-describedby={error ? "code-error" : undefined} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dni">DNI</Label>
          <Input id="dni" name="dni" inputMode="numeric" autoComplete="off" defaultValue={acceso?.dni ?? ""} placeholder="Sin puntos" required />
          <p className="text-xs text-muted-foreground">Te mandamos un código por WhatsApp al celular de tu ficha. Sin contraseñas.</p>
        </div>
        <ErrorText id="code-error" message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={requesting}>
          {requesting ? <LoaderCircle aria-hidden className="animate-spin" /> : <MessageCircle aria-hidden />}
          {requesting ? "Enviando…" : "Recibir código por WhatsApp"}
        </Button>
      </form>
    );
  }

  const error = state.status === "error" ? state.message : null;
  return (
    <form action={signIn} className="space-y-5" noValidate>
      <input type="hidden" name="centro" value={centro} />
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="dni" value={sent.dni} />

      <figure className="space-y-1.5" aria-label="Mensaje de WhatsApp simulado">
        <figcaption className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
          Así te llega por WhatsApp al {sent.phone} · demo
        </figcaption>
        <div className="rounded-2xl rounded-tl-sm bg-[#e7f8ee] px-4 py-3 text-[13px] text-[#0b3b24] shadow-card">
          <p className="font-semibold">{remitente}</p>
          <p className="mt-0.5">
            Tu código para ingresar es <strong className="tabular-nums tracking-wider">{sent.code.replace(/(\d{3})(\d{3})/, "$1 $2")}</strong>. Vence en 10 minutos. No lo compartas con nadie.
          </p>
        </div>
      </figure>

      <div className="space-y-2">
        <Label htmlFor="codigo">Código de 6 dígitos</Label>
        <Input
          id="codigo"
          name="codigo"
          inputMode="numeric"
          autoComplete="one-time-code"
          defaultValue={sent.code}
          maxLength={7}
          className="text-center text-lg tracking-[0.4em] tabular-nums"
          aria-describedby={error ? "patient-error" : "code-hint"}
          required
        />
        <p id="code-hint" className="text-xs text-muted-foreground">En la demo el código ya viene cargado.</p>
      </div>

      <ErrorText id="patient-error" message={error} />

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <LockKeyhole aria-hidden />}
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
      <Button type="button" variant="ghost" className="w-full" onClick={() => setDismissed(codeState)}>
        <ArrowLeft aria-hidden />
        Cambiar mis datos
      </Button>
    </form>
  );
}
