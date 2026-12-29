import type { Metadata } from "next";
import Link from "next/link";
import MatchaCostCalculator from "@/components/MatchaCostCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Costo por Taza y Duración de Té Matcha`,
  description:
    "Calcula cuántas tazas rinde tu lata o bolsa de té matcha (20g, 30g, 40g, 80g, 100g, 250g), el costo real por taza, el ahorro mensual frente a cafetería y el riesgo de oxidación.",
  alternates: { canonical: `${SITE_URL}/calculadora-matcha/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/calculadora-matcha/`,
    title: `Calculadora de Costo por Taza y Duración de Matcha | ${SITE_DOMAIN}`,
    description:
      "Ajusta el gramaje del envase, precio y dosis por taza (1.5g a 6g) para conocer el costo exacto, duración en días y frescura óptima.",
  },
};

export default function CalculadoraMatchaPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);

  return (
    <div className="pt-20">
      <MatchaCostCalculator publishedSlugs={publishedSlugs} compactHeader />

      <section className="bg-[#ece0d8] py-16">
        <div className="wrap max-w-4xl space-y-6">
          <h2 className="ravel-h text-3xl sm:text-4xl">
            Cómo interpretar el rendimiento y la oxidación de tu lata.
          </h2>
          <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
            Al comprar té matcha en Amazon es habitual comparar únicamente el precio total del
            paquete, sin calcular el precio por ración de 2 gramos ni cuánto tiempo permanecerá el
            envase abierto. Una lata ceremonial de 30 g de primera cosecha a 20 € cuesta alrededor
            de 1,33 € por taza preparada en casa —menos de una tercera parte de un matcha latte de
            cafetería— y se consume fresca en apenas 15 días.
          </p>
          <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
            Si compras bolsas grandes de 100 g o 250 g pero solo tomas una taza suave de 1,5 g cada
            dos días, el polvo pasará más de 4 meses expuesto al oxígeno tras cada apertura,
            perdiendo su color verde jade y su dulzor umami. Para esos casos conviene elegir formatos
            de 30–40 g o conservar el exceso en botes herméticos al vacío opacos.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/categoria/matcha-ceremonial-origenes/" className="btn">
              Ver Matchas Ceremoniales
            </Link>
            <Link href="/categoria/temperatura-conservacion-matcha/" className="more">
              Guías de conservación y básculas →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
