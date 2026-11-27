import { Plus } from "lucide-react";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ThemeSelector } from "@/components/views/theme-selector";
import { ToastShowcase } from "@/components/views/toast-showcase";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRouteMetadata } from "@/lib/navigation";
import { requireRole } from "@/lib/session/current";
import { cn } from "@/lib/utils";

export const metadata = getRouteMetadata("/dashboard/ajustes");

const brandColors = [
  {
    name: "Primary",
    token: "--primary",
    className: "bg-primary text-primary-foreground",
    usage: "Acciones principales, item activo del menú y foco de teclado.",
  },
  {
    name: "Secondary",
    token: "--secondary",
    className: "bg-secondary text-secondary-foreground",
    usage: "Avatares y acciones secundarias de marca.",
  },
  {
    name: "Accent",
    token: "--accent",
    className: "bg-accent text-accent-foreground",
    usage: "Novedades, indicadores y detalles puntuales.",
  },
];

export default async function SettingsPage() {
  await requireRole(["admin", "professional"]);
  return (
    <>
      <PageHeader
        eyebrow="Configuración"
        title="Ajustes"
        description="Apariencia del panel y vista previa de la identidad de marca."
      />
      <PageBody>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Apariencia</CardTitle>
              <CardDescription>
                Elegí cómo se ve el panel en este dispositivo.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <ThemeSelector />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Colores de marca</CardTitle>
              <CardDescription>
                Se definen en{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                  src/config/theme.css
                </code>{" "}
                y se aplican en todo el panel.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-5">
            <div className="grid gap-4 sm:grid-cols-3">
              {brandColors.map((color) => (
                <div key={color.name} className="overflow-hidden rounded-lg border border-border">
                  <div
                    className={cn("flex h-24 items-end justify-between p-3", color.className)}
                  >
                    <span className="text-2xl font-semibold leading-none">Aa</span>
                    <span className="font-mono text-xs opacity-80">{color.token}</span>
                  </div>
                  <div className="space-y-0.5 p-3">
                    <p className="text-sm font-medium">{color.name}</p>
                    <p className="text-xs text-muted-foreground">{color.usage}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-5">
              <Button>
                <Plus />
                Primary
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="accent">Accent</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <span aria-hidden className="mx-1 hidden h-5 w-px bg-border sm:block" />
              <Badge variant="primary" dot>
                Primary
              </Badge>
              <Badge variant="accent" dot>
                Accent
              </Badge>
              <Badge variant="success" dot>
                Éxito
              </Badge>
              <Badge variant="warning" dot>
                Advertencia
              </Badge>
              <Badge variant="danger" dot>
                Error
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Avisos</CardTitle>
              <CardDescription>
                Confirmaciones de las acciones del usuario. Se disparan con{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                  toast()
                </code>{" "}
                desde{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                  @/lib/toast
                </code>
                .
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <ToastShowcase />
          </CardContent>
        </Card>
      </PageBody>
    </>
  );
}
