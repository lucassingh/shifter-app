import { Sparkles } from "lucide-react";
import { AccionesDeCatalogo, NuevoEnCatalogo } from "@/components/catalogo/catalogo-admin";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrlSearch, UrlSelect } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { InsuranceKind } from "@/lib/api/types";
import { getRouteMetadata } from "@/lib/navigation";
import { requireAbility } from "@/lib/session/current";
import { INSURANCE_KIND } from "@/lib/turnos/labels";

export const metadata = getRouteMetadata("/dashboard/obras-sociales");

export default async function InsurancesPage({ searchParams }: PageProps<"/dashboard/obras-sociales">) {
  const params = await searchParams;
  const { ability } = await requireAbility("list", "Insurance");
  const q = typeof params.q === "string" ? params.q : undefined;
  const kind = typeof params.tipo === "string" ? (params.tipo as InsuranceKind) : undefined;
  const [all, filteredByQuery] = await Promise.all([api.insurances.list(), api.insurances.list(q)]);
  const rows = filteredByQuery
    .filter((item) => !kind || item.kind === kind)
    .sort((a, b) => b.professionalCount - a.professionalCount || a.name.localeCompare(b.name, "es"));
  const puede = {
    crear: ability.can("create", "Insurance"),
    editar: ability.can("update", "Insurance"),
    borrar: ability.can("delete", "Insurance"),
  };
  const conAcciones = puede.editar || puede.borrar;

  // La tarjeta de la migración cuenta solo lo que vino del sistema anterior, no las altas nuevas.
  const migradas = all.filter((item) => item.legacyNames.length > 0);
  const legacyRecords = migradas.reduce((sum, item) => sum + item.legacyNames.length, 0);
  const fixed = migradas.filter((item) => item.legacyNames.some((name) => name.trim().toUpperCase() !== item.name.toUpperCase())).length;

  return (
    <>
      <PageHeader
        eyebrow="Directorio"
        title="Obras sociales y prepagas"
        description="Las coberturas que acepta el centro y quién las atiende. Un solo registro por cobertura."
        actions={puede.crear ? <NuevoEnCatalogo tipo="cobertura" /> : undefined}
      />
      <PageBody>
        {legacyRecords > 0 && (
          <Card className="flex items-start gap-3 border-success/25 bg-success/5 p-5">
            <Sparkles aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold">Datos ordenados en la migración</p>
              <p className="text-muted-foreground">
                Unificamos {legacyRecords} registros del sistema anterior en {migradas.length} coberturas: {legacyRecords - migradas.length} duplicados y {fixed} nombres corregidos o completados.
              </p>
            </div>
          </Card>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <UrlSearch placeholder="Buscar cobertura (también por nombre viejo)" label="Buscar coberturas" />
          <UrlSelect param="tipo" label="Filtrar por tipo" allLabel="Todos los tipos" options={Object.entries(INSURANCE_KIND).map(([value, label]) => ({ value, label }))} />
        </div>

        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cobertura</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Profesionales</TableHead>
                <TableHead className="hidden md:table-cell">Cómo figuraba antes</TableHead>
                {conAcciones && <TableHead className="w-12"><span className="sr-only">Acciones</span></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={conAcciones ? 5 : 4} className="py-10 text-center text-sm text-muted-foreground">
                    No hay coberturas que coincidan con la búsqueda.
                  </TableCell>
                </TableRow>
              )}
              {rows.map((item) => {
                const changed = item.legacyNames.some((name) => name.trim().toUpperCase() !== item.name.toUpperCase()) || item.legacyNames.length > 1;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell><Badge variant={item.kind === "particular" ? "primary" : "outline"}>{INSURANCE_KIND[item.kind]}</Badge></TableCell>
                    <TableCell className="tabular-nums">{item.professionalCount}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {item.legacyNames.length === 0 ? (
                        <span className="text-xs text-muted-foreground">{item.kind === "particular" ? "Fija del sistema" : "Alta nueva"}</span>
                      ) : changed ? (
                        <span className="font-mono text-xs text-muted-foreground">
                          {item.legacyNames.map((name) => `“${name.trim()}”`).join(" + ")}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Sin cambios</span>
                      )}
                    </TableCell>
                    {conAcciones && (
                      <TableCell className="py-1.5 text-right">
                        {item.kind !== "particular" && (
                          <AccionesDeCatalogo registro={{ tipo: "cobertura", item }} editar={puede.editar} borrar={puede.borrar} />
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </PageBody>
    </>
  );
}
