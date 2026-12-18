"use client";

import { ExternalLink, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CentroMark } from "@/components/plataforma/centro-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/browser";
import type { CambiosCentro, CentroPlataforma } from "@/lib/api/types";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function PortalesAdmin({ centros: initial }: { centros: CentroPlataforma[] }) {
  const [centros, setCentros] = useState(initial);
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {centros.map((centro) => (
        <PortalCard
          key={centro.id}
          centro={centro}
          onSaved={(actualizado) => setCentros((list) => list.map((item) => (item.id === actualizado.id ? actualizado : item)))}
        />
      ))}
    </div>
  );
}

function PortalCard({ centro, onSaved }: { centro: CentroPlataforma; onSaved: (centro: CentroPlataforma) => void }) {
  const router = useRouter();
  const [slug, setSlug] = useState(centro.slug);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"slug" | "publicado" | null>(null);
  const id = `slug-${centro.id}`;

  async function guardar(cambios: CambiosCentro, que: "slug" | "publicado", mensaje: string) {
    setBusy(que);
    setError(null);
    try {
      const actualizado = await api.plataforma.actualizar(centro.id, cambios);
      onSaved(actualizado);
      setSlug(actualizado.slug);
      toast.success(mensaje, { description: `/${actualizado.slug}` });
      router.refresh();
    } catch (problem) {
      const message = problem instanceof Error ? problem.message : "No se pudo guardar.";
      if (que === "slug") setError(message);
      else toast.error("No se pudo guardar", { description: message });
    } finally {
      setBusy(null);
    }
  }

  const publicable = centro.portal;
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <CentroMark nombre={centro.nombre} apariencia={centro.apariencia} />
          <div className="min-w-0">
            <p className="truncate font-medium">{centro.nombre}</p>
            <p className="truncate text-xs text-muted-foreground">
              {centro.ciudad}
              {centro.estado === "suspendido" && " · suspendido"}
            </p>
          </div>
        </div>
        <label className={cn("flex shrink-0 items-center gap-2 text-[13px]", !publicable && "opacity-60")}>
          <span>{centro.publicado ? "Publicado" : "Sin publicar"}</span>
          <button
            type="button"
            role="switch"
            aria-checked={centro.publicado}
            aria-label={`Portal de ${centro.nombre} publicado`}
            disabled={!publicable || busy !== null}
            onClick={() =>
              void guardar({ publicado: !centro.publicado }, "publicado", centro.publicado ? "Portal despublicado" : "Portal publicado")
            }
            className={cn(
              "relative h-5 w-9 rounded-full border transition-colors duration-150 ease-snappy disabled:cursor-not-allowed",
              centro.publicado ? "border-primary bg-primary" : "border-border-strong bg-muted",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-surface shadow-card transition-[left] duration-150 ease-snappy",
                centro.publicado ? "left-[1.125rem]" : "left-0.5",
              )}
            />
          </button>
        </label>
      </div>

      <form
        className="mt-5 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (slug !== centro.slug) void guardar({ slug }, "slug", "Dirección actualizada");
        }}
      >
        <label htmlFor={id} className="text-[13px] font-medium">Dirección</label>
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-lg border border-border-strong bg-muted shadow-card focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20">
            <span className="pl-3 pr-1 font-mono text-sm text-muted-foreground">/</span>
            <Input
              id={id}
              value={slug}
              onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={`${id}-hint`}
              className="rounded-l-none border-0 font-mono shadow-none focus-visible:ring-0"
            />
          </div>
          <Button type="submit" variant="outline" disabled={slug === centro.slug || busy !== null}>
            {busy === "slug" && <LoaderCircle aria-hidden className="animate-spin" />}
            Guardar
          </Button>
        </div>
        <FieldHint id={`${id}-hint`} error={Boolean(error)}>
          {error ??
            (publicable
              ? "Si la cambiás, la dirección anterior deja de funcionar."
              : "Este centro todavía no cargó su sitio: por ahora solo usa la dirección para su ingreso.")}
        </FieldHint>
      </form>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
        {centro.publicado && publicable && (
          <Link href={`/${centro.slug}`} target="_blank" className="inline-flex items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            <ExternalLink aria-hidden className="size-3.5" />
            Portal
          </Link>
        )}
        <Link href={`/${centro.slug}/ingresar`} target="_blank" className="inline-flex items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          <ExternalLink aria-hidden className="size-3.5" />
          Ingreso al panel
        </Link>
      </div>
    </Card>
  );
}
