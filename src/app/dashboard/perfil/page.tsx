import { Ban, KeyRound, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getRouteMetadata } from "@/lib/navigation";
import { LIMITES, permisosDe } from "@/lib/permisos";
import { getCurrentUser } from "@/lib/session/current";

export const metadata = getRouteMetadata("/dashboard/perfil");

export default async function ProfilePage() {
  const user = await getCurrentUser();
  return (
    <>
      <PageHeader eyebrow="Cuenta" title="Mi perfil" description="Tus datos de acceso y lo que podés hacer en el sistema." />
      <PageBody>
        <div className="grid gap-6 xl:grid-cols-3">
          <Card className="flex flex-col items-center gap-3 p-6 text-center">
            <Avatar name={user.name} className="size-16 text-lg" />
            <div>
              <p className="text-lg font-semibold">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <Badge variant="primary">{user.roleLabel}</Badge>
          </Card>
          <Card className="xl:col-span-2">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2"><UserRound aria-hidden className="size-4" />Qué podés hacer</CardTitle>
                <CardDescription>Los permisos dependen del rol: cada persona ve solo lo que necesita.</CardDescription>
              </div>
            </CardHeader>
            {/* Las mismas frases que definen los permisos del sistema (src/lib/permisos): no hay otra lista. */}
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm">
                {permisosDe(user.role).map((item) => (
                  <li key={item} className="flex gap-2"><ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{item}</li>
                ))}
              </ul>
              <ul className="space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                {LIMITES[user.role].map((item) => (
                  <li key={item} className="flex gap-2"><Ban aria-hidden className="mt-0.5 size-4 shrink-0" />{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="xl:col-span-3">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2"><LockKeyhole aria-hidden className="size-4" />Seguridad</CardTitle>
                <CardDescription>Así se protege el acceso en el sistema nuevo.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm md:grid-cols-3">
              <div className="space-y-1"><p className="font-medium">Contraseña cifrada</p><p className="text-muted-foreground">Se guarda con hash scrypt: nadie puede leerla, ni siquiera el sistema.</p></div>
              <div className="space-y-1"><p className="font-medium">Sesión firmada</p><p className="text-muted-foreground">Cookie segura que vence a las 12 horas. Nada de entrar solo con el DNI.</p></div>
              <div className="space-y-1"><p className="flex items-center gap-1.5 font-medium"><KeyRound aria-hidden className="size-4" />Pacientes sin contraseña</p><p className="text-muted-foreground">En el sistema real, el paciente entra con un código que le llega por WhatsApp.</p></div>
            </CardContent>
          </Card>
        </div>
      </PageBody>
    </>
  );
}
