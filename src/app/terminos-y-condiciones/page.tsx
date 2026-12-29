import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones`,
  description: `Condiciones de uso, propiedad intelectual y exención de responsabilidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1
            className="font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(32px, 5vw, 58px)", lineHeight: 0.94 }}
          >
            Términos y Condiciones de Uso.
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <p>
            El acceso y navegación por <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address} · {LEGAL_OWNER.email}), implica la aceptación de los presentes
            términos y condiciones.
          </p>
          <h2 className="text-2xl font-black text-[#100d0c]">1. Carácter informativo</h2>
          <p>
            Los textos, recetas, cálculos de costo por taza, análisis de productos y guías de salud
            o nutrición relacionados con el té matcha tienen carácter estrictamente informativo y
            divulgativo. En ningún caso sustituyen el consejo de un médico, nutricionista o
            profesional sanitario, especialmente durante embarazo, lactancia, anemia o tratamientos
            médicos específicos.
          </p>
          <h2 className="text-2xl font-black text-[#100d0c]">2. Propiedad intelectual</h2>
          <p>
            Todos los contenidos, estructuras editoriales, código fuente, calculadora interactiva y
            recursos gráficos de {SITE_DOMAIN} pertenecen a {LEGAL_OWNER.name}. Queda prohibida su
            reproducción total o parcial con fines comerciales sin autorización previa por escrito.
            Las marcas comerciales citadas (como Ippodo, Matcha &amp; CO, Jade Leaf, Naoki, Encha,
            Amazon, entre otras) pertenecen a sus respectivos propietarios.
          </p>
          <h2 className="text-2xl font-black text-[#100d0c]">3. Enlaces de terceros</h2>
          <p>
            {SITE_DOMAIN} no vende productos directamente ni gestiona pedidos o devoluciones. Las
            compras realizadas a través de enlaces de afiliado se formalizan directamente con Amazon
            bajo sus propias condiciones de venta y garantía.
          </p>
        </div>
      </div>
    </section>
  );
}
