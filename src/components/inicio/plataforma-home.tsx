import { Building2, CalendarCheck2, ChevronRight, Lock, ReceiptText, Stethoscope } from "lucide-react";
import Link from "next/link";
import { CentroMark } from "@/components/plataforma/centro-mark";
import { CuotaBadge, EstadoBadge } from "@/components/plataforma/badges";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api/server";
import { formatNumber, formatPercent } from "@/lib/format";
import { Stat } from "./pieces";

/**
 * Inicio del superadmin (equipo de Nodo Salud): los centros como cuentas.
 * Solo números agregados por centro; ningún dato de pacientes.
 */
export async function PlataformaHome() {
  const [resumen, centros] = await Promise.all([api.plataforma.resumen(), api.plataforma.centros()]);
  const ordenados = [...centros].sort((a, b) => Number(a.ficticio) - Number(b.ficticio) || b.turnos30d - a.turnos30d);

  return (
    <>
      <section aria-label="Indicadores de la plataforma" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Building2} label="Centros activos" value={`${resumen.activos} de ${resumen.centros}`} hint={resumen.suspendidos ? `${resumen.suspendidos} suspendido` : "Ninguno suspendido"} />
        <Stat icon={Stethoscope} label="Licencias" value={formatNumber(resumen.licencias)} hint="Profesionales con agenda en el sistema" />
        <Stat icon={CalendarCheck2} label="Turnos, 30 días" value={formatNumber(resumen.turnos30d)} hint="Entre todos los centros" />
        <Stat
          icon={ReceiptText}
          label="Cuotas vencidas"
          value={String(resumen.cuotasVencidas)}
          hint={resumen.cuotasVencidas ? "Revisalas en Centros" : "Todas al día"}
        />
      </section>

      <Card className="overflow-hidden">
        <CardHeader className="pb-4">
          <div>
            <CardTitle>Centros</CardTitle>
            <CardDescription>Cada centro trabaja aislado: su gente, sus pacientes, su marca.</CardDescription>
          </div>
          <Link href="/dashboard/centros" className="inline-flex items-center gap-1 rounded-md text-[13px] font-medium text-muted-foreground hover:text-foreground">
            Administrar
            <ChevronRight aria-hidden className="size-4" />
          </Link>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Centro</TableHead>
              <TableHead className="hidden md:table-cell">URL</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="hidden lg:table-cell">Cuota</TableHead>
              <TableHead className="text-right">Licencias</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Turnos 30 d</TableHead>
              <TableHead className="hidden text-right lg:table-cell">Ocupación</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ordenados.map((centro) => (
              <TableRow key={centro.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <CentroMark nombre={centro.nombre} apariencia={centro.apariencia} />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{centro.nombre}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {centro.ciudad}
                        {centro.ficticio && " · demo"}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {centro.publicado ? (
                    <Link href={`/${centro.slug}`} className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                      /{centro.slug}
                    </Link>
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">/{centro.slug} · sin publicar</span>
                  )}
                </TableCell>
                <TableCell><EstadoBadge estado={centro.estado} /></TableCell>
                <TableCell className="hidden lg:table-cell"><CuotaBadge cuota={centro.cuota} /></TableCell>
                <TableCell className="text-right tabular-nums">{centro.licencias}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{formatNumber(centro.turnos30d)}</TableCell>
                <TableCell className="hidden text-right tabular-nums lg:table-cell">{formatPercent(centro.ocupacion)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card className="flex items-start gap-3 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Lock aria-hidden className="size-5" />
        </span>
        <div className="space-y-1 text-sm">
          <p className="font-semibold">Los pacientes son de cada centro</p>
          <p className="text-muted-foreground">
            Desde acá ves cuentas, URLs y números agregados. Los turnos, las fichas y los datos de los pacientes solo los ve la gente
            de cada centro (Ley 25.326 de protección de datos personales).
          </p>
        </div>
      </Card>
    </>
  );
}
