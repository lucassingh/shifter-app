import type { Metadata } from "next";
import { LoginScreen } from "@/components/auth/login-screen";
import { NODO_SALUD } from "@/lib/brand";
import { accesosDe } from "@/lib/session/accesos";

export const metadata: Metadata = { title: "Ingresar" };

/**
 * Ingreso de Nodo Salud. Entra el superadmin y, en la demo, el Centro Demo:
 * como no cargó apariencia propia, su panel se ve con la marca de Nodo Salud.
 * Cada centro con su marca tiene su propio ingreso en /<slug>/ingresar.
 */
export default function LoginPage() {
  return (
    <LoginScreen
      logo={NODO_SALUD.logo}
      isotipo={NODO_SALUD.isotipo}
      initials="NS"
      name={NODO_SALUD.name}
      title="Ingresá al panel"
      subtitle="Turnos y gestión para centros de salud"
      back={{ href: "/", label: "Volver a Nodo Salud" }}
      accesos={accesosDe(null)}
    />
  );
}
