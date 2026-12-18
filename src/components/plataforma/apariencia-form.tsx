"use client";

import { LoaderCircle, RotateCcw, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api/browser";
import type { Apariencia, CentroPropio } from "@/lib/api/types";
import { primaryProblem } from "@/lib/color";
import { toast } from "@/lib/toast";
import { AparienciaEditor } from "./apariencia-editor";

/** Apariencia del centro, editada por su secretaría. Al guardar, todo el panel cambia de marca. */
export function AparienciaForm({ centro }: { centro: CentroPropio }) {
  const router = useRouter();
  const [saved, setSaved] = useState(centro.apariencia);
  const [value, setValue] = useState<Apariencia>(centro.apariencia);
  const [busy, setBusy] = useState<"guardar" | "restablecer" | null>(null);
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);
  const invalid = Boolean(value.color && primaryProblem(value.color));

  async function guardar(restablecer = false) {
    setBusy(restablecer ? "restablecer" : "guardar");
    try {
      const body: Apariencia & { restablecer?: boolean } = restablecer
        ? { restablecer: true }
        : { ...value, logo: value.logo ?? "", isotipo: value.isotipo ?? "", favicon: value.favicon ?? "" };
      const actualizado = await api.centro.updateApariencia(body);
      setSaved(actualizado.apariencia);
      setValue(actualizado.apariencia);
      toast.success(restablecer ? "Volviste a la marca de Nodo Salud" : "Apariencia guardada", {
        description: restablecer ? undefined : "El panel, el ingreso y la pestaña ya usan tu marca.",
        action: restablecer
          ? { label: "Deshacer", onClick: () => void api.centro.updateApariencia(saved).then((item) => { setSaved(item.apariencia); setValue(item.apariencia); router.refresh(); }) }
          : undefined,
      });
      router.refresh();
    } catch (error) {
      toast.error("No se pudo guardar", { description: error instanceof Error ? error.message : undefined });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <AparienciaEditor nombre={centro.nombre} value={value} onChange={setValue} />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button type="button" variant="ghost" disabled={busy !== null} onClick={() => void guardar(true)}>
          {busy === "restablecer" ? <LoaderCircle aria-hidden className="animate-spin" /> : <RotateCcw aria-hidden />}
          Volver a la marca de Nodo Salud
        </Button>
        <div className="flex items-center gap-2">
          {dirty && (
            <Button type="button" variant="outline" disabled={busy !== null} onClick={() => setValue(saved)}>
              Descartar cambios
            </Button>
          )}
          <Button type="button" disabled={!dirty || invalid || busy !== null} onClick={() => void guardar()}>
            {busy === "guardar" ? <LoaderCircle aria-hidden className="animate-spin" /> : <Save aria-hidden />}
            Guardar apariencia
          </Button>
        </div>
      </div>
    </Card>
  );
}
