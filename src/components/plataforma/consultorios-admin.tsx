"use client";

import { DoorOpen, LoaderCircle, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldHint } from "@/components/ui/field";
import { Input, Label } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api/browser";
import type { Consultorio } from "@/lib/api/types";
import { toast } from "@/lib/toast";

export function ConsultoriosAdmin({ consultorios: initial, enUso }: { consultorios: Consultorio[]; enUso: Record<string, string[]> }) {
  const router = useRouter();
  const [consultorios, setConsultorios] = useState(initial);
  const [nombre, setNombre] = useState("");
  const [piso, setPiso] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function agregar(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const nuevo = await api.centro.addConsultorio({ nombre, piso });
      setConsultorios((list) => [...list, nuevo]);
      setNombre("");
      setPiso("");
      toast.success("Consultorio agregado", { description: nuevo.nombre });
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "No se pudo agregar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Consultorio</TableHead>
              <TableHead>Piso</TableHead>
              <TableHead>Atienden</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {consultorios.map((item) => {
              const pros = enUso[item.id] ?? [];
              return (
                <TableRow key={item.id}>
                  <TableCell>
                    <span className="flex items-center gap-2 font-medium">
                      <DoorOpen aria-hidden className="size-4 text-muted-foreground" />
                      {item.nombre}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.piso}</TableCell>
                  <TableCell className="text-[13px] text-muted-foreground">
                    {pros.length === 0 ? "Libre" : pros.length <= 2 ? pros.join(" · ") : `${pros.slice(0, 2).join(" · ")} y ${pros.length - 2} más`}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      <Card className="self-start">
        <CardHeader>
          <div>
            <CardTitle>Agregar consultorio</CardTitle>
            <CardDescription>Aparece al dar de alta o editar un profesional.</CardDescription>
          </div>
        </CardHeader>
        <form onSubmit={agregar} className="space-y-4 p-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="consultorio-nombre">Nombre</Label>
            <Input id="consultorio-nombre" value={nombre} onChange={(event) => setNombre(event.target.value)} placeholder="Consultorio 12" aria-describedby={error ? "consultorio-error" : undefined} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="consultorio-piso">Piso o sector</Label>
            <Input id="consultorio-piso" value={piso} onChange={(event) => setPiso(event.target.value)} placeholder="Planta baja" />
          </div>
          {error && <FieldHint id="consultorio-error" error>{error}</FieldHint>}
          <Button type="submit" className="w-full" disabled={busy || nombre.trim().length < 2}>
            {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <Plus aria-hidden />}
            Agregar
          </Button>
        </form>
      </Card>
    </div>
  );
}
