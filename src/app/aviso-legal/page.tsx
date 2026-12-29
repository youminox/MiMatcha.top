import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto`,
  description: `Datos identificativos del titular legal y canales de contacto de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1
            className="font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(32px, 5vw, 58px)", lineHeight: 0.94 }}
          >
            Aviso Legal y Contacto.
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <p>
            En cumplimiento del deber de información y transparencia digital, se hace constar que el
            sitio web <strong>{SITE_DOMAIN}</strong> es titularidad de:
          </p>
          <ul className="space-y-2 rounded-2xl bg-[#f5ede7] p-5 text-sm font-bold text-[#100d0c]">
            <li>
              Titular y Propietario Legal:{" "}
              <Link href="/carlos-eden-lingan-borja/" className="underline">
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li>Domicilio: {LEGAL_OWNER.address}</li>
            <li>
              Correo electrónico de contacto:{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#0a2a9c] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
            <li>Dominio web: {SITE_URL}</li>
          </ul>
          <p>
            Para consultas editoriales, solicitudes de corrección, privacidad o comunicaciones
            legales, escribe directamente a{" "}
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
