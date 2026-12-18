"use client";

import { LoaderCircle, Save, Trash2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldHint, Select } from "@/components/ui/field";
import { Input, Label } from "@/components/ui/input";
import { api } from "@/lib/api/browser";
import type { Consultorio, Insurance, ProfesionalInput, ProfessionalSummary, Specialty } from "@/lib/api/types";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const DIAS = [
  { value: 1, label: "Lun" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Mié" },
  { value: 4, label: "Jue" },
  { value: 5, label: "Vie" },
  { value: 6, label: "Sáb" },
];
const DURACIONES = [10, 15, 20, 30, 40, 45, 60];

function inicial(professional: ProfessionalSummary | undefined, consultorios: Consultorio[]): ProfesionalInput {
  if (!professional) {
    return {
      title: "Dra.",
      firstName: "",
      lastName: "",
      specialtyId: "",
      room: consultorios[0]?.nombre ?? "",
      weekdays: [1, 3],
      from: "09:00",
      to: "13:00",
      slotMinutes: 20,
      insuranceIds: ["particular"],
      privateFee: 30000,
    };
  }
  const first = professional.schedule[0];
  const minAge = professional.rules.find((rule) => rule.kind === "min-age");
  return {
    title: professional.title as ProfesionalInput["title"],
    firstName: professional.firstName,
    lastName: professional.lastName,
    specialtyId: professional.specialtyIds[0] ?? "",
    room: professional.room,
    weekdays: [...new Set(professional.schedule.map((block) => block.weekday))].sort(),
    from: first?.from ?? "09:00",
    to: first?.to ?? "13:00",
    slotMinutes: professional.slotMinutes,
    insuranceIds: professional.insuranceIds,
    privateFee: professional.privateFee,
    minAge: minAge && "years" in minAge ? minAge.years : undefined,
    firstVisitPrivate: professional.rules.some((rule) => rule.kind === "first-visit-private"),
  };
}

/** Alta o edición de un profesional (secretaría). */
export function ProfesionalForm({
  professional,
  specialties,
  insurances,
  consultorios,
}: {
  professional?: ProfessionalSummary;
  specialties: Specialty[];
  insurances: Insurance[];
  consultorios: Consultorio[];
}) {
  const router = useRouter();
  const [value, setValue] = useState<ProfesionalInput>(() => inicial(professional, consultorios));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof ProfesionalInput>(key: K, next: ProfesionalInput[K]) => setValue((current) => ({ ...current, [key]: next }));
  // Un horario partido (mañana y tarde) se edita como una franja: avisamos.
  const partido = professional && new Set(professional.schedule.map((block) => `${block.from}-${block.to}`)).size > 1;

  async function guardar(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const saved = professional ? await api.professionals.update(professional.id, value) : await api.professionals.create(value);
      toast.success(professional ? "Cambios guardados" : "Profesional dado de alta", {
        description: `${saved.displayName}: ya puede recibir turnos.`,
      });
      router.push(`/dashboard/profesionales/${saved.id}`);
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "No se pudo guardar.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={guardar} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Datos</CardTitle>
            <CardDescription>Cómo lo ven los pacientes en la cartilla y en su turno.</CardDescription>
          </div>
        </CardHeader>
        <div className="grid gap-5 p-5 sm:grid-cols-[7rem_1fr_1fr]">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Select id="title" value={value.title} onChange={(event) => set("title", event.target.value as ProfesionalInput["title"])}>
              <option>Dra.</option>
              <option>Dr.</option>
              <option>Lic.</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="firstName">Nombre</Label>
            <Input id="firstName" value={value.firstName} onChange={(event) => set("firstName", event.target.value)} autoComplete="off" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Apellido</Label>
            <Input id="lastName" value={value.lastName} onChange={(event) => set("lastName", event.target.value)} autoComplete="off" required />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="specialty">Especialidad</Label>
            <Select id="specialty" value={value.specialtyId} onChange={(event) => set("specialtyId", event.target.value)} required>
              <option value="" disabled>Elegí una especialidad</option>
              {[...specialties].sort((a, b) => a.name.localeCompare(b.name, "es")).map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="room">Consultorio</Label>
            <Select id="room" value={value.room} onChange={(event) => set("room", event.target.value)}>
              {consultorios.map((item) => (
                <option key={item.id} value={item.nombre}>{item.nombre}</option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Agenda</CardTitle>
            <CardDescription>Los días y la franja en que el sistema ofrece turnos.</CardDescription>
          </div>
        </CardHeader>
        <div className="grid gap-5 p-5 sm:grid-cols-3">
          <fieldset className="space-y-2 sm:col-span-3">
            <legend className="mb-2 text-[13px] font-medium">Días de atención</legend>
            <div className="flex flex-wrap gap-2">
              {DIAS.map((dia) => {
                const checked = value.weekdays.includes(dia.value);
                return (
                  <label
                    key={dia.value}
                    className={cn(
                      "flex h-9 min-w-14 cursor-pointer items-center justify-center rounded-lg border px-3 text-[13px] font-medium transition-colors duration-150 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/20",
                      checked ? "border-primary bg-primary/10 text-foreground" : "border-border-strong bg-surface text-muted-foreground hover:bg-muted",
                    )}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() =>
                        set("weekdays", checked ? value.weekdays.filter((day) => day !== dia.value) : [...value.weekdays, dia.value].sort())
                      }
                    />
                    {dia.label}
                  </label>
                );
              })}
            </div>
            {partido && <FieldHint>Tenía horarios distintos según el día: al guardar quedan todos con esta franja.</FieldHint>}
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="from">Desde</Label>
            <Input id="from" type="time" step={900} value={value.from} onChange={(event) => set("from", event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="to">Hasta</Label>
            <Input id="to" type="time" step={900} value={value.to} onChange={(event) => set("to", event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slot">Duración del turno</Label>
            <Select id="slot" value={String(value.slotMinutes)} onChange={(event) => set("slotMinutes", Number(event.target.value))}>
              {DURACIONES.map((minutes) => (
                <option key={minutes} value={minutes}>{minutes} minutos</option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Coberturas y reglas</CardTitle>
            <CardDescription>El turnero solo ofrece lo que el profesional atiende: nada de &ldquo;llamá para consultar&rdquo;.</CardDescription>
          </div>
        </CardHeader>
        <div className="space-y-5 p-5">
          <fieldset>
            <legend className="mb-2 text-[13px] font-medium">Coberturas que atiende</legend>
            <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              {insurances.map((item) => {
                const fixed = item.id === "particular";
                const checked = fixed || value.insuranceIds.includes(item.id);
                return (
                  <label key={item.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={checked}
                      disabled={fixed}
                      onChange={() =>
                        set("insuranceIds", checked ? value.insuranceIds.filter((id) => id !== item.id) : [...value.insuranceIds, item.id])
                      }
                    />
                    {item.name}
                    {fixed && <span className="text-xs text-muted-foreground">(siempre)</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="fee">Consulta particular</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                <Input id="fee" type="number" min={0} step={500} inputMode="numeric" className="pl-7 tabular-nums" value={value.privateFee} onChange={(event) => set("privateFee", Number(event.target.value))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="minAge">Edad mínima <span className="font-normal text-muted-foreground">(opcional)</span></Label>
              <Input
                id="minAge"
                type="number"
                min={0}
                max={99}
                inputMode="numeric"
                placeholder="Sin mínimo"
                value={value.minAge ?? ""}
                onChange={(event) => set("minAge", event.target.value ? Number(event.target.value) : undefined)}
              />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" className="size-4 accent-primary" checked={Boolean(value.firstVisitPrivate)} onChange={(event) => set("firstVisitPrivate", event.target.checked)} />
              La primera consulta es particular
            </label>
          </div>
        </div>
      </Card>

      {error && (
        <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-[13px] text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {professional ? <BajaButton professional={professional} /> : <span />}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : professional ? <Save aria-hidden /> : <UserPlus aria-hidden />}
          {professional ? "Guardar cambios" : "Dar de alta"}
        </Button>
      </div>
    </form>
  );
}

function BajaButton({ professional }: { professional: ProfessionalSummary }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function baja() {
    setBusy(true);
    setError(null);
    try {
      await api.professionals.remove(professional.id);
      toast.success("Profesional dado de baja", { description: professional.displayName });
      router.push("/dashboard/profesionales");
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "No se pudo dar de baja.");
      setBusy(false);
    }
  }

  return (
    <Dialog onOpenChange={() => setError(null)}>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" className="text-danger hover:bg-danger/5 hover:text-danger">
          <Trash2 aria-hidden />
          Dar de baja
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>¿Dar de baja a {professional.displayName}?</DialogTitle>
          <DialogDescription>
            Deja de aparecer en la cartilla y en el turnero. Si tiene turnos por delante, primero hay que reprogramarlos o cancelarlos.
          </DialogDescription>
        </DialogHeader>
        {error && <FieldHint error>{error}</FieldHint>}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">Cancelar</Button>
          </DialogClose>
          <Button type="button" className="bg-danger text-white hover:bg-danger/90" disabled={busy} onClick={() => void baja()}>
            {busy && <LoaderCircle aria-hidden className="animate-spin" />}
            Dar de baja
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
