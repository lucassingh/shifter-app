"use client";

import { CalendarDays, CalendarPlus, House, Image as ImageIcon, ImageUp, Stethoscope, Trash2, Users } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { FieldHint, Select } from "@/components/ui/field";
import { Input, Label } from "@/components/ui/input";
import type { Apariencia } from "@/lib/api/types";
import { brandStyle, initialsOf, NODO_SALUD } from "@/lib/brand";
import { contrast, isHex, MIN_CONTRAST, primaryProblem } from "@/lib/color";
import { esTipografia, TIPOGRAFIAS } from "@/lib/tipografias";
import { cn } from "@/lib/utils";

/**
 * Editor de la apariencia de un centro (marca blanca) con vista previa en
 * vivo: color, logo, isotipo y favicon. Lo que no se carga queda con la marca
 * de Nodo Salud. Controlado: el que lo usa guarda.
 */

/** Tamaño máximo del archivo: el data URL resultante entra en los 400 KB que acepta la API. */
const MAX_FILE = 290 * 1024;
const TYPES = ["image/svg+xml", "image/png", "image/webp"];

/** Al cambiar el color se descartan sus derivados: la API los recalcula. */
const DERIVADOS = { colorOscuro: "", ink: "", accent: "", tint: "" } as const;

export function AparienciaEditor({
  nombre,
  value,
  onChange,
}: {
  nombre: string;
  value: Apariencia;
  onChange: (next: Apariencia) => void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      <div className="space-y-6">
        <ColorField value={value.color ?? ""} onChange={(color) => onChange({ ...value, ...DERIVADOS, color })} />
        <TipografiaField
          value={value.tipografia ?? "nodo"}
          onChange={(tipografia) => onChange({ ...value, tipografia: tipografia === "nodo" ? undefined : tipografia })}
        />
        <ImageField
          label="Logo"
          hint="Horizontal, para el ingreso y el portal. SVG o PNG con fondo transparente."
          shape="wide"
          value={value.logo}
          onChange={(logo) => onChange({ ...value, logo })}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <ImageField
            label="Isotipo"
            hint="Cuadrado: el ícono del menú del panel."
            shape="square"
            value={value.isotipo}
            onChange={(isotipo) => onChange({ ...value, isotipo })}
          />
          <ImageField
            label="Favicon"
            hint="El ícono de la pestaña. Sin favicon se usa el de Nodo Salud."
            shape="square"
            value={value.favicon}
            onChange={(favicon) => onChange({ ...value, favicon })}
          />
        </div>
      </div>
      <AparienciaPreview nombre={nombre} apariencia={value} />
    </div>
  );
}

/* ----------------------------------------------------------- Tipografía */

function TipografiaField({ value, onChange }: { value: string; onChange: (id: keyof typeof TIPOGRAFIAS) => void }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Tipografía</Label>
      <div className="max-w-sm">
        <Select
          id={id}
          value={value}
          aria-describedby={`${id}-hint`}
          onChange={(event) => {
            if (esTipografia(event.target.value)) onChange(event.target.value);
          }}
        >
          {Object.entries(TIPOGRAFIAS).map(([key, item]) => (
            <option key={key} value={key}>
              {item.label}
            </option>
          ))}
        </Select>
      </div>
      <FieldHint id={`${id}-hint`}>Títulos y textos del portal, el ingreso y el panel del centro.</FieldHint>
    </div>
  );
}

/* ---------------------------------------------------------------- Color */

function ColorField({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const id = useId();
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);
  // Si el valor cambia desde afuera (restablecer), el texto lo sigue.
  if (value !== synced) {
    setSynced(value);
    setText(value);
  }
  const problem = value ? primaryProblem(value) : null;
  const ratio = isHex(value) ? contrast(value, "#ffffff") : null;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Color principal</Label>
      <div className="flex items-center gap-2">
        <label className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border-strong shadow-card">
          <span className="sr-only">Elegir el color</span>
          <span aria-hidden className="absolute inset-0 bg-primary" style={isHex(value) ? { backgroundColor: value } : undefined} />
          <input
            type="color"
            value={isHex(value) ? value : "#1f4fd6"}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        <Input
          id={id}
          value={text}
          placeholder="#1f4fd6 (Nodo Salud)"
          spellCheck={false}
          className="max-w-40 font-mono uppercase placeholder:normal-case"
          aria-invalid={problem ? true : undefined}
          aria-describedby={`${id}-hint`}
          onChange={(event) => {
            const next = event.target.value.trim();
            setText(next);
            if (next === "" || isHex(next)) onChange(next.toLowerCase());
          }}
        />
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            Usar el de Nodo Salud
          </Button>
        )}
      </div>
      <FieldHint id={`${id}-hint`} error={Boolean(problem)}>
        {problem ??
          (ratio
            ? `Contraste con texto blanco: ${ratio.toFixed(1)}:1 (mínimo ${MIN_CONTRAST}:1). Botones, links y el menú activo.`
            : "Botones, links y el menú activo. Tiene que dar 4.5:1 con texto blanco.")}
      </FieldHint>
    </div>
  );
}

/* --------------------------------------------------------------- Imagen */

function ImageField({
  label,
  hint,
  shape,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  shape: "wide" | "square";
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function read(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("Tiene que ser SVG, PNG o WebP.");
    if (file.size > MAX_FILE) return setError("Pesa más de 290 KB. Probá con un SVG o un PNG más chico.");
    const reader = new FileReader();
    reader.onload = () => {
      setError(null);
      onChange(String(reader.result));
    };
    reader.onerror = () => setError("No pudimos leer el archivo.");
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className="text-[13px] font-medium">{label}</p>
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "grid shrink-0 place-items-center overflow-hidden rounded-lg border border-dashed border-border-strong bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-size-[12px_12px]",
            shape === "wide" ? "h-14 w-40" : "size-14",
          )}
        >
          {value ? (
            // Vista previa del archivo elegido (data URL): no pasa por next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={`${label} actual`} className="max-h-full max-w-full object-contain p-1.5" />
          ) : (
            <>
              <ImageIcon aria-hidden className="size-5 text-muted-foreground/70" />
              <span className="sr-only">Sin {label.toLowerCase()}</span>
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            type="file"
            accept={TYPES.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              read(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button type="button" variant="outline" size="sm" aria-describedby={`${id}-label ${id}-hint`} onClick={() => input.current?.click()}>
            <ImageUp aria-hidden />
            {value ? "Cambiar" : "Subir"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" aria-label={`Quitar ${label.toLowerCase()}`} onClick={() => onChange("")}>
              <Trash2 aria-hidden />
              Quitar
            </Button>
          )}
        </div>
      </div>
      <FieldHint id={`${id}-hint`} error={Boolean(error)}>{error ?? hint}</FieldHint>
    </div>
  );
}

/* ---------------------------------------------------------- Vista previa */

export function AparienciaPreview({ nombre, apariencia }: { nombre: string; apariencia: Apariencia }) {
  const propia = Boolean(isHex(apariencia.color) || apariencia.isotipo || apariencia.logo);
  const marca = propia ? nombre || "Tu centro" : NODO_SALUD.name;
  const isotipo = propia ? (apariencia.isotipo ?? null) : NODO_SALUD.isotipo;
  const favicon = (propia && apariencia.favicon) || NODO_SALUD.favicon;
  const nav = [
    { icon: House, label: "Inicio", active: true },
    { icon: CalendarDays, label: "Agenda" },
    { icon: Stethoscope, label: "Profesionales" },
    { icon: Users, label: "Pacientes" },
  ];

  return (
    <figure className="space-y-2 lg:sticky lg:top-6 lg:self-start">
      <figcaption className="text-[13px] font-medium">Vista previa</figcaption>
      <div
        data-theme="light"
        style={brandStyle(apariencia)}
        aria-hidden
        className="overflow-hidden rounded-xl border border-border bg-canvas font-sans text-foreground shadow-card"
      >
        {/* Pestaña del navegador */}
        <div className="flex items-end gap-2 border-b border-border bg-muted px-3 pt-2">
          <div className="flex max-w-[14rem] items-center gap-2 rounded-t-lg border border-b-0 border-border bg-surface px-3 py-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={favicon} alt="" className="size-3.5 object-contain" />
            <span className="truncate text-[11px]">Inicio · {marca}</span>
          </div>
        </div>

        <div className="grid grid-cols-[8.5rem_1fr]">
          <div className="space-y-3 border-r border-border bg-surface p-3">
            <div className="flex items-center gap-2">
              <Logo isotipo={isotipo} initials={initialsOf(marca)} className="size-6 rounded-md text-[9px]" />
              <span className="truncate text-[11px] font-semibold">{marca}</span>
            </div>
            <ul className="space-y-0.5">
              {nav.map(({ icon: Icon, label, active }) => (
                <li
                  key={label}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px]",
                    active ? "bg-primary/10 font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icon className={cn("size-3", active && "text-primary")} />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[9px] uppercase tracking-[0.08em] text-muted-foreground">Hoy</p>
                <p className="text-[13px] font-semibold tracking-tight">Buen día, equipo</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-medium text-primary-foreground">
                <CalendarPlus className="size-3" />
                Nuevo turno
              </span>
            </div>
            <div className="rounded-lg border border-border bg-surface p-2.5">
              <p className="text-[9px] text-muted-foreground">Turnos por día</p>
              <div className="mt-2 flex h-14 items-end gap-1">
                {[48, 62, 40, 75, 58, 82, 66, 90, 54, 70].map((height, index) => (
                  <span key={index} className="flex flex-1 flex-col justify-end gap-px" style={{ height: `${height}%` }}>
                    <span className="block flex-[3] rounded-t-[2px] bg-primary" />
                    <span className="block flex-[2] bg-secondary" />
                    <span className="block flex-1 bg-accent" />
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-1.5">
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-medium">Confirmado</span>
              <span className="rounded-full border border-border px-2 py-0.5 text-[9px] text-primary underline">Ver agenda</span>
            </div>
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {propia ? "Así lo ven su secretaría, sus profesionales y sus pacientes." : "Sin apariencia propia, el panel se ve con la marca de Nodo Salud."}
      </p>
    </figure>
  );
}
