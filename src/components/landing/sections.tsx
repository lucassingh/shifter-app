import { ArrowRight, ArrowUpRight, Clock3, MessageCircle, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { WHATSAPP_URL } from "./constants";
import { BookingDemo } from "./booking-demo";
import { Faq } from "./faq";
import { WaveField } from "./wave-field";
import { HoverLift, Reveal } from "./motion-root";


const container = "mx-auto max-w-[90rem] px-5 sm:px-8";

/* ------------------------------------------------------------ Servicios */

const FAMILIES = [
  {
    title: "Dermatología clínica",
    image: "/landing/piel-manos.jpg",
    alt: "Manos con piel cuidada sobre fondo claro",
    tone: "var(--l-skin-1)",
    items: [
      ["Consulta dermatológica", "Diagnóstico y tratamiento de la piel, el pelo y las uñas."],
      ["Dermatoscopía", "Estudio de lunares y lesiones con lupa de alta definición."],
      ["Mapeo corporal de lunares", "Registro completo para detectar a tiempo cualquier cambio."],
      ["Manchas y acné", "Tratamientos indicados por un dermatólogo."],
    ],
  },
  {
    title: "Estética facial",
    image: "/landing/estetica-facial.jpg",
    alt: "Rostro de mujer con piel luminosa",
    tone: "var(--l-skin-2)",
    items: [
      ["Diagnóstico facial VISIA", "Analiza la piel en profundidad: lo que no se ve a simple vista."],
      ["Toxina botulínica", "Suaviza líneas de expresión con resultados naturales."],
      ["Ácido hialurónico", "Hidratación y volumen donde hace falta."],
      ["Skinvive", "Mejora la calidad y el brillo de la piel desde adentro."],
    ],
  },
  {
    title: "Láser y aparatología",
    image: "/landing/laser-equipo.jpg",
    alt: "Equipo de láser durante un tratamiento",
    tone: "var(--l-skin-3)",
    items: [
      ["Láser Vectus", "Depilación definitiva sin gel, más cómoda y rápida."],
      ["Revlite", "Tratamiento de manchas desde adentro de la piel."],
      ["Láser fraccionado no ablativo", "Textura y luminosidad, sin tiempo de recuperación."],
      ["YouLaser MT y Viora", "Firmeza en rostro, cuello y escote."],
    ],
  },
] as const;

export function Services() {
  return (
    <section id="servicios" tabIndex={-1} aria-labelledby="servicios-t" className={`${container} flex min-h-svh flex-col justify-center py-24`}>
      <div className="mb-16 grid gap-6 lg:grid-cols-12 lg:items-end">
        <Reveal className="lg:col-span-7">
          <h2 id="servicios-t" className="font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.9]">Lo que hacemos</h2>
        </Reveal>
        <p className="text-lg text-[var(--l-ink-2)] lg:col-span-4 lg:col-start-9">
          Tres áreas, un mismo criterio: primero el diagnóstico médico, después el tratamiento justo para tu piel.
        </p>
      </div>

      <ul className="grid gap-6 lg:grid-cols-3">
        {FAMILIES.map((family, index) => (
          <Reveal as="li" key={family.title} delay={index * 0.08}>
            <HoverLift className="h-full">
            <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-[var(--l-paper)] shadow-[0_1px_0_var(--l-line)] transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgb(28_29_31/0.35)]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={family.image}
                  alt={family.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.23,1,.32,1)] group-hover:scale-105"
                />
                <span aria-hidden className="absolute left-5 top-5 size-3 rounded-full ring-4 ring-white/60" style={{ background: family.tone }} />
              </div>
              <div className="flex flex-1 flex-col gap-6 p-7">
                <h3 className="font-display text-4xl">{family.title}</h3>
                <ul className="divide-y divide-[var(--l-line)]">
                  {family.items.map(([name, description]) => (
                    <li key={name} className="py-3 transition-transform duration-300 hover:translate-x-1">
                      <p className="font-medium">{name}</p>
                      <p className="text-sm text-[var(--l-ink-2)]">{description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
            </HoverLift>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ----------------------------------------------------------- Tecnología */

export function Technology() {
  return (
    <section aria-labelledby="tecnologia-t" className="flex min-h-svh flex-col justify-center bg-[var(--l-navy)] py-24 text-white">
      <div className={`${container} grid gap-14 lg:grid-cols-12 lg:items-center`}>
        <Reveal className="lg:col-span-6">
          <div className="relative aspect-[16/11] overflow-hidden rounded-[1.75rem]">
            <video className="absolute inset-0 size-full object-cover" src="/landing/piel-primer-plano.mp4" autoPlay muted loop playsInline aria-hidden />
            <Image src="/landing/serum.jpg" alt="" fill sizes="50vw" className="-z-10 object-cover" />
          </div>
        </Reveal>
        <div className="space-y-8 lg:col-span-5 lg:col-start-8">
          <p className="eyebrow !text-[var(--l-sand)]">Tecnología de precisión</p>
          <h2 id="tecnologia-t" className="font-display text-[clamp(2.6rem,5.5vw,5rem)] leading-[0.95]">
            Ver lo que no se ve a simple vista.
          </h2>
          <p className="text-lg leading-relaxed text-white/75">
            Con el sistema VISIA hacemos un diagnóstico facial avanzado que mide manchas, poros, textura y arrugas. Con esa información,
            el tratamiento se planifica a medida y se puede seguir su evolución en cada control.
          </p>
          <dl className="grid grid-cols-2 gap-6 border-t border-white/15 pt-8">
            <div>
              <dt className="text-sm text-white/60">Diagnóstico</dt>
              <dd className="font-display text-3xl">VISIA</dd>
            </div>
            <div>
              <dt className="text-sm text-white/60">Láseres</dt>
              <dd className="font-display text-3xl">Vectus · Revlite</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Equipo */

const TEAM = [
  {
    id: "bilbao",
    name: "Dr. Fernando Bilbao",
    role: "Dermatología clínica",
    text: "Dermatólogo. Dermatoscopía y control de lunares. Participa de congresos internacionales, como el 78° Congreso Brasileño de Dermatología.",
    tone: "from-[var(--l-skin-1)] to-[var(--l-sand-soft)]",
  },
  {
    id: "bourdichon",
    name: "Dra. Mercedes Bourdichon",
    role: "Medicina estética",
    text: "Medicina estética facial y corporal: toxina botulínica, ácido hialurónico, Skinvive y aparatología.",
    tone: "from-[var(--l-skin-2)] to-[var(--l-skin-1)]",
  },
] as const;

export function Team() {
  return (
    <section id="equipo" tabIndex={-1} aria-labelledby="equipo-t" className={`${container} flex min-h-svh flex-col justify-center py-24`}>
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <Reveal>
          <h2 id="equipo-t" className="font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.9]">El equipo</h2>
        </Reveal>
        <p className="max-w-md text-lg text-[var(--l-ink-2)]">Médicos que te atienden personalmente, de la primera consulta al control.</p>
      </div>
      <ul className="grid gap-6 md:grid-cols-2">
        {TEAM.map((member, index) => (
          <Reveal as="li" key={member.id} delay={index * 0.1}>
            <HoverLift className="h-full">
            <article className={`group relative flex h-full min-h-[26rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br ${member.tone} p-8 transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgb(28_29_31/0.35)] sm:p-10`}>
              <WaveField
                className="absolute inset-y-0 right-0 h-full w-3/4 text-white/60 transition-transform duration-[1.4s] ease-[cubic-bezier(.23,1,.32,1)] group-hover:-translate-y-3"
                strokeWidth={1}
              />
              <p className="eyebrow relative !text-[var(--l-ink)]/70">{member.role}</p>
              <div className="relative max-w-md space-y-5">
                <h3 className="font-display text-5xl leading-none sm:text-6xl">{member.name}</h3>
                <p className="text-[var(--l-ink)]/80">{member.text}</p>
                <Link
                  href={`/reservar?profesional=${member.id}`}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--l-ink)] px-6 text-sm font-medium text-white transition-transform active:scale-[0.97]"
                >
                  Reservar con {member.name.split(" ")[0]} {member.name.split(" ").at(-1)}
                  <ArrowUpRight aria-hidden className="size-4" />
                </Link>
              </div>
            </article>
            </HoverLift>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------- Cómo reservar */

const STEPS = [
  ["Elegí con quién", "Buscá por profesional o por tratamiento."],
  ["Elegí el horario", "Ves todos los turnos libres, a cualquier hora del día."],
  ["Confirmá con tu DNI", "Si es tu primera vez, te registrás en el mismo paso."],
] as const;

export function BookingSteps() {
  return (
    <section id="reservar" tabIndex={-1} aria-labelledby="reservar-t" className="flex min-h-svh flex-col justify-center bg-[var(--l-pearl)] py-24">
      <div className={`${container} grid gap-16 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-6">
          <p className="eyebrow mb-6">Turnos online, las 24 horas</p>
          <h2 id="reservar-t" className="font-display text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.92]">
            Tu turno en tres pasos, desde el celular.
          </h2>
          <ol className="mt-12 space-y-2">
            {STEPS.map(([title, text], index) => (
              <Reveal as="li" key={title} delay={index * 0.08}>
                <div className="flex gap-6 border-t border-[var(--l-line)] py-6">
                  <span className="font-display text-5xl leading-none text-[var(--l-taupe)]">{index + 1}</span>
                  <div>
                    <p className="text-xl font-medium">{title}</p>
                    <p className="text-[var(--l-ink-2)]">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
          <p className="mt-6 flex items-center gap-2 text-sm text-[var(--l-ink-2)]">
            <MessageCircle aria-hidden className="size-4" />
            Te confirmamos por WhatsApp y te recordamos el turno el día anterior.
          </p>
        </div>

        <Reveal className="lg:col-span-5 lg:col-start-8">
          <BookingDemo />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------- Coberturas y FAQ */

const PLANS = ["OSDE", "Omint", "Swiss Medical", "Particular"];

const FAQ = [
  ["¿Cómo me preparo para el mapeo de lunares?", "Vení sin cremas ni maquillaje en el cuerpo. Si tenés estudios anteriores, traelos para comparar la evolución."],
  ["¿Atienden a menores?", "La consulta de dermatología clínica con el Dr. Bilbao es para mayores de 18 años. Para chicos, en Consultorios de la Recta hay pediatría y otras especialidades."],
  ["¿Cómo reprogramo o cancelo un turno?", "Respondé el recordatorio de WhatsApp con un toque, o escribinos. El lugar se le ofrece a otra persona que lo está esperando."],
  ["¿Qué medios de pago aceptan?", "Efectivo o transferencia. Los tratamientos estéticos se presupuestan en la consulta."],
] as const;

export function CoverageFaq() {
  return (
    <section id="coberturas" tabIndex={-1} aria-labelledby="coberturas-t" className={`${container} grid min-h-svh content-center gap-16 py-24 lg:grid-cols-12`}>
      <div className="space-y-8 lg:col-span-5">
        <h2 id="coberturas-t" className="font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.92]">Coberturas y pagos</h2>
        <ul className="flex flex-wrap gap-2">
          {PLANS.map((plan) => (
            <li key={plan} className="rounded-full border border-[var(--l-line)] bg-[var(--l-paper)] px-5 py-2.5 text-sm font-medium transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--l-taupe)]">
              {plan}
            </li>
          ))}
        </ul>
        <p className="flex items-start gap-2 text-[var(--l-ink-2)]">
          <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-[var(--l-taupe)]" />
          Coberturas de dermatología clínica con el Dr. Bilbao. Pagos en efectivo o transferencia.
        </p>
        <p className="flex items-start gap-2 text-[var(--l-ink-2)]">
          <Clock3 aria-hidden className="mt-0.5 size-5 shrink-0 text-[var(--l-taupe)]" />
          Turnos online las 24 horas. Atención en Consultorios de la Recta, Córdoba.
        </p>
      </div>
      <div className="lg:col-span-6 lg:col-start-7">
        <h3 className="eyebrow mb-6">Preguntas frecuentes</h3>
        <Faq items={FAQ} />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- CTA y pie */

export function FinalCta() {
  return (
    <section aria-labelledby="cta-t" className="relative isolate flex min-h-[78svh] flex-col justify-center overflow-hidden bg-[var(--l-ink)] py-28 text-white">
      <WaveField className="absolute inset-y-0 right-0 -z-10 h-full w-full text-[var(--l-sand)] opacity-30 lg:w-[70%]" strokeWidth={1.1} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-[var(--l-ink)]" />
      <div className={container}>
        <h2 id="cta-t" className="font-display max-w-5xl text-[clamp(3.4rem,10vw,10rem)] leading-[0.88]">
          Tu piel, en buenas manos.
        </h2>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/reservar" className="group inline-flex h-14 items-center gap-3 rounded-full bg-white pl-7 pr-2 text-base font-medium text-[var(--l-ink)] transition-transform active:scale-[0.97]">
            Reservar turno
            <span className="grid size-10 place-items-center rounded-full bg-[var(--l-ink)] text-white transition-transform duration-300 group-hover:translate-x-1">
              <ArrowRight aria-hidden className="size-5" />
            </span>
          </Link>
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="inline-flex h-14 items-center gap-2 rounded-full border border-white/25 px-6 text-base transition-colors hover:bg-white/10">
            <MessageCircle aria-hidden className="size-5" />
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="bg-[var(--l-ink)] pb-10 text-white/70">
      <div className={`${container} grid gap-8 border-t border-white/10 pt-10 text-sm sm:grid-cols-2 lg:grid-cols-4`}>
        <div className="space-y-2">
          <p className="text-[0.78rem] font-medium uppercase tracking-[0.28em] text-white">Bilbao + Bourdichon</p>
          <p>Dermatología y estética</p>
        </div>
        <div className="space-y-2">
          <p className="text-white">Dónde estamos</p>
          <p>Consultorios de la Recta · Córdoba</p>
        </div>
        <div className="space-y-2">
          <p className="text-white">Contacto</p>
          <p><a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="hover:text-white">WhatsApp</a> · <a href="https://www.instagram.com/bilbao.bourdichon" target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a></p>
        </div>
        <div className="space-y-2">
          <p className="text-white">Equipo del centro</p>
          <p><Link href="/login" className="hover:text-white">Ingresar al panel</Link></p>
        </div>
        <p className="text-xs text-white/50 sm:col-span-2 lg:col-span-4">
          Tus datos de salud se tratan según la Ley 25.326 de Protección de Datos Personales. Imágenes ilustrativas.
        </p>
      </div>
    </footer>
  );
}
