"use client";

import { Building2, CircleCheck, ExternalLink, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldHint } from "@/components/ui/field";
import { Input, Label } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/copy-button";
import { api } from "@/lib/api/browser";
import type { Apariencia, CentroPlataforma } from "@/lib/api/types";
import { primaryProblem } from "@/lib/color";
import { toast } from "@/lib/toast";
import { AparienciaEditor } from "./apariencia-editor";

const slugDe = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

type Creado = CentroPlataforma & { accesoSecretaria: string };

/**
 * Alta de un centro (superadmin): sus datos, su URL y su apariencia. El
 * centro nace activo, sin publicar y con la cuenta de su secretaría general.
 */
export function AltaCentroForm() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTocado, setSlugTocado] = useState(false);
  const [ciudad, setCiudad] = useState("");
  const [direccion, setDireccion] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [apariencia, setApariencia] = useState<Apariencia>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [creado, setCreado] = useState<Creado | null>(null);

  const url = slugTocado ? slug : slugDe(nombre);

  async function crear(event: React.FormEvent) {
    event.preventDefault();
    if (apariencia.color && primaryProblem(apariencia.color)) return setError("Revisá el color principal.");
    setBusy(true);
    setError(null);
    try {
      const limpio = Object.fromEntries(Object.entries(apariencia).filter(([, item]) => item)) as Apariencia;
      const centro = await api.plataforma.crear({ nombre, slug: url, ciudad, direccion, whatsapp, apariencia: limpio });
      setCreado(centro);
      toast.success("Centro dado de alta", { description: centro.nombre });
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "No se pudo dar de alta el centro.");
    } finally {
      setBusy(false);
    }
  }

  if (creado) {
    const ingreso = `/${creado.slug}/ingresar`;
    return (
      <Card className="mx-auto max-w-xl p-6 sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-success/10 text-success">
            <CircleCheck aria-hidden className="size-6" />
          </span>
          <h2 className="text-lg font-semibold tracking-tight">{creado.nombre} ya está en Nodo Salud</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Su secretaría ya puede entrar a cargar profesionales y horarios. El portal queda sin publicar hasta que lo actives en Portales y URL.
          </p>
        </div>
        <dl className="mt-6 divide-y divide-border rounded-xl border border-border text-sm">
          {[
            { label: "Ingreso del centro", value: ingreso },
            { label: "Secretaría general", value: creado.accesoSecretaria },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="flex min-w-0 items-center gap-1 font-mono text-[13px]">
                <span className="truncate">{row.value}</span>
                <CopyButton value={row.value} label={`Copiar ${row.label.toLowerCase()}`} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted-foreground">Demo: la contraseña es la misma de todos los perfiles de prueba.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href={ingreso} target="_blank">
              <ExternalLink aria-hidden />
              Abrir su ingreso
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/centros">Ver centros</Link>
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setCreado(null);
              setNombre("");
              setSlug("");
              setSlugTocado(false);
              setCiudad("");
              setDireccion("");
              setWhatsapp("");
              setApariencia({});
            }}
          >
            Dar de alta otro
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={crear} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Datos del centro</CardTitle>
            <CardDescription>Cómo se llama, dónde está y en qué dirección va a estar su portal.</CardDescription>
          </div>
        </CardHeader>
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" value={nombre} onChange={(event) => setNombre(event.target.value)} placeholder="Consultorios del Parque" required />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="slug">Dirección del portal</Label>
            <div className="flex items-center rounded-lg border border-border-strong bg-muted shadow-card focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20">
              <span className="pl-3 pr-1 font-mono text-sm text-muted-foreground">/</span>
              <Input
                id="slug"
                value={url}
                onChange={(event) => {
                  setSlugTocado(true);
                  setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                }}
                placeholder="consultorios-del-parque"
                spellCheck={false}
                aria-describedby="slug-hint"
                className="rounded-l-none border-0 font-mono shadow-none focus-visible:ring-0"
              />
            </div>
            <FieldHint id="slug-hint">Minúsculas, números y guiones. Se puede cambiar después en Portales y URL.</FieldHint>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ciudad">Ciudad</Label>
            <Input id="ciudad" value={ciudad} onChange={(event) => setCiudad(event.target.value)} placeholder="Córdoba" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp del centro <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <Input id="whatsapp" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} inputMode="tel" placeholder="+54 351 …" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="direccion">Dirección <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <Input id="direccion" value={direccion} onChange={(event) => setDireccion(event.target.value)} placeholder="Calle y número" />
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Apariencia</CardTitle>
            <CardDescription>
              Opcional: el centro la puede cargar después. Lo que quede vacío se ve con la marca de Nodo Salud.
            </CardDescription>
          </div>
        </CardHeader>
        <div className="p-5">
          <AparienciaEditor nombre={nombre} value={apariencia} onChange={setApariencia} />
        </div>
      </Card>

      {error && (
        <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-[13px] text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <Building2 aria-hidden />}
          {busy ? "Dando de alta…" : "Dar de alta el centro"}
        </Button>
      </div>
    </form>
  );
}
