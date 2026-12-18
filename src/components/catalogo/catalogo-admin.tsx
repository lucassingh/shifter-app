"use client";

import { LoaderCircle, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FieldHint, Select } from "@/components/ui/field";
import { Input, Label } from "@/components/ui/input";
import { api } from "@/lib/api/browser";
import type { Insurance, InsuranceInput, Specialty, SpecialtyInput } from "@/lib/api/types";
import { toast } from "@/lib/toast";
import { INSURANCE_KIND, SPECIALTY_AREAS } from "@/lib/turnos/labels";

/**
 * Alta, edición y baja del catálogo del centro (especialidades y coberturas).
 * Se muestra solo a quien tiene el permiso; la API lo vuelve a chequear.
 */

const KINDS = (["prepaga", "obra-social", "mutual"] as const).map((id) => ({ id, label: INSURANCE_KIND[id] }));

type Tipo = "especialidad" | "cobertura";
type Registro = { tipo: "especialidad"; item: Specialty } | { tipo: "cobertura"; item: Insurance };

const TEXTOS: Record<Tipo, { nueva: string; editar: string; nombre: string; ejemplo: string; creada: string; guardada: string; borrada: string }> = {
  especialidad: {
    nueva: "Nueva especialidad",
    editar: "Editar especialidad",
    nombre: "Nombre de la especialidad",
    ejemplo: "Cardiología",
    creada: "Especialidad agregada",
    guardada: "Especialidad actualizada",
    borrada: "Especialidad eliminada",
  },
  cobertura: {
    nueva: "Nueva cobertura",
    editar: "Editar cobertura",
    nombre: "Nombre de la cobertura",
    ejemplo: "Sancor Salud",
    creada: "Cobertura agregada",
    guardada: "Cobertura actualizada",
    borrada: "Cobertura eliminada",
  },
};

/* ---------- Formulario (alta y edición) ------------------------------------ */

function FormularioDialog({
  tipo,
  item,
  open,
  onOpenChange,
}: {
  tipo: Tipo;
  item?: Specialty | Insurance;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const id = useId();
  const textos = TEXTOS[tipo];
  const [name, setName] = useState(item?.name ?? "");
  const [area, setArea] = useState<SpecialtyInput["area"] | "">(item && "area" in item ? item.area : "");
  const [kind, setKind] = useState<InsuranceInput["kind"] | "">(item && "kind" in item && item.kind !== "particular" ? item.kind : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const completo = name.trim().length >= 2 && (tipo === "especialidad" ? area !== "" : kind !== "");

  async function guardar(event: React.FormEvent) {
    event.preventDefault();
    if (!completo) return;
    setBusy(true);
    setError(null);
    try {
      if (tipo === "especialidad") {
        const input = { name: name.trim(), area: area as SpecialtyInput["area"] };
        if (item) await api.specialties.update(item.id, input);
        else await api.specialties.create(input);
      } else {
        const input = { name: name.trim(), kind: kind as InsuranceInput["kind"] };
        if (item) await api.insurances.update(item.id, input);
        else await api.insurances.create(input);
      }
      toast.success(item ? textos.guardada : textos.creada, { description: name.trim() });
      onOpenChange(false);
      if (!item) {
        setName("");
        setArea("");
        setKind("");
      }
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "No se pudo guardar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(value) => { onOpenChange(value); if (!value) setError(null); }}>
      <DialogContent>
        <form onSubmit={guardar} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>{item ? textos.editar : textos.nueva}</DialogTitle>
            <DialogDescription>
              {tipo === "especialidad"
                ? "Aparece en la cartilla y al dar de alta o editar un profesional."
                : "Aparece en la ficha de cada profesional y al sacar turno."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor={`${id}-nombre`}>{textos.nombre}</Label>
            <Input
              id={`${id}-nombre`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={textos.ejemplo}
              maxLength={60}
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
            />
          </div>
          {tipo === "especialidad" ? (
            <div className="space-y-2">
              <Label htmlFor={`${id}-area`}>Área</Label>
              <Select id={`${id}-area`} value={area} onChange={(event) => setArea(event.target.value as SpecialtyInput["area"])}>
                <option value="" disabled>Elegí el área</option>
                {SPECIALTY_AREAS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </Select>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor={`${id}-tipo`}>Tipo</Label>
              <Select id={`${id}-tipo`} value={kind} onChange={(event) => setKind(event.target.value as InsuranceInput["kind"])}>
                <option value="" disabled>Elegí el tipo</option>
                {KINDS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </Select>
            </div>
          )}
          {error && <FieldHint id={`${id}-error`} error>{error}</FieldHint>}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancelar</Button>
            </DialogClose>
            <Button type="submit" disabled={!completo || busy}>
              {busy && <LoaderCircle aria-hidden className="animate-spin" />}
              {item ? "Guardar cambios" : "Agregar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Baja ------------------------------------------------------------ */

function BorrarDialog({ registro, open, onOpenChange }: { registro: Registro; open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { tipo, item } = registro;

  async function borrar() {
    setBusy(true);
    setError(null);
    try {
      if (tipo === "especialidad") await api.specialties.remove(item.id);
      else await api.insurances.remove(item.id);
      toast.success(TEXTOS[tipo].borrada, { description: item.name });
      onOpenChange(false);
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "No se pudo eliminar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(value) => { onOpenChange(value); if (!value) setError(null); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>¿Eliminar {item.name}?</DialogTitle>
          <DialogDescription>
            {tipo === "especialidad"
              ? "Deja de aparecer en la cartilla. Si algún profesional la tiene, primero hay que sacarla de su ficha."
              : "Deja de aparecer en las fichas y al sacar turno. Si la usa algún profesional, paciente o turno, no se puede borrar."}
          </DialogDescription>
        </DialogHeader>
        {error && <FieldHint error>{error}</FieldHint>}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">Cancelar</Button>
          </DialogClose>
          <Button type="button" className="bg-danger text-white hover:bg-danger/90" disabled={busy} onClick={() => void borrar()}>
            {busy && <LoaderCircle aria-hidden className="animate-spin" />}
            Eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Piezas para las pantallas ---------------------------------------- */

/** Botón "Nueva…" del encabezado. */
export function NuevoEnCatalogo({ tipo }: { tipo: Tipo }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        {TEXTOS[tipo].nueva}
      </Button>
      <FormularioDialog tipo={tipo} open={open} onOpenChange={setOpen} />
    </>
  );
}

/** Menú "⋯" de una especialidad o cobertura: editar y eliminar, según los permisos. */
export function AccionesDeCatalogo({ registro, editar, borrar }: { registro: Registro; editar: boolean; borrar: boolean }) {
  const [modo, setModo] = useState<"editar" | "borrar" | null>(null);
  if (!editar && !borrar) return null;
  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative z-10 size-8" aria-label={`Acciones de ${registro.item.name}`}>
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {editar && (
            <DropdownMenuItem onSelect={() => setModo("editar")}>
              <Pencil aria-hidden />
              Editar
            </DropdownMenuItem>
          )}
          {editar && borrar && <DropdownMenuSeparator />}
          {borrar && (
            <DropdownMenuItem onSelect={() => setModo("borrar")} className="text-danger focus:text-danger">
              <Trash2 aria-hidden />
              Eliminar
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {editar && (
        <FormularioDialog
          key={`${registro.item.id}-${modo === "editar"}`}
          tipo={registro.tipo}
          item={registro.item}
          open={modo === "editar"}
          onOpenChange={(open) => setModo(open ? "editar" : null)}
        />
      )}
      {borrar && <BorrarDialog registro={registro} open={modo === "borrar"} onOpenChange={(open) => setModo(open ? "borrar" : null)} />}
    </>
  );
}
