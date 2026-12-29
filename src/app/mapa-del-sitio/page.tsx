import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio`,
  description: `Índice HTML completo de todas las páginas, categorías, calculadora y artículos publicados activos de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Índice HTML Rastreado · {published.length} Artículos Activos
          </span>
          <h1
            className="mt-4 font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(34px, 5vw, 62px)", lineHeight: 0.94 }}
          >
            Mapa del sitio de {SITE_DOMAIN}.
          </h1>
          <p className="mt-3 text-base text-[#ece0d8]/80">
            Acceso directo a la portada, la calculadora interactiva de costo por taza, las 8
            categorías especializadas, las páginas legales y todas las guías publicadas activas.
          </p>
        </header>

        <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-6 sm:p-8">
          <h2 className="ravel-h text-2xl sm:text-3xl">Páginas principales y legales.</h2>
          <ul className="mt-4 grid gap-2 text-sm font-bold sm:grid-cols-2 md:grid-cols-3">
            <li><Link href="/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Inicio ({SITE_DOMAIN})</Link></li>
            <li><Link href="/calculadora-matcha/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Calculadora de Costo por Taza</Link></li>
            <li><Link href="/guias/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Todas las Guías y Comparativas</Link></li>
            <li><Link href="/carlos-eden-lingan-borja/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Propietario: Carlos Eden Lingan Borja</Link></li>
            <li><Link href="/sobre-nosotros/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Sobre Nosotros y Metodología</Link></li>
            <li><Link href="/aviso-afiliados-amazon/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Aviso de Afiliados de Amazon</Link></li>
            <li><Link href="/politica-de-privacidad/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Política de Privacidad</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Términos y Condiciones</Link></li>
            <li><Link href="/aviso-legal/" className="text-[#0a2a9c] underline hover:text-[#c8101a]">Aviso Legal y Contacto</Link></li>
          </ul>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((cluster) => {
            const items = published.filter((a) => a.cluster === cluster.id);
            return (
              <div
                key={cluster.id}
                className="rounded-3xl border border-[#100d0c]/15 bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
                    <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                      {cluster.name}
                    </Link>
                  </h2>
                  <span className="font-mono text-xs font-bold text-[#1f7a3f]">
                    {items.length} publicados
                  </span>
                </div>
                <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  {items.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/${a.slug}/`}
                        className="text-[#100d0c]/85 underline decoration-[#100d0c]/20 underline-offset-2 hover:text-[#c8101a] hover:decoration-[#c8101a]"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
