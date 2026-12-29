import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}) — Propietario y Fundador`,
  description: `Perfil oficial y declaración de titularidad de ${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}), fundador y responsable editorial de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    title: `${LEGAL_OWNER.name} — Propietario de ${SITE_DOMAIN}`,
    description: `Responsable editorial y fundador de ${SITE_DOMAIN}, guía independiente especializada en té matcha japonés, variedades, preparación y consumo.`,
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: LEGAL_OWNER.shortName,
      email: `mailto:${LEGAL_OWNER.email}`,
      homeLocation: {
        "@type": "Place",
        name: LEGAL_OWNER.address,
      },
      url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      sameAs: [LEGAL_OWNER.officialSite],
      worksFor: {
        "@type": "Organization",
        name: SITE_DOMAIN,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
        <div className="wrap max-w-4xl space-y-10">
          <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Propietario Legal y Responsable Editorial
            </span>
            <h1
              className="mt-5 font-black tracking-[-0.05em] text-white"
              style={{ fontSize: "clamp(34px, 5.2vw, 62px)", lineHeight: 0.94 }}
            >
              {LEGAL_OWNER.name}.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/82">
              Fundador, propietario legal y responsable editorial de <strong>{SITE_DOMAIN}</strong>,
              con domicilio en {LEGAL_OWNER.address}. Esta página acredita con total claridad y
              transparencia editorial la titularidad, autoría y propósito del proyecto ante nuestros
              lectores, Google AdSense y el Programa de Afiliados de Amazon.
            </p>
          </header>

          <div className="space-y-8 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 shadow-sm sm:p-10">
            <section className="space-y-4">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Por qué creé {SITE_DOMAIN}: la visión editorial de Charlie Lingan.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Elegir un buen té matcha japonés hoy puede resultar confuso: etiquetas que anuncian
                “grado ceremonial” sin indicar la cosecha ni la región de origen, polvos oxidados de
                sabor amargo, dudas sobre si invertir en un batidor de bambú chasen de 100 puntas o
                en un espumador eléctrico, y poca claridad sobre cuánto cuesta realmente cada taza
                preparada en casa. Creé <strong>{SITE_DOMAIN}</strong> con el propósito auténtico de
                ayudar a los lectores hispanohablantes a resolver todas sus dudas sobre variedades,
                preparación a 75–80 °C, conservación y consumo diario, y a tomar mejores decisiones
                de compra mediante guías claras y comparativas honestas.
              </p>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Junto al análisis técnico de marcas reales de Japón y utensilios en Amazon —como
                Ippodo, Matcha &amp; CO, NaturaleBio, Naoki, Jade Leaf, Encha, Artcome, Buucup,
                Subminimal NanoFoamer y Fellow—, hemos construido nuestra{" "}
                <Link href="/calculadora-matcha/" className="font-bold text-[#c8101a] underline">
                  Calculadora de Costo por Taza y Duración
                </Link>{" "}
                para que cualquier persona sepa al instante cuántas raciones rinde su lata y cuándo
                conviene elegir un envase de 30 g frente a una bolsa de 100 g para evitar la
                oxidación.
              </p>
            </section>

            <section className="space-y-4 border-t border-[#100d0c]/10 pt-8">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Trayectoria y respaldo empresarial.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Mi labor como emprendedor digital y editor independiente se apoya en años de
                experiencia creando marcas, operaciones comerciales y proyectos de divulgación
                práctica. Como referencia profesional, he impulsado y liderado iniciativas como{" "}
                <strong>You Minox</strong>, <strong>Venzzio</strong> y <strong>Proflimsa</strong>,
                trasladando a cada publicación web el mismo nivel de rigor editorial, claridad
                técnica y transparencia con el usuario.
              </p>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Si deseas conocer más sobre mi trayectoria, mis publicaciones o mis proyectos
                actuales, puedes visitar mi sitio web oficial en{" "}
                <a
                  href="https://charlielingan.com"
                  className="font-black text-[#c8101a] underline decoration-2 underline-offset-4 hover:text-[#100d0c]"
                >
                  charlielingan.com
                </a>
                .
              </p>
            </section>

            <section className="space-y-4 border-t border-[#100d0c]/10 pt-8">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Contacto directo y atención a los lectores.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Si tienes alguna duda sobre cómo preparar tu té matcha, necesitas ayuda para elegir
                entre dos marcas o utensilios, o deseas comunicarte directamente conmigo por
                cualquier consulta editorial o legal sobre {SITE_DOMAIN}, puedes escribirme al
                correo{" "}
                <a
                  href={`mailto:${LEGAL_OWNER.email}`}
                  className="font-black text-[#0a2a9c] underline underline-offset-4 hover:text-[#c8101a]"
                >
                  {LEGAL_OWNER.email}
                </a>
                .
              </p>

              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Titular Legal
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.name}</p>
                </div>
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Domicilio
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.address}</p>
                </div>
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Correo Directo
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.email}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
