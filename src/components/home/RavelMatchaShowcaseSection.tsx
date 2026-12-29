"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelMatchaShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(
          1
        )}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="ritual" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Ceremonial Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="showcase-inner">
        <h2 className="ravel-h" style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}>
          Dos rituales.
          <br />
          Una misma hoja.
        </h2>

        {/* Row 1: Ceremonial Usucha (photo/visual left, copy right) */}
        <article id="ceremonial" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración editorial de cuenco chawan japonés con té matcha ceremonial verde jade, lata de 30 gramos de Uji y batidor de bambú chasen de 100 puntas"
            >
              <rect
                x="44"
                y="84"
                width="512"
                height="432"
                rx="34"
                fill="#f7efe8"
                stroke="#100d0c"
                strokeWidth="5"
              />
              <circle cx="300" cy="296" r="168" fill="none" stroke="#100d0c" strokeOpacity="0.08" strokeWidth="2" />
              <circle cx="300" cy="296" r="122" fill="none" stroke="#1f7a3f" strokeOpacity="0.24" strokeWidth="2" strokeDasharray="8 8" />

              {/* Ceramic Chawan Bowl */}
              <path
                d="M150 285 H450 L424 398 C414 434 368 450 300 450 C232 450 186 434 176 398 Z"
                fill="#100d0c"
              />
              <ellipse cx="300" cy="285" rx="150" ry="34" fill="#1f7a3f" />
              <ellipse cx="300" cy="283" rx="126" ry="22" fill="#2fa356" />
              {/* Foam micro-bubbles */}
              <circle cx="255" cy="282" r="8" fill="#ece0d8" fillOpacity="0.4" />
              <circle cx="332" cy="278" r="6" fill="#ece0d8" fillOpacity="0.35" />

              {/* Bamboo Chasen Whisk */}
              <rect x="282" y="138" width="36" height="46" rx="10" fill="#7a4a00" />
              <line x1="278" y1="184" x2="322" y2="184" stroke="#c8101a" strokeWidth="6" strokeLinecap="round" />
              {[-32, -20, -8, 4, 16, 28].map((dx) => (
                <path
                  key={dx}
                  d={`M ${300 + dx * 0.45} 186 Q ${300 + dx * 1.45} 230 ${300 + dx} 274`}
                  fill="none"
                  stroke="#9a6510"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              ))}

              {/* Spec Pill */}
              <rect x="172" y="462" width="256" height="36" rx="18" fill="#100d0c" />
              <text
                x="300"
                y="485"
                textAnchor="middle"
                fill="#ece0d8"
                fontSize="15"
                fontWeight="900"
                fontFamily="monospace"
              >
                ICHIBANCHA · 2 G · 75 °C
              </text>
            </svg>
          </div>

          <div className="row-copy">
            <h3>El Ceremonial.</h3>
            <p>
              Primera cosecha de primavera de Uji y Kagoshima, molida lentamente en granito para
              beber sola con agua a 75 °C. Umami limpio, color verde jade y cero astringencia en
              latas de Ippodo, Naoki, Matcha &amp; CO y Marukyu Koyamaen.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => scrollToCalculator({ presetId: "ceremonial-30g" })}
                className="btn"
              >
                Calcular lata 30 g
              </button>
              <a href="#analisis-visuales" className="more">
                Ver rankings ceremoniales
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Latte Barista & Kits (copy left, visual right via order: 2 on desktop) */}
        <article id="latte-barista" className="row">
          <div ref={visual2Ref} className="row-visual row-second-visual md:order-2">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración editorial de vaso térmico de doble pared con iced matcha latte en capas, espumador eléctrico barista y cuchara medidora"
            >
              <rect
                x="44"
                y="84"
                width="512"
                height="432"
                rx="34"
                fill="#f7efe8"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Double-wall Iced Matcha Latte Glass */}
              <rect
                x="196"
                y="144"
                width="208"
                height="294"
                rx="30"
                fill="#ffffff"
                stroke="#100d0c"
                strokeWidth="6"
              />
              {/* Oat milk lower layer */}
              <rect x="208" y="256" width="184" height="170" rx="22" fill="#f2e7dc" />
              {/* Ceremonial Matcha top layer */}
              <rect x="208" y="168" width="184" height="96" rx="16" fill="#1f7a3f" />
              {/* Ice cubes */}
              <rect x="236" y="220" width="44" height="44" rx="10" fill="#ffffff" fillOpacity="0.6" stroke="#100d0c" strokeOpacity="0.2" strokeWidth="2" />
              <rect x="314" y="236" width="46" height="46" rx="10" fill="#ffffff" fillOpacity="0.55" stroke="#100d0c" strokeOpacity="0.2" strokeWidth="2" />

              {/* Electric Frother Wand accent */}
              <line x1="454" y1="150" x2="454" y2="392" stroke="#100d0c" strokeWidth="10" strokeLinecap="round" />
              <rect x="434" y="138" width="40" height="92" rx="14" fill="#c8101a" />
              <ellipse cx="454" cy="396" rx="24" ry="8" fill="none" stroke="#0a2a9c" strokeWidth="5" />

              {/* Spec Pill */}
              <rect x="165" y="462" width="270" height="36" rx="18" fill="#0a2a9c" />
              <text
                x="300"
                y="485"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="15"
                fontWeight="900"
                fontFamily="monospace"
              >
                LATTE BARISTA · 3 G · 180 ML
              </text>
            </svg>
          </div>

          <div
            className="row-copy row-second-copy md:order-1"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>El Ritual Barista.</h3>
            <p>
              Matcha grado latte y culinario en bolsas de 80 g y 100 g con cuerpo suficiente para
              brillar sobre leche de avena o hielo, junto a tazones con pico vertedor, tamices
              furui y espumadores de microespuma como Subminimal NanoFoamer y Aeroccino.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => scrollToCalculator({ presetId: "bolsa-100g" })}
                className="btn"
              >
                Calcular bolsa 100 g
              </button>
              <a href="/categoria/espumadores-electricos-matcha/" className="more">
                Ver espumadores y kits
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
