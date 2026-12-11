import { Sparkles } from "lucide-react";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrlSearch, UrlSelect } from "@/components/views/url-filters";
import { api } from "@/lib/api/server";
import type { InsuranceKind } from "@/lib/api/types";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/obras-sociales");

const KIND: Record<InsuranceKind, string> = {
  prepaga: "Prepaga",
  "obra-social": "Obra social",
  mutual: "Mutual",
  particular: "Particular",
};

export default async function InsurancesPage({ searchParams }: PageProps<"/dashboard/obras-sociales">) {
  const params = await searchParams;
  await requireRole(["admin"]);
  const q = typeof params.q === "string" ? params.q : undefined;
  const kind = typeof params.tipo === "string" ? (params.tipo as InsuranceKind) : undefined;
  const [all, filteredByQuery] = await Promise.all([api.insurances.list(), api.insurances.list(q)]);
  const rows = filteredByQuery
    .filter((item) => !kind || item.kind === kind)
    .sort((a, b) => b.professionalCount - a.professionalCount || a.name.localeCompare(b.name, "es"));
  const legacyRecords = all.reduce((sum, item) => sum + item.legacyNames.length, 0);
  const fixed = all.filter((item) => item.legacyNames.some((name) => name.trim().toUpperCase() !== item.name.toUpperCase())).length;

  return (
    <>
      <PageHeader
        eyebrow="Directorio"
        title="Obras sociales y prepagas"
        description="Las coberturas de los pacientes de Bilbao + Bourdichon y quién las atiende. Un solo registro por cobertura."
      />
      <PageBody>
        <Card className="flex items-start gap-3 border-success/25 bg-success/5 p-5">
          <Sparkles aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold">Datos ordenados en la migración</p>
            <p className="text-muted-foreground">
              Unificamos {legacyRecords} registros del sistema anterior en {all.length} coberturas: {legacyRecords - all.length} duplicados y {fixed} nombres corregidos o completados.
            </p>
          </div>
        </Card>

        <div className="flex flex-col gap-2 sm:flex-row">
          <UrlSearch placeholder="Buscar cobertura (también por nombre viejo)" label="Buscar coberturas" />
          <UrlSelect param="tipo" label="Filtrar por tipo" allLabel="Todos los tipos" options={Object.entries(KIND).map(([value, label]) => ({ value, label }))} />
        </div>

        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cobertura</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Profesionales</TableHead>
                <TableHead className="hidden md:table-cell">Cómo figuraba antes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((item) => {
                const changed = item.legacyNames.some((name) => name.trim().toUpperCase() !== item.name.toUpperCase()) || item.legacyNames.length > 1;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell><Badge variant={item.kind === "particular" ? "primary" : "outline"}>{KIND[item.kind]}</Badge></TableCell>
                    <TableCell className="tabular-nums">{item.professionalCount}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {changed ? (
                        <span className="font-mono text-xs text-muted-foreground">
                          {item.legacyNames.map((name) => `“${name.trim()}”`).join(" + ")}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Sin cambios</span>
                      )}
                    </TableCell>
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
