import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad`,
  description: `Política de privacidad, cookies, analítica, Google AdSense y chat en línea de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1
            className="font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(32px, 5vw, 58px)", lineHeight: 0.94 }}
          >
            Política de Privacidad.
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <p>
            El presente sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="text-2xl font-black text-[#100d0c]">1. Datos que recopilamos</h2>
          <p>
            {SITE_DOMAIN} no requiere registro de usuario para leer nuestras guías ni para usar la
            calculadora de costo por taza. Únicamente se tratan datos técnicos mínimos cuando:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              Guardas tu preferencia de tienda Amazon (España o USA/Latam) en el almacenamiento local
              de tu navegador (<code>localStorage</code>).
            </li>
            <li>
              Utilizas el chat asistente en línea: se almacena un identificador anónimo de sesión y
              los mensajes enviados para responder a tu consulta y mejorar la calidad de las
              respuestas.
            </li>
            <li>
              Haces clic en un enlace saliente hacia Amazon: se registra de forma agregada y anónima
              la página de origen y la URL de destino para estadísticas internas de rendimiento.
            </li>
          </ul>

          <h2 className="text-2xl font-black text-[#100d0c]">
            2. Publicidad (Google AdSense) y Afiliación
          </h2>
          <p>
            Este sitio utiliza Google AdSense para mostrar anuncios relevantes. Google y sus socios
            pueden emplear cookies para mostrar anuncios basados en visitas anteriores del usuario a
            este u otros sitios web. Puedes gestionar o desactivar la publicidad personalizada en la
            configuración de anuncios de Google. Asimismo, los enlaces a Amazon España y Amazon.com
            utilizan cookies propias de Amazon tras abandonar nuestro sitio.
          </p>

          <h2 className="text-2xl font-black text-[#100d0c]">3. Derechos del usuario</h2>
          <p>
            Puedes solicitar el acceso, rectificación o eliminación de cualquier comunicación
            enviada escribiendo directamente a{" "}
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
