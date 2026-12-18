import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { emailHref } from "@/components/nodo/datos";

export const metadata: Metadata = {
  title: { absolute: "Términos y condiciones · Nodo Salud" },
  description: "Términos y condiciones de uso de Nodo Salud, el sistema de turnos y gestión para centros de salud.",
};

const ACTUALIZACION = "18 de diciembre de 2026";

/** El mail es un link: la dirección no se muestra en la página. */
const Mail = () => (
  <a href={emailHref} className="font-medium text-ns-blue underline decoration-ns-blue/30 underline-offset-4 hover:decoration-ns-blue">
    por email
  </a>
);

const APARTADOS: { id: string; titulo: string; parrafos: React.ReactNode[] }[] = [
  {
    id: "que-es",
    titulo: "Qué es Nodo Salud",
    parrafos: [
      "Nodo Salud es un sistema de turnos y gestión para centros de salud. Cada centro que lo usa tiene su propio portal para pacientes y su propio panel para la secretaría, los profesionales y la dirección, con la marca del centro.",
      "Estos términos regulan el uso de este sitio y de los portales y paneles que funcionan con Nodo Salud.",
    ],
  },
  {
    id: "centros",
    titulo: "El servicio para los centros",
    parrafos: [
      "Nodo Salud no se contrata en línea. Cada centro se suma con una implementación (relevamiento, alta del centro y de su administrador, carga o migración de datos, landing, dominio y WhatsApp) y un mantenimiento mensual, en las condiciones que se acuerdan por escrito con ese centro.",
      "Lo acordado con cada centro prevalece sobre estos términos en lo que los contradiga.",
    ],
  },
  {
    id: "pacientes",
    titulo: "Para los pacientes",
    parrafos: [
      "Los turnos los da cada centro y cada profesional. Nodo Salud es la herramienta con la que el centro organiza su agenda: no presta servicios de salud ni interviene en la atención.",
      "Los honorarios, las coberturas, las reglas de cada profesional y las condiciones para confirmar, cancelar o reprogramar un turno las define el centro, y se muestran en su portal antes de reservar. Cualquier consulta sobre un turno o una atención se hace al centro.",
    ],
  },
  {
    id: "acceso",
    titulo: "Acceso y cuentas",
    parrafos: [
      "El paciente entra al portal de su centro con su DNI y un código que recibe por WhatsApp. El personal del centro entra al panel con su usuario, y cada persona ve y hace solo lo que corresponde a su rol.",
      "Los códigos y las credenciales son personales y no deben compartirse. Ante un uso indebido, el centro o Nodo Salud pueden suspender el acceso.",
    ],
  },
  {
    id: "datos",
    titulo: "Datos personales y de salud",
    parrafos: [
      "Los datos de los pacientes son del centro, que es el responsable de su base de datos según la Ley 25.326 de Protección de los Datos Personales. Nodo Salud los trata por cuenta del centro y solo para prestar el servicio: no los vende, no los cede y no los usa con otros fines.",
      "Los datos de cada centro están aislados de los de los demás. El acceso se hace con código o usuario, por una conexión cifrada y según el rol de cada persona. Cuando termina el servicio, los datos se devuelven al centro o se eliminan, según lo que indique.",
      <>
        Cualquier persona puede pedir el acceso, la rectificación, la actualización o la supresión de sus datos ante su centro, o escribiéndonos <Mail />, y lo
        derivamos al centro que corresponde.
      </>,
      "El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. La Agencia de Acceso a la Información Pública, en su carácter de órgano de control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.",
    ],
  },
  {
    id: "whatsapp",
    titulo: "Mensajes por WhatsApp",
    parrafos: [
      "Los códigos de acceso, las confirmaciones y los recordatorios se envían desde el número de WhatsApp del centro, por la plataforma oficial de WhatsApp Business de Meta. Solo se envían mensajes sobre los turnos.",
      "El paciente puede pedirle a su centro dejar de recibir recordatorios.",
    ],
  },
  {
    id: "disponibilidad",
    titulo: "Disponibilidad",
    parrafos: [
      "Trabajamos para que el sistema esté disponible todo el tiempo, con monitoreo y copias de seguridad. Puede haber interrupciones por mantenimiento, que le avisamos al centro con anticipación cuando es posible, o por fallas de terceros (proveedores de internet, de servidores o de mensajería) que no dependen de Nodo Salud.",
    ],
  },
  {
    id: "propiedad",
    titulo: "Propiedad intelectual",
    parrafos: [
      "El software, la marca y los contenidos de Nodo Salud son de Nodo Salud. La marca, el logo, los textos y las fotos de cada centro son del centro, que nos autoriza a usarlos en su portal y en su panel.",
    ],
  },
  {
    id: "responsabilidad",
    titulo: "Responsabilidad",
    parrafos: [
      "Nodo Salud responde por el funcionamiento del sistema según lo acordado con cada centro. No responde por la atención médica, por la información que carga el centro (profesionales, horarios, honorarios y coberturas) ni por las decisiones que se tomen con ella.",
    ],
  },
  {
    id: "cambios",
    titulo: "Cambios en estos términos",
    parrafos: [
      "Podemos actualizar estos términos. La versión vigente es la que está publicada en esta página, con su fecha de actualización. Si un cambio afecta lo acordado con un centro, se lo avisamos antes.",
    ],
  },
  {
    id: "contacto",
    titulo: "Ley aplicable y contacto",
    parrafos: [
      "Estos términos se rigen por las leyes de la República Argentina.",
      <>
        Para cualquier consulta sobre estos términos, escribinos <Mail />.
      </>,
    ],
  },
];

/** Términos y condiciones de Nodo Salud: el link del pie de la landing. */
export default function TerminosPage() {
  return (
    <div className="min-h-dvh bg-white font-sans text-ns-ink scheme-light">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-ns-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>

      <header className="border-b border-ns-ink/8">
        <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-6 px-5 sm:h-[76px] sm:px-8">
          <Link href="/" className="flex shrink-0 items-center rounded-md" aria-label="Nodo Salud, ir a la página principal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/nodo-salud.svg" alt="" width={618} height={108} className="h-[26px] w-auto sm:h-[30px]" />
          </Link>
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full py-2 text-[14.5px] font-medium text-ns-ink/70 transition-colors hover:text-ns-ink"
          >
            <ArrowLeft aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">Volver a la página principal</span>
            <span className="sm:hidden">Volver</span>
          </Link>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="outline-none">
        <div className="mx-auto max-w-[1360px] px-5 pb-28 pt-16 sm:px-8 lg:pb-36 lg:pt-24">
          <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em] text-ns-ink/55">
            <span className="text-ns-blue">Legal</span>
            <span aria-hidden className="h-px w-8 bg-ns-ink/20" />
            Nodo Salud
          </p>
          <h1 className="mt-6 font-display text-[clamp(2.6rem,6.4vw,5.75rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            Términos y condiciones
          </h1>
          <p className="mt-6 text-[15px] text-ns-ink/60">Última actualización: {ACTUALIZACION}</p>

          <div className="mt-14 grid gap-12 border-t border-ns-ink/10 pt-12 lg:mt-20 lg:grid-cols-12 lg:gap-10 lg:pt-16">
            <nav aria-label="En esta página" className="lg:sticky lg:top-10 lg:col-span-3 lg:self-start">
              <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-ns-ink/55">En esta página</p>
              <ol className="mt-5 space-y-2.5 text-[14.5px]">
                {APARTADOS.map((apartado, index) => (
                  <li key={apartado.id}>
                    <a href={`#${apartado.id}`} className="flex gap-3 text-ns-ink/70 transition-colors hover:text-ns-ink">
                      <span className="font-mono text-[12px] leading-[1.6] text-ns-blue tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                      {apartado.titulo}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="max-w-[68ch] lg:col-span-8 lg:col-start-5">
              {APARTADOS.map((apartado, index) => (
                <section
                  key={apartado.id}
                  id={apartado.id}
                  aria-labelledby={`${apartado.id}-titulo`}
                  className="scroll-mt-10 border-t border-ns-ink/10 py-10 first:border-t-0 first:pt-0"
                >
                  <h2 id={`${apartado.id}-titulo`} className="flex items-baseline gap-4 font-display text-[clamp(1.5rem,2.2vw,1.9rem)] font-extrabold tracking-[-0.035em]">
                    <span className="font-mono text-[13px] font-normal tracking-normal text-ns-blue tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                    {apartado.titulo}
                  </h2>
                  <div className="mt-4 space-y-4 text-[16px] leading-[1.7] text-ns-ink/75">
                    {apartado.parrafos.map((parrafo, numero) => (
                      <p key={numero}>{parrafo}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-ns-ink/8">
        <p className="mx-auto max-w-[1360px] px-5 py-7 text-[13px] text-ns-ink/60 sm:px-8">
          © 2026 Nodo Salud · Datos de salud resguardados según la Ley 25.326
        </p>
      </footer>
    </div>
  );
}
