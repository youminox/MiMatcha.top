import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial`,
  description: `Cómo investigamos, evaluamos y comparamos marcas de té matcha japonés, batidores chasen, tazones chawan, espumadores y kits en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#1f7a3f] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1
            className="mt-4 font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(34px, 5vw, 62px)", lineHeight: 0.94 }}
          >
            Sobre {SITE_DOMAIN} y cómo evaluamos cada producto.
          </h1>
        </header>

        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[17px] leading-[1.7] text-[#100d0c]/90">
          <p>
            <strong>{SITE_DOMAIN}</strong> es una publicación independiente en español propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), creada para ofrecer guías técnicas rigurosas sobre el té matcha
            japonés, sus regiones productoras, preparación tradicional y moderna, conservación y
            equipamiento disponible en Amazon España y Amazon USA/Latinoamérica.
          </p>

          <h2 className="ravel-h pt-2 text-3xl">Cómo investigamos y comparamos los productos.</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Trazabilidad y origen real:</strong> Verificamos si el té proviene realmente de
              regiones japonesas reconocidas (Uji en Kioto, Kagoshima, Nishio en Aichi, Yame o
              Shizuoka), el tipo de cosecha (<em>Ichibancha</em> vs cosechas tardías), cultivo en
              sombra (<em>Kabuse</em>) y certificaciones ecológicas (EU Bio / JAS / USDA Organic).
            </li>
            <li>
              <strong>Precio real por taza y frescura:</strong> Contrastamos el gramaje neto (20 g,
              30 g, 40 g, 80 g, 100 g, 250 g), el sellado opaco del envase y el costo por ración de
              2 gramos mediante nuestra{" "}
              <Link href="/calculadora-matcha/" className="font-bold text-[#c8101a] underline">
                Calculadora de Matcha
              </Link>
              .
            </li>
            <li>
              <strong>Utensilios y materiales seguros:</strong> En batidores <em>chasen</em>,
              cuencos <em>chawan</em>, espumadores eléctricos y hervidores evaluamos número de puntas
              de bambú natural sin barnices tóxicos, geometría del fondo del cuenco, RPM reales,
              control de temperatura a 70–80 °C y durabilidad documentada por compradores verificados.
            </li>
            <li>
              <strong>Independencia editorial:</strong> Ninguna marca paga por aparecer en nuestros
              rankings. Nos financiamos de forma transparente mediante enlaces de Amazon Afiliados y
              publicidad contextual, señalando siempre tanto los puntos fuertes como las limitaciones
              reales de cada producto.
            </li>
          </ul>

          <p>
            Si tienes sugerencias o consultas editoriales, puedes escribir directamente a{" "}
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
