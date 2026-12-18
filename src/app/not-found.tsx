import Link from "next/link";

/** 404 general: una URL de centro que no existe o no está publicada. */
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[linear-gradient(180deg,#e8effe,#ffffff_70%)] px-6 text-ns-ink [color-scheme:light]">
      <div className="max-w-md text-center">
        {/* lazy: si no, React lo precarga en todas las páginas (también en los portales en marca blanca). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/nodo-salud.svg" alt="Nodo Salud" width={177} height={24} loading="lazy" className="mx-auto h-6 w-auto" />
        <p className="mt-10 font-display text-[clamp(4rem,12vw,7rem)] font-extrabold leading-none tracking-[-0.05em] text-ns-blue">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em]">No encontramos esta página</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-[#55627a]">
          Puede que la dirección esté mal escrita o que el centro todavía no haya publicado su portal.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-xl bg-ns-blue px-6 font-semibold text-white transition-colors hover:bg-ns-blue-deep"
        >
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
