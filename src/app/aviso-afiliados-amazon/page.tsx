import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon`,
  description: `Declaración de transparencia y cumplimiento del Programa de Afiliados de Amazon en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1
            className="font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(32px, 5vw, 58px)", lineHeight: 0.94 }}
          >
            Aviso de Afiliados de Amazon.
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <p className="rounded-2xl bg-[#f5ede7] p-4 font-bold text-[#100d0c]">
            En calidad de Afiliado de Amazon, {SITE_DOMAIN} (propiedad de {LEGAL_OWNER.name}) obtiene
            ingresos por las compras adscritas que cumplen los requisitos aplicables.
          </p>
          <p>
            {SITE_DOMAIN} participa en el Programa de Afiliados de Amazon EU (Amazon.es,
            identificador <code>charlielingan-21</code>) y en el Programa de Afiliados de Amazon
            Services LLC (Amazon.com, identificador <code>charlielingan-20</code>), programas de
            publicidad para afiliados diseñados para ofrecer a los sitios web un modo de obtener
            comisiones publicitarias mediante enlaces hacia Amazon.
          </p>
          <p>
            Hacer clic en nuestros botones o enlaces hacia Amazon y realizar una compra{" "}
            <strong>no supone ningún coste adicional</strong> para el usuario: el precio del producto
            es exactamente el mismo que si accedieras directamente a Amazon. Todos los enlaces
            comerciales salientes están debidamente etiquetados con{" "}
            <code>rel=&quot;nofollow sponsored&quot;</code> conforme a las directrices de Google.
          </p>
          <p>
            Los precios y la disponibilidad mostrados en nuestras comparativas son orientativos y
            pueden variar en cualquier momento en Amazon. Para dudas o aclaraciones, contacta con{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            en{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
