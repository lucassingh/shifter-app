import Link from "next/link";

/**
 * Footer del portal de un centro, en marca blanca: carbón con letras claras y
 * el logo del centro. Nodo Salud queda solo en el copyright.
 */
export function PortalFooter({
  nombre,
  logo,
  direccion,
  whatsapp,
  slug,
  sacarTurno,
  presentacion,
}: {
  nombre: string;
  /** Versión del logo para fondo oscuro. */
  logo: string;
  direccion: string;
  whatsapp: string;
  slug: string;
  sacarTurno: string;
  presentacion: string;
}) {
  const columnas = [
    {
      titulo: "El centro",
      items: [
        { label: direccion },
        { label: `WhatsApp ${whatsapp}` },
        { label: "Sacar turno", href: sacarTurno },
        { label: "Mis turnos", href: `/${slug}/ingresar` },
      ],
    },
    {
      titulo: "Para pacientes",
      items: [
        { label: "Especialidades", href: "#especialidades" },
        { label: "Profesionales", href: "#profesionales" },
        { label: "Coberturas", href: "#coberturas" },
        { label: "Cómo sacar turno", href: "#como-funciona" },
      ],
    },
  ];

  return (
    <footer className="bg-carbon text-carbon-text">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 pb-10 pt-16 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt={nombre} width={258} height={64} className="h-10 w-auto" />
          <p className="max-w-[30ch] text-[15px] leading-relaxed text-carbon-muted">{presentacion}</p>
        </div>
        {columnas.map((columna) => (
          <div key={columna.titulo}>
            <h2 className="font-display text-[15px] font-bold tracking-[-0.01em] text-white">{columna.titulo}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {columna.items.map((item) => (
                <li key={item.label}>
                  {"href" in item && item.href ? (
                    item.href.startsWith("#") ? (
                      <a href={item.href} className="text-carbon-text/85 transition-colors hover:text-white">
                        {item.label}
                      </a>
                    ) : (
                      <Link href={item.href} className="text-carbon-text/85 transition-colors hover:text-white">
                        {item.label}
                      </Link>
                    )
                  ) : (
                    <span className="text-carbon-muted">{item.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="font-display text-[15px] font-bold tracking-[-0.01em] text-white">Tus datos</h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-carbon-muted">
            Tus datos y tus turnos los ve solo {nombre}. Entrás con tu DNI y un código que te llega por WhatsApp. Se
            tratan según la Ley 25.326 de Protección de Datos Personales.
          </p>
        </div>
      </div>
      <div className="border-t border-carbon-line">
        <div className="mx-auto max-w-[1240px] px-5 py-6 text-[13px] text-carbon-muted sm:px-8">
          <p>© 2026 Nodo Salud · Portal de {nombre}</p>
        </div>
      </div>
    </footer>
  );
}
