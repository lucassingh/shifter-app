"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import {
    animate,
    cubicBezier,
    motion,
    useMotionValue,
    useScroll,
    useTransform,
    type MotionValue,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useIntroLista } from "./intro";
import { EASE, EASE_CORTINA, Titular, useMovimientoReducido } from "./motion";
import Magnet from "./react-bits/Magnet";

type Props = {
    nombre: string;
    ciudad: string;
    titulo: string;
    bajada: string;
    sacarTurno: string;
    portada: { src: string; alt: string };
    totales: { profesionales: number; especialidades: number; coberturas: number };
};

const suave = cubicBezier(0.65, 0, 0.35, 1);
const entre0y1 = (valor: number) => Math.min(1, Math.max(0, valor));

const ESCRITORIO = "(min-width: 1024px)";
function suscribirEscritorio(avisar: () => void) {
    const consulta = window.matchMedia(ESCRITORIO);
    consulta.addEventListener("change", avisar);
    return () => consulta.removeEventListener("change", avisar);
}

/**
 * "Tus profesionales de siempre, ahora con turno online." → dos líneas
 * gigantes parejas con lo que va antes de la coma, y el resto abajo.
 */
function partirTitulo(titulo: string) {
    const coma = titulo.indexOf(", ");
    const principal = coma > 0 ? titulo.slice(0, coma + 1) : titulo;
    const resto = coma > 0 ? titulo.slice(coma + 2) : "";
    const palabras = principal.split(" ");
    let corte = 1;
    let diferencia = Infinity;
    for (let index = 1; index < palabras.length; index++) {
        const izquierda = palabras.slice(0, index).join(" ").length;
        const derecha = palabras.slice(index).join(" ").length;
        if (Math.abs(izquierda - derecha) < diferencia) {
            diferencia = Math.abs(izquierda - derecha);
            corte = index;
        }
    }
    return { lineas: [palabras.slice(0, corte).join(" "), palabras.slice(corte).join(" ")], resto };
}

/** Cifra que cuenta de 0 a su valor a medida que avanza `progreso` (0 → 1). */
function Cuenta({ valor, progreso, sufijo = "" }: { valor: number; progreso: MotionValue<number>; sufijo?: string }) {
    const texto = useTransform(progreso, (avance) => `${Math.round(avance * valor)}${sufijo}`);
    return (
        <>
            <span className="sr-only">
                {valor}
                {sufijo}
            </span>
            <motion.span aria-hidden>{texto}</motion.span>
        </>
    );
}

/**
 * Portada del centro. El titular gigante deja una ranura entre sus dos
 * partes: la recta. Nace como una línea al terminar el loader y, al
 * scrollear, se abre hasta ocupar toda la pantalla con la foto del centro.
 * En celular (y con "reducir movimiento") la foto va como una banda fija.
 */
export function PortalHero({ nombre, ciudad, titulo, bajada, sacarTurno, portada, totales }: Props) {
    const reduce = useMovimientoReducido();
    const listo = useIntroLista();
    const escritorio = useSyncExternalStore(suscribirEscritorio, () => window.matchMedia(ESCRITORIO).matches, () => false);
    const fijar = !reduce; // en lg, la escena queda fija mientras se abre la recta
    const animarScroll = fijar && escritorio;
    const { lineas, resto } = partirTitulo(titulo);

    const pista = useRef<HTMLElement>(null);
    const escena = useRef<HTMLDivElement>(null);
    const ranura = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({ target: pista, offset: ["start start", "end end"] });
    const abre = useTransform(scrollYProgress, [0, 0.45], [0, 1], { ease: suave });
    const fotoEscala = useTransform(scrollYProgress, [0, 0.5], [1.32, 1]);
    const velo = useTransform(scrollYProgress, [0.2, 0.48], [0, 1]);
    const textoOpacidad = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const tituloY = useTransform(scrollYProgress, [0, 0.3], ["0vh", "-16vh"]);
    const pieY = useTransform(scrollYProgress, [0, 0.3], ["0vh", "16vh"]);
    const sobreOpacidad = useTransform(scrollYProgress, [0.44, 0.6], [0, 1]);
    const sobreY = useTransform(scrollYProgress, [0.44, 0.62], [56, 0]);
    const cuenta = useTransform(scrollYProgress, [0.46, 0.74], [0, 1]);
    const pistaOpacidad = useTransform(scrollYProgress, [0, 0.05], [1, 0]);

    // Dónde está la ranura dentro de la escena (en px). "medido" vale 1 cuando ya se midió.
    const arriba = useMotionValue(0);
    const derecha = useMotionValue(0);
    const abajo = useMotionValue(0);
    const izquierda = useMotionValue(0);
    const alto = useMotionValue(0);
    const ancho = useMotionValue(0);
    const medido = useMotionValue(0);
    useEffect(() => {
        const caja = escena.current;
        const hueco = ranura.current;
        if (!caja || !hueco) return;
        const medir = () => {
            const c = caja.getBoundingClientRect();
            const r = hueco.getBoundingClientRect();
            arriba.set(r.top - c.top);
            derecha.set(c.right - r.right);
            abajo.set(c.bottom - r.bottom);
            izquierda.set(r.left - c.left);
            alto.set(r.height);
            ancho.set(r.width);
            medido.set(1);
        };
        medir();
        const observador = new ResizeObserver(medir);
        observador.observe(caja);
        observador.observe(hueco);
        return () => observador.disconnect();
    }, [arriba, derecha, abajo, izquierda, alto, ancho, medido]);

    // Entrada: una línea que se dibuja a lo ancho y después se abre en ranura.
    const entrada = useMotionValue(0);
    useEffect(() => {
        if (!listo) return;
        const control = animate(entrada, 1, { duration: 1.7, ease: EASE, delay: 0.3 });
        return () => control.stop();
    }, [listo, entrada]);

    const recorte = useTransform(
        [abre, entrada, arriba, derecha, abajo, izquierda, alto, ancho, medido],
        ([t, e, a, d, b, i, h, w, m]: number[]) => {
            if (!m) return "inset(50% 50% 50% 50%)";
            const largo = suave(entre0y1(e / 0.55));
            const apertura = suave(entre0y1((e - 0.42) / 0.58));
            const cierreH = (w / 2) * (1 - largo);
            const cierreV = Math.max(0, h / 2 - 1) * (1 - apertura);
            const k = 1 - t;
            return `inset(${(a + cierreV) * k}px ${(d + cierreH) * k}px ${(b + cierreV) * k}px ${(i + cierreH) * k}px round ${(h / 2) * k}px)`;
        },
    );

    // Banda de celular: parallax suave de la foto dentro de la banda.
    const { scrollYProgress: bandaProgreso } = useScroll({ target: ranura, offset: ["start end", "end start"] });
    const bandaY = useTransform(bandaProgreso, [0, 1], ["-8%", "8%"]);

    const datos = [
        { valor: totales.profesionales, label: "profesionales" },
        { valor: totales.coberturas, label: "coberturas" },
        { valor: 24, sufijo: " h", label: "para sacar turno online" },
    ];

    return (
        <section
            ref={pista}
            id="inicio"
            tabIndex={-1}
            aria-labelledby="hero-titulo"
            className={`relative isolate -mt-[72px] outline-none ${fijar ? "lg:h-[260vh]" : ""}`}
        >
            <div
                ref={escena}
                className={`relative overflow-hidden ${fijar ? "lg:sticky lg:top-0 lg:h-dvh lg:min-h-[640px]" : ""}`}
            >
                {/* Fondo: el tinte del centro, con una luz arriba a la derecha. */}
                <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--centro-tint)_0%,#f5fbf8_55%,#ffffff_100%)]" />
                <div aria-hidden className="absolute -right-[15%] -top-[35%] -z-10 aspect-square w-[70vw] max-w-[1000px] rounded-full bg-[radial-gradient(closest-side,rgb(44_196_160/0.24),transparent)]" />

                {/* La foto que se abre desde la ranura (solo escritorio). */}
                {fijar && (
                    <motion.div className="absolute inset-0 z-0 hidden lg:block" style={{ clipPath: recorte }}>
                        <motion.div className="absolute inset-0" style={{ scale: fotoEscala }}>
                            <Image src={portada.src} alt={portada.alt} fill preload sizes="100vw" className="object-cover" />
                        </motion.div>
                        {/* Tinte del centro al 12 % y velo para leer en blanco (manual: velo al 55–70 %). */}
                        <div aria-hidden className="absolute inset-0 bg-centro opacity-[0.12] mix-blend-multiply" />
                        <motion.div
                            aria-hidden
                            style={{ opacity: velo }}
                            className="absolute inset-0 bg-[linear-gradient(180deg,rgb(4_24_19/0.35)_0%,rgb(4_24_19/0.45)_45%,rgb(4_24_19/0.78)_100%)]"
                        />
                        <motion.div style={{ opacity: sobreOpacidad, y: sobreY }} className="absolute inset-x-0 bottom-0">
                            <div className="mx-auto max-w-[1240px] px-8 pb-[9vh] text-white">
                                <p className="max-w-[15ch] font-display text-[clamp(2.6rem,5.4vw,5.4rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
                                    {totales.especialidades} especialidades en un mismo lugar.
                                </p>
                                <dl className="mt-10 grid max-w-[900px] grid-cols-3 gap-8 border-t border-white/25 pt-6">
                                    {datos.map((dato) => (
                                        <div key={dato.label} className="flex flex-col-reverse">
                                            <dt className="mt-2 text-[15px] text-white/75">{dato.label}</dt>
                                            <dd className="font-display text-[clamp(2.2rem,3.6vw,3.4rem)] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
                                                <Cuenta valor={dato.valor} progreso={cuenta} sufijo={dato.sufijo} />
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {/* Invitación a scrollear: el mouse con la ruedita que baja. Se va apenas empieza el scroll. */}
                {fijar && (
                    <motion.div
                        aria-hidden
                        style={{ opacity: pistaOpacidad }}
                        className="absolute bottom-[2.2vh] left-1/2 z-20 hidden -translate-x-1/2 lg:block"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={listo ? { opacity: 1, y: 0 } : undefined}
                            transition={{ duration: 0.9, ease: EASE, delay: 1.5 }}
                            className="flex items-center gap-3 text-[13px] font-medium text-centro-ink/75"
                        >
                            <span className="relative block h-[34px] w-[22px] rounded-full border-[1.5px] border-centro-ink/60">
                                <motion.span
                                    className="absolute left-1/2 top-[6px] -ml-px block h-[7px] w-[2px] rounded-full bg-centro"
                                    animate={{ y: [0, 0, 12], opacity: [0, 1, 0] }}
                                    transition={{ duration: 1.8, times: [0, 0.25, 1], ease: "easeIn", repeat: Infinity }}
                                />
                            </span>
                            Deslizá
                        </motion.div>
                    </motion.div>
                )}

                <div className="relative z-10 mx-auto flex max-w-[1240px] flex-col px-5 pb-16 pt-[calc(72px+5vh)] sm:px-8 lg:h-full lg:pb-[9vh] lg:pt-[calc(72px+4vh)]">
                    <motion.div style={animarScroll ? { y: tituloY, opacity: textoOpacidad } : undefined}>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: listo ? 1 : 0 }}
                            transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
                            className="flex flex-wrap items-baseline gap-x-3 text-[15px] text-ns-ink/70"
                        >
                            <span className="font-display font-bold text-centro">Turnos online</span>
                            <span aria-hidden className="h-px w-8 -translate-y-[0.3em] bg-centro-accent" />
                            <span>
                                {nombre}, {ciudad}
                            </span>
                        </motion.p>
                        <Titular
                            as="h1"
                            id="hero-titulo"
                            activo={listo}
                            delay={0.15}
                            lineas={[lineas[0], <span key="2" className="sm:pl-[14%]">{lineas[1]}</span>]}
                            className="mt-[3vh] font-display text-[clamp(2.9rem,min(9.2vw,15.5vh),9.5rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-centro-ink"
                        />
                    </motion.div>

                    {/* La ranura. En escritorio queda vacía y la foto se ve por el recorte; en celular, banda con la foto. */}
                    <div
                        ref={ranura}
                        className={`relative mt-[4vh] w-full ${fijar ? "h-[32vh] lg:h-auto lg:min-h-[84px] lg:max-h-[200px] lg:flex-1" : "h-[32vh] lg:h-[42vh]"}`}
                    >
                        <motion.div
                            initial={{ clipPath: "inset(50% 50% 50% 50% round 999px)" }}
                            animate={listo ? { clipPath: "inset(0% 0% 0% 0% round 28px)" } : undefined}
                            transition={reduce ? { duration: 0 } : { duration: 1.5, ease: EASE_CORTINA, delay: 0.35 }}
                            className={`absolute inset-0 overflow-hidden rounded-[28px] ${fijar ? "lg:hidden" : ""}`}
                        >
                            <motion.div className="absolute -inset-y-[10%] inset-x-0" style={{ y: reduce ? 0 : bandaY }}>
                                <Image src={portada.src} alt={portada.alt} fill preload sizes="(min-width: 1024px) 1200px, 100vw" className="object-cover" />
                            </motion.div>
                            <div aria-hidden className="absolute inset-0 bg-centro opacity-[0.12] mix-blend-multiply" />
                        </motion.div>
                    </div>

                    <motion.div
                        style={animarScroll ? { y: pieY, opacity: textoOpacidad } : undefined}
                        className="mt-[4vh] grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={listo ? { opacity: 1, y: 0 } : undefined}
                            transition={{ duration: 1, ease: EASE, delay: 0.55 }}
                        >
                            {resto && (
                                <p className="font-display text-[clamp(1.7rem,3vw,2.7rem)] font-bold leading-[1.05] tracking-[-0.035em] text-centro-ink">
                                    {resto}
                                </p>
                            )}
                            <p className="mt-4 max-w-[56ch] text-[17px] leading-relaxed text-[#2f5a4f]">{bajada}</p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={listo ? { opacity: 1, y: 0 } : undefined}
                            transition={{ duration: 1, ease: EASE, delay: 0.7 }}
                            className="flex flex-wrap items-center gap-x-8 gap-y-4"
                        >
                            <Magnet padding={70} magnetStrength={3} maxOffset={12}>
                                <Link
                                    href={sacarTurno}
                                    className="group inline-flex h-[60px] items-center gap-3 rounded-2xl bg-centro px-8 font-display text-[17px] font-bold text-white shadow-[0_24px_48px_-20px_rgb(14_122_99/0.65)] transition-[background-color,transform] duration-200 ease-snappy hover:bg-centro-deep active:scale-[0.97]"
                                >
                                    Sacar turno
                                    <ArrowRight aria-hidden className="size-5 transition-transform duration-300 ease-snappy group-hover:translate-x-1" />
                                </Link>
                            </Magnet>
                            <a href="#profesionales" className="group inline-flex items-center gap-2 py-2 text-[16px] font-semibold text-centro-ink">
                                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-snappy group-hover:bg-[length:0%_1.5px] group-hover:bg-right-bottom">
                                    Ver la cartilla
                                </span>
                                <ArrowDown aria-hidden className="size-4 transition-transform duration-300 ease-snappy group-hover:translate-y-0.5" />
                            </a>
                        </motion.div>
                    </motion.div>

                    {/* Cifras en celular (en escritorio aparecen sobre la foto). */}
                    <dl className={`mt-12 grid grid-cols-3 gap-4 border-t border-[#cdeadd] pt-6 ${fijar ? "lg:hidden" : ""}`}>
                        {[
                            { valor: totales.profesionales, label: "profesionales" },
                            { valor: totales.especialidades, label: "especialidades" },
                            { valor: totales.coberturas, label: "coberturas" },
                        ].map((dato) => (
                            <div key={dato.label} className="flex flex-col-reverse">
                                <dt className="mt-1.5 text-[14px] text-[#3f6b5f]">{dato.label}</dt>
                                <dd className="font-display text-[clamp(1.8rem,7vw,2.4rem)] font-extrabold leading-none tracking-[-0.04em] text-centro-ink tabular-nums">
                                    {dato.valor}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
