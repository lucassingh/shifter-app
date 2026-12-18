"use client";

import { ExternalLink, LoaderCircle, LogIn, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CuotaBadge, EstadoBadge } from "@/components/plataforma/badges";
import { CentroMark } from "@/components/plataforma/centro-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api/browser";
import type { CambiosCentro, CentroPlataforma } from "@/lib/api/types";
import { toast } from "@/lib/toast";

/** Próximo vencimiento: un mes desde hoy (la demo no maneja facturación real). */
function proximoVencimiento(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + 1);
  return date.toISOString().slice(0, 10);
}

export function CentrosAdmin({ centros: initial, today }: { centros: CentroPlataforma[]; today: string }) {
  const router = useRouter();
  const [centros, setCentros] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  async function cambiar(centro: CentroPlataforma, cambios: CambiosCentro, mensaje: string, deshacer?: CambiosCentro) {
    setBusy(centro.id);
    try {
      const actualizado = await api.plataforma.actualizar(centro.id, cambios);
      setCentros((list) => list.map((item) => (item.id === actualizado.id ? actualizado : item)));
      toast.success(mensaje, {
        description: centro.nombre,
        action: deshacer ? { label: "Deshacer", onClick: () => void cambiar(actualizado, deshacer, "Cambio deshecho") } : undefined,
      });
      router.refresh();
    } catch (error) {
      toast.error("No se pudo guardar", { description: error instanceof Error ? error.message : undefined });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Centro</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="hidden md:table-cell">Cuota</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Licencias</TableHead>
            <TableHead className="hidden text-right lg:table-cell">Especialidades</TableHead>
            <TableHead className="hidden lg:table-cell">Alta</TableHead>
            <TableHead className="w-12"><span className="sr-only">Acciones</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {centros.map((centro) => {
            const suspendido = centro.estado === "suspendido";
            return (
              <TableRow key={centro.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <CentroMark nombre={centro.nombre} apariencia={centro.apariencia} />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{centro.nombre}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {centro.ciudad} · <span className="font-mono">/{centro.slug}</span>
                        {centro.ficticio && " · demo"}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell><EstadoBadge estado={centro.estado} /></TableCell>
                <TableCell className="hidden md:table-cell"><CuotaBadge cuota={centro.cuota} /></TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{centro.licencias}</TableCell>
                <TableCell className="hidden text-right tabular-nums lg:table-cell">{centro.especialidades}</TableCell>
                <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">{centro.alta.split("-").reverse().join("/")}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Acciones de ${centro.nombre}`} disabled={busy === centro.id}>
                        {busy === centro.id ? <LoaderCircle aria-hidden className="animate-spin" /> : <MoreHorizontal aria-hidden />}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60">
                      <DropdownMenuLabel>{centro.nombre}</DropdownMenuLabel>
                      {centro.publicado && (
                        <DropdownMenuItem asChild>
                          <Link href={`/${centro.slug}`} target="_blank">
                            <ExternalLink aria-hidden />
                            Ver su portal
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem asChild>
                        <Link href={`/${centro.slug}/ingresar`} target="_blank">
                          <LogIn aria-hidden />
                          Ver su pantalla de ingreso
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {centro.cuota.estado === "vencida" ? (
                        <DropdownMenuItem
                          onSelect={() =>
                            void cambiar(centro, { cuota: { estado: "al-dia", fecha: proximoVencimiento(today) } }, "Cuota registrada como pagada", { cuota: centro.cuota })
                          }
                        >
                          Registrar pago de la cuota
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onSelect={() => void cambiar(centro, { cuota: { estado: "vencida", fecha: today } }, "Cuota marcada como vencida", { cuota: centro.cuota })}
                        >
                          Marcar la cuota como vencida
                        </DropdownMenuItem>
                      )}
                      {suspendido ? (
                        <DropdownMenuItem onSelect={() => void cambiar(centro, { estado: "activo" }, "Centro reactivado", { estado: "suspendido" })}>
                          Reactivar el centro
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          className="text-danger data-highlighted:text-danger"
                          onSelect={() => void cambiar(centro, { estado: "suspendido" }, "Centro suspendido: su gente ya no puede entrar", { estado: "activo" })}
                        >
                          Suspender el centro
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
