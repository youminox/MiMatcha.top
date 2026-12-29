import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-[#ece0d8] pb-24 pt-36">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
          Error 404
        </span>
        <h1
          className="ravel-h mt-6"
          style={{ fontSize: "clamp(42px, 7vw, 88px)" }}
        >
          Página no encontrada.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#100d0c]/80">
          La guía o comparativa de té matcha que buscas no existe o fue movida. Explora nuestra
          portada, calcula el costo por taza o navega por todas las guías activas.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn">
            Volver a MiMatcha.top
          </Link>
          <Link href="/calculadora-matcha/" className="more">
            Abrir Calculadora de Matcha
          </Link>
        </div>
      </div>
    </section>
  );
}
