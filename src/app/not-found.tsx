import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-[#ece0d8] pb-24 pt-32">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
          Error 404 · Fuera de Rango
        </span>
        <h1 className="ravel-h mt-6 text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="mt-5 text-base leading-relaxed text-[#100d0c]/75">
          El análisis o guía de medición láser que buscas ha cambiado de ruta o todavía no está
          disponible. Puedes volver a la portada o abrir nuestro comparador interactivo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn">
            Ir a la portada
          </Link>
          <Link
            href="/comparador-laser/"
            className="inline-flex min-h-[56px] items-center rounded-full border-2 border-[#100d0c] px-8 text-base font-black text-[#100d0c] transition hover:bg-[#100d0c] hover:text-white"
          >
            Abrir Comparador Láser
          </Link>
        </div>
      </div>
    </section>
  );
}
