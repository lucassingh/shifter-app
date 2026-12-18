"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion, useInView, useScroll } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EASE, Reveal, Titular, useMovimientoReducido } from "@/components/portal/motion";
import { cn } from "@/lib/utils";
import { DETALLES, FUNCIONES, type Funcion } from "./datos";
import { GuiaScroll } from "./guia-scroll";
import { MarcoCelular, MarcoNavegador, Rotulo } from "./marca";

const QUIENES = [...new Set(FUNCIONES.map((funcion) => funcion.quien))];
const urlDe = (funcion: Funcion) => `demo.nodosalud.com.ar/dashboard${funcion.imagen.ruta ? `/${funcion.imagen.ruta}` : ""}`;

function BotonNoche({ noche, onCambiar }: { noche: boolean; onCambiar: () => void }) {
  return (
    <button
      type="button"
      onClick={onCambiar}
      aria-pressed={noche}
      className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 font-mono text-[11px] text-ns-ink/65 transition-colors hover:bg-ns-ink/[0.06] hover:text-ns-ink"
    >
      {noche ? <Sun aria-hidden className="size-3.5" /> : <Moon aria-hidden className="size-3.5" />}
      Modo noche
    </button>
  );
}

/** Una función del producto: texto a la izquierda y, en celulares, su captura debajo. */
function Bloque({
  funcion,
  index,
  activa,
  onVer,
  noche,
}: {
  funcion: Funcion;
  index: number;
  activa: boolean;
  onVer: (index: number) => void;
  noche: boolean;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const enFoco = useInView(ref, { margin: "-48% 0px -48% 0px" });
  useEffect(() => {
    if (enFoco) onVer(index);
  }, [enFoco, index, onVer]);

  const src = noche && funcion.imagen.noche ? funcion.imagen.noche : funcion.imagen.src;

  return (
    <li ref={ref} className="flex flex-col justify-center py-14 lg:min-h-[82vh] lg:py-0">
      <div className={cn("transition-opacity duration-500", activa ? "lg:opacity-100" : "lg:opacity-35")}>
        <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em] text-ns-blue">
          <span className="tabular-nums">0{index + 1}</span>
          <span aria-hidden className="h-px w-6 bg-ns-blue/40" />
          {funcion.quien}
        </p>
        <h3 className="mt-4 max-w-[18ch] font-display text-[clamp(1.9rem,2.8vw,2.6rem)] font-extrabold leading-[1.03] tracking-[-0.045em] text-ns-ink">
          {funcion.titulo}
        </h3>
        <p className="mt-4 max-w-[44ch] text-[16.5px] leading-relaxed text-ns-ink/70">{funcion.texto}</p>
        <ul className="mt-7 max-w-[44ch] border-t border-ns-ink/10">
          {funcion.puntos.map((punto) => (
            <li key={punto} className="flex items-center gap-3 border-b border-ns-ink/10 py-3 text-[15px] text-ns-ink/80">
              <span aria-hidden className="size-[7px] shrink-0 rounded-full bg-ns-cyan" />
              {punto}
            </li>
          ))}
        </ul>
      </div>

      {/* En pantallas chicas, cada función con su captura. */}
      <div className="mt-10 lg:hidden">
        {funcion.imagen.formato === "celular" ? (
          <MarcoCelular className="mx-auto w-[min(17rem,72vw)]">
            <Image src={src} alt={funcion.imagen.alt} width={1170} height={2532} sizes="72vw" className="h-auto w-full" />
          </MarcoCelular>
        ) : (
          <MarcoNavegador url={urlDe(funcion)}>
            <Image src={src} alt={funcion.imagen.alt} width={2400} height={1500} sizes="100vw" className="h-auto w-full" />
          </MarcoNavegador>
        )}
        {funcion.extra && (
          <figure className="mt-5">
            <Image
              src={funcion.extra.src}
              alt={funcion.extra.alt}
              width={1600}
              height={1000}
              sizes="100vw"
              className="h-auto w-full rounded-xl border border-ns-ink/10 shadow-[0_30px_60px_-36px_rgb(11_26_58/0.5)]"
            />
            <figcaption className="mt-3 font-mono text-[11.5px] text-ns-ink/60">{funcion.extra.rotulo}</figcaption>
          </figure>
        )}
      </div>
    </li>
  );
}

/**
 * La pantalla que acompaña a las funciones en escritorio: queda fija mientras
 * se baja y cambia de captura según la función que está en foco. Para el
 * paciente, la ventana deja lugar a un celular.
 */
function Pantalla({ activa, noche, onNoche }: { activa: number; noche: boolean; onNoche: () => void }) {
  const funcion = FUNCIONES[activa];
  const celular = funcion.imagen.formato === "celular";
  const paneles = FUNCIONES.filter((item) => item.imagen.formato === "panel");
  const ultimoPanel = celular ? FUNCIONES[activa - 1] : funcion;

  return (
    <div className="relative aspect-[16/10.6] w-full">
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: celular ? 0 : 1, scale: celular ? 0.92 : 1, filter: celular ? "blur(6px)" : "blur(0px)" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <MarcoNavegador
          url={urlDe(ultimoPanel)}
          accion={ultimoPanel.imagen.noche ? <BotonNoche noche={noche} onCambiar={onNoche} /> : undefined}
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-[#f5f8fc]">
            {paneles.map((item) => {
              const visible = item.id === ultimoPanel.id;
              const src = noche && item.imagen.noche ? item.imagen.noche : item.imagen.src;
              const escala = item.imagen.enfoque?.escala ?? 1;
              return (
                <motion.div
                  key={item.id}
                  className="absolute inset-0"
                  style={{ transformOrigin: item.imagen.enfoque?.origen ?? "50% 0%" }}
                  initial={false}
                  animate={{ opacity: visible ? 1 : 0, scale: visible ? escala : escala * 1.025 }}
                  transition={{ duration: 0.65, ease: EASE }}
                >
                  <Image
                    src={src}
                    alt={visible ? item.imagen.alt : ""}
                    fill
                    sizes="(min-width: 1360px) 870px, 64vw"
                    className="object-cover object-top"
                  />
                </motion.div>
              );
            })}
          </div>
        </MarcoNavegador>
      </motion.div>

      <AnimatePresence>
        {funcion.extra && (
          <motion.figure
            key={funcion.id}
            initial={{ opacity: 0, y: 48, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.97 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.12 }}
            className="absolute -bottom-12 -right-6 w-[50%]"
          >
            <div className="overflow-hidden rounded-xl border border-ns-ink/10 bg-white shadow-[0_40px_80px_-30px_rgb(11_26_58/0.55)]">
              <Image src={funcion.extra.src} alt={funcion.extra.alt} width={1600} height={1000} sizes="460px" className="h-auto w-full" />
            </div>
            <figcaption className="mt-3 text-right font-mono text-[11.5px] text-ns-ink/60">{funcion.extra.rotulo}</figcaption>
          </motion.figure>
        )}
      </AnimatePresence>

      <motion.div
        aria-hidden={!celular}
        className="pointer-events-none absolute inset-0 flex justify-center"
        initial={false}
        animate={{ opacity: celular ? 1 : 0, y: celular ? 0 : 60 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <MarcoCelular className="h-full [aspect-ratio:1170/2532]">
          <div className="relative h-full">
            <Image
              src="/producto/paciente-sacar-turno.webp"
              alt={celular ? funcion.imagen.alt : ""}
              fill
              sizes="280px"
              className="object-cover object-top"
            />
          </div>
        </MarcoCelular>
      </motion.div>
    </div>
  );
}

/** 03 · El producto: un panel para cada persona del centro. */
export function NodoProducto() {
  const [activa, setActiva] = useState(0);
  const [noche, setNoche] = useState(false);
  const reduce = useMovimientoReducido();
  const lista = useRef<HTMLOListElement>(null);
  // Recorre las funciones: la última se activa cuando su bloque llega al centro de la pantalla.
  const { scrollYProgress } = useScroll({ target: lista, offset: ["start center", "end center"] });

  return (
    <section id="producto" aria-labelledby="producto-titulo" tabIndex={-1} className="relative bg-[#f5f8fc] outline-none">
      <div className="mx-auto max-w-[1360px] px-5 pt-[clamp(6rem,12vw,10rem)] sm:px-8">
        <Rotulo numero="03">El producto</Rotulo>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <Titular
            id="producto-titulo"
            lineas={["Un panel para cada", "persona del centro."]}
            className="font-display text-[clamp(2.6rem,6.4vw,6.25rem)] font-extrabold leading-[0.94] tracking-[-0.05em] text-ns-ink lg:col-span-9"
          />
          <Reveal className="lg:col-span-3" delay={0.15}>
            <p className="text-[16.5px] leading-relaxed text-ns-ink/70">
              Secretaría, profesionales, dirección y pacientes trabajan sobre la misma agenda. Cada uno ve lo suyo.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 lg:mt-4 lg:grid lg:grid-cols-12 lg:gap-12">
          <ol ref={lista} className="lg:col-span-4">
            {FUNCIONES.map((funcion, index) => (
              <Bloque key={funcion.id} funcion={funcion} index={index} activa={index === activa} onVer={setActiva} noche={noche} />
            ))}
          </ol>
          <div className="hidden lg:col-span-8 lg:block">
            <div className="sticky top-0 flex h-[100svh] flex-col justify-center">
              {!reduce && (
                <GuiaScroll progreso={scrollYProgress} fin={(FUNCIONES.length - 0.6) / FUNCIONES.length} className="absolute bottom-[max(1rem,2.5vh)] left-0">
                  Bajá para ver cada panel
                </GuiaScroll>
              )}
              <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12px] uppercase tracking-[0.16em]" aria-hidden>
                {QUIENES.map((quien) => (
                  <span key={quien} className={cn("transition-colors duration-300", quien === FUNCIONES[activa].quien ? "text-ns-ink" : "text-ns-ink/35")}>
                    {quien}
                    {quien === FUNCIONES[activa].quien && <motion.span layoutId="nodo-funcion" className="mt-1 block h-px bg-ns-blue" />}
                  </span>
                ))}
              </div>
              <Pantalla activa={activa} noche={noche} onNoche={() => setNoche((valor) => !valor)} />
            </div>
          </div>
        </div>

        {/* Lo que no se ve en una captura. */}
        <div className="pb-[clamp(6rem,12vw,10rem)] pt-16 lg:pt-28">
          <Reveal>
            <p className="max-w-[30ch] font-display text-[clamp(1.6rem,2.8vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.035em] text-ns-ink">
              Y lo que no se ve en una captura.
            </p>
          </Reveal>
          <ul className="mt-12 grid gap-px overflow-hidden border-y border-ns-ink/10 bg-ns-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {DETALLES.map((detalle, index) => (
              <li key={detalle.titulo} className="bg-[#f5f8fc]">
                <Reveal delay={(index % 3) * 0.08} className="h-full px-1 py-8 sm:p-9">
                  <h3 className="text-[17px] font-semibold text-ns-ink">{detalle.titulo}</h3>
                  <p className="mt-2 max-w-[34ch] text-[15px] leading-relaxed text-ns-ink/65">{detalle.texto}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
