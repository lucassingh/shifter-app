"use client";

import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";

/** Simula una operación asíncrona para la demo de toast.promise. */
const fakeRequest = () => new Promise((resolve) => setTimeout(resolve, 1500));

const examples = [
  {
    label: "Éxito",
    icon: CircleCheck,
    run: () =>
      toast.success("Cambios guardados", { description: "Tus preferencias se actualizaron." }),
  },
  {
    label: "Error con reintento",
    icon: CircleAlert,
    run: () =>
      toast.error("No se pudo guardar", {
        description: "Revisá la conexión e intentá de nuevo.",
        action: { label: "Reintentar", onClick: () => toast.success("Cambios guardados") },
      }),
  },
  {
    label: "Advertencia",
    icon: TriangleAlert,
    run: () => toast.warning("Tu plan vence en 3 días", { description: "Renovalo para no perder acceso." }),
  },
  {
    label: "Información",
    icon: Info,
    run: () => toast.info("Hay una versión nueva disponible"),
  },
  {
    label: "Con carga",
    icon: LoaderCircle,
    run: () =>
      toast.promise(fakeRequest(), {
        loading: "Exportando reporte…",
        success: "Reporte exportado",
        error: "No se pudo exportar el reporte",
      }),
  },
  {
    label: "Con deshacer",
    icon: Undo2,
    run: () =>
      toast("Registro archivado", {
        description: "Proyecto Atlas se movió al archivo.",
        action: { label: "Deshacer", onClick: () => toast.success("Registro restaurado") },
      }),
  },
];

export function ToastShowcase() {
  return (
    <div className="flex flex-wrap gap-2">
      {examples.map(({ label, icon: Icon, run }) => (
        <Button key={label} variant="outline" onClick={run}>
          <Icon aria-hidden />
          {label}
        </Button>
      ))}
    </div>
  );
}
