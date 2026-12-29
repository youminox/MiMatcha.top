"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  MATCHA_PRESETS,
  PREPARATION_MODES,
  type MatchaPresentationPreset,
} from "@/lib/matcha-calculator-data";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { CALCULATOR_PRESET_EVENT } from "@/lib/chat-constants";
import AmazonButton from "@/components/AmazonButton";

interface MatchaCostCalculatorProps {
  publishedSlugs?: string[];
  compactHeader?: boolean;
}

export default function MatchaCostCalculator({
  publishedSlugs = [],
  compactHeader = false,
}: MatchaCostCalculatorProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("ceremonial-30g");
  const [grams, setGrams] = useState<number>(30);
  const [price, setPrice] = useState<number>(19.95);
  const [modeId, setModeId] = useState<string>("usucha-estandar");
  const [doseGrams, setDoseGrams] = useState<number>(2.0);
  const [cupsPerDay, setCupsPerDay] = useState<number>(1);
  const [milkCostPerCup, setMilkCostPerCup] = useState<number>(0);
  const [cafePrice, setCafePrice] = useState<number>(4.8);

  const currencySymbol = region === "ES" ? "€" : "$";

  useEffect(() => {
    const initial = detectUserAmazonRegion();
    setRegion(initial);
    const p = MATCHA_PRESETS.find((x) => x.id === "ceremonial-30g");
    if (p) {
      setPrice(initial === "ES" ? p.priceEUR : p.priceUSD);
      setCafePrice(initial === "ES" ? 4.8 : 5.75);
    }

    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
        const curPreset = MATCHA_PRESETS.find((x) => x.id === selectedPresetId);
        if (curPreset) {
          setPrice(custom.detail === "ES" ? curPreset.priceEUR : curPreset.priceUSD);
        }
        setCafePrice(custom.detail === "ES" ? 4.8 : 5.75);
      }
    };

    const onPresetEvent = (e: Event) => {
      const detail = (e as CustomEvent<{
        grams?: number;
        price?: number;
        doseGrams?: number;
        presetId?: string;
      }>).detail;
      if (detail?.presetId) {
        const found = MATCHA_PRESETS.find((x) => x.id === detail.presetId);
        if (found) applyPreset(found, detectUserAmazonRegion());
      } else {
        if (detail?.grams) setGrams(detail.grams);
        if (detail?.price) setPrice(detail.price);
        if (detail?.doseGrams) setDoseGrams(detail.doseGrams);
      }
    };

    window.addEventListener(REGION_EVENT, onRegion);
    window.addEventListener(CALCULATOR_PRESET_EVENT, onPresetEvent);
    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener(CALCULATOR_PRESET_EVENT, onPresetEvent);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyPreset(preset: MatchaPresentationPreset, activeRegion: AmazonRegion = region) {
    setSelectedPresetId(preset.id);
    setGrams(preset.grams);
    setPrice(activeRegion === "ES" ? preset.priceEUR : preset.priceUSD);
  }

  function applyMode(id: string) {
    setModeId(id);
    const found = PREPARATION_MODES.find((m) => m.id === id);
    if (found) {
      setDoseGrams(found.gramsPerCup);
      setMilkCostPerCup(
        region === "ES" ? found.defaultMilkCostEUR : found.defaultMilkCostUSD
      );
    }
  }

  const calc = useMemo(() => {
    const safeGrams = Math.max(5, grams || 30);
    const safePrice = Math.max(1, price || 1);
    const safeDose = Math.max(0.5, doseGrams || 2);
    const safeCupsDay = Math.max(0.25, cupsPerDay || 1);
    const safeMilk = Math.max(0, milkCostPerCup || 0);
    const safeCafe = Math.max(0.5, cafePrice || 4.8);

    const totalCups = safeGrams / safeDose;
    const matchaCostPerCup = safePrice / totalCups;
    const totalCupCost = matchaCostPerCup + safeMilk;
    const pricePerGram = safePrice / safeGrams;
    const durationDays = totalCups / safeCupsDay;
    const durationWeeks = durationDays / 7;
    const monthlyGrams = safeDose * safeCupsDay * 30;
    const monthlyHomeCost = totalCupCost * safeCupsDay * 30;
    const monthlyCafeCost = safeCafe * safeCupsDay * 30;
    const monthlySavings = Math.max(0, monthlyCafeCost - monthlyHomeCost);
    const annualSavings = monthlySavings * 12;

    let freshnessStatus: "optimal" | "watch" | "risk" = "optimal";
    let freshnessTitle = "Frescura óptima anti-oxidación";
    let freshnessNote =
      "Terminarás el envase en menos de 45 días tras abrirlo: el matcha conserva su color verde jade, aroma dulce y L-teanina sin perder potencia.";

    if (durationDays > 75) {
      freshnessStatus = "risk";
      freshnessTitle = "Riesgo alto de oxidación (envase abierto > 75 días)";
      freshnessNote =
        "Un envase abierto pierde frescura, clorofila y umami pasados 60 días. Para tu ritmo de consumo conviene elegir latas de 30 g o 40 g, o guardar el sobrante en un bote hermético al vacío opaco en nevera.";
    } else if (durationDays > 45) {
      freshnessStatus = "watch";
      freshnessTitle = "Vigila el sellado hermético (45–75 días abierto)";
      freshnessNote =
        "El formato encaja bien en precio, pero guarda el envase siempre bien cerrado, lejos de la luz, humedad y calor (ideal en lata opaca o bote al vacío).";
    }

    return {
      totalCups,
      matchaCostPerCup,
      totalCupCost,
      pricePerGram,
      durationDays,
      durationWeeks,
      monthlyGrams,
      monthlyHomeCost,
      monthlySavings,
      annualSavings,
      freshnessStatus,
      freshnessTitle,
      freshnessNote,
    };
  }, [grams, price, doseGrams, cupsPerDay, milkCostPerCup, cafePrice]);

  const activePreset =
    MATCHA_PRESETS.find((x) => x.id === selectedPresetId) || MATCHA_PRESETS[0];

  const activeMode =
    PREPARATION_MODES.find((m) => m.id === modeId) || PREPARATION_MODES[1];

  const formatMoney = (v: number) =>
    region === "ES" ? `${v.toFixed(2)} €` : `$${v.toFixed(2)}`;

  const hasScaleGuide = publishedSlugs.includes(
    "mejores-basculas-precision-latas-hermeticas-matcha"
  );
  const hasCeremonialRanking = publishedSlugs.includes(
    "mejores-te-matcha-ceremonial-calidad-precio"
  );

  return (
    <section
      id="calculadora"
      className="relative z-10 scroll-mt-24 bg-[#100d0c] py-16 text-[#ece0d8] sm:py-24"
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#1f7a3f] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Herramienta Exclusiva MiMatcha.top · Precisión al Gramo
          </span>
          {compactHeader ? (
            <h1
              className="mt-4 font-black tracking-[-0.055em] text-white"
              style={{ fontSize: "clamp(38px, 6vw, 76px)", lineHeight: 0.92 }}
            >
              Calculadora de costo por taza y duración de té matcha.
            </h1>
          ) : (
            <h2
              className="mt-4 font-black tracking-[-0.055em] text-white"
              style={{ fontSize: "clamp(38px, 6vw, 76px)", lineHeight: 0.92 }}
            >
              Calcula el costo real por taza y cuántos días dura tu lata.
            </h2>
          )}
          <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/80">
            Compara cualquier presentación real de Amazon (20 g, 30 g, 40 g, 80 g, 100 g o 250 g),
            ajusta tus gramos por preparación y descubre al instante el costo exacto por taza, tu
            ahorro anual frente a cafeterías y si tu lata se oxidará antes de terminarla.
          </p>
        </div>

        {/* Presets Row */}
        <div className="mt-8 flex flex-wrap gap-2">
          {MATCHA_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`rounded-full px-4 py-2 text-xs font-black transition-all ${
                  active
                    ? "bg-[#c8101a] text-white shadow-lg"
                    : "border border-white/15 bg-white/5 text-[#ece0d8]/85 hover:border-white/40 hover:bg-white/10"
                }`}
              >
                {preset.label} · {preset.grade}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-6 rounded-[2rem] border border-white/12 bg-white/[0.04] p-6 sm:p-8 lg:col-span-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                  Peso del envase (gramos)
                </span>
                <input
                  type="number"
                  min={5}
                  max={1000}
                  step={5}
                  value={grams}
                  onChange={(e) => setGrams(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/15 bg-[#1a1614] px-4 py-3 font-mono text-lg font-bold text-white focus:border-[#c8101a] focus:outline-none"
                />
                <span className="block text-[11px] text-[#ece0d8]/55">
                  Ref: {activePreset.brandExample}
                </span>
              </label>

              <label className="block space-y-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                  Precio del envase ({currencySymbol})
                </span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  step={0.5}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/15 bg-[#1a1614] px-4 py-3 font-mono text-lg font-bold text-white focus:border-[#c8101a] focus:outline-none"
                />
                <span className="block text-[11px] text-[#ece0d8]/55">
                  Equivale a {formatMoney(calc.pricePerGram)} por gramo
                </span>
              </label>
            </div>

            {/* Preparation Style Selector */}
            <div className="space-y-2.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                Estilo de preparación (dosis automática)
              </span>
              <div className="grid gap-2 sm:grid-cols-2">
                {PREPARATION_MODES.map((m) => {
                  const active = modeId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => applyMode(m.id)}
                      className={`rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? "border-[#1f7a3f] bg-[#1f7a3f]/20 text-white"
                          : "border-white/12 bg-white/[0.03] text-[#ece0d8]/80 hover:border-white/30"
                      }`}
                    >
                      <p className="text-sm font-black">{m.label}</p>
                      <p className="mt-0.5 text-[11px] text-[#ece0d8]/65">{m.shortDesc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fine-tune Sliders */}
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2">
                <div className="flex items-center justify-between font-mono text-xs font-bold">
                  <span className="uppercase text-[#ece0d8]/75">Gramos por taza</span>
                  <span className="text-[#4ade80]">{doseGrams.toFixed(1)} g</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={8}
                  step={0.5}
                  value={doseGrams}
                  onChange={(e) => setDoseGrams(Number(e.target.value))}
                  className="w-full accent-[#c8101a]"
                />
                <span className="block text-[11px] text-[#ece0d8]/55">
                  ≈ {(doseGrams / 1).toFixed(1)} cucharas chashaku rasas · Agua ideal:{" "}
                  {activeMode.waterTempC}
                </span>
              </label>

              <label className="block space-y-2">
                <div className="flex items-center justify-between font-mono text-xs font-bold">
                  <span className="uppercase text-[#ece0d8]/75">Tazas por día</span>
                  <span className="text-[#4ade80]">{cupsPerDay} / día</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={4}
                  step={0.5}
                  value={cupsPerDay}
                  onChange={(e) => setCupsPerDay(Number(e.target.value))}
                  className="w-full accent-[#c8101a]"
                />
                <span className="block text-[11px] text-[#ece0d8]/55">
                  Consumo mensual: {Math.round(calc.monthlyGrams)} g / mes
                </span>
              </label>
            </div>

            {/* Optional Milk & Cafe Comparison */}
            <div className="grid gap-5 border-t border-white/10 pt-5 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                  Leche / Bebida vegetal por taza ({currencySymbol})
                </span>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.05}
                  value={milkCostPerCup}
                  onChange={(e) => setMilkCostPerCup(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/15 bg-[#1a1614] px-4 py-2.5 font-mono text-base font-bold text-white focus:border-[#c8101a] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                  Precio en cafetería ({currencySymbol})
                </span>
                <input
                  type="number"
                  min={1}
                  max={15}
                  step={0.1}
                  value={cafePrice}
                  onChange={(e) => setCafePrice(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/15 bg-[#1a1614] px-4 py-2.5 font-mono text-base font-bold text-white focus:border-[#c8101a] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Right Results Dashboard */}
          <div className="flex flex-col justify-between space-y-6 rounded-[2rem] bg-[#ece0d8] p-6 text-[#100d0c] sm:p-8 lg:col-span-5">
            <div className="space-y-5">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Resultado en Tiempo Real
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                    Costo total / taza
                  </p>
                  <p className="mt-1 text-3xl font-black tracking-[-0.04em] text-[#100d0c]">
                    {formatMoney(calc.totalCupCost)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#100d0c]/65">
                    Solo matcha: {formatMoney(calc.matchaCostPerCup)}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                    Rendimiento total
                  </p>
                  <p className="mt-1 text-3xl font-black tracking-[-0.04em] text-[#1f7a3f]">
                    {Math.floor(calc.totalCups)} tazas
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#100d0c]/65">
                    A {doseGrams.toFixed(1)} g exactos c/u
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                    Duración estimada
                  </p>
                  <p className="mt-1 text-3xl font-black tracking-[-0.04em] text-[#0a2a9c]">
                    {Math.round(calc.durationDays)} días
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#100d0c]/65">
                    ≈ {calc.durationWeeks.toFixed(1)} semanas
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                    Ahorro anual
                  </p>
                  <p className="mt-1 text-3xl font-black tracking-[-0.04em] text-[#c8101a]">
                    {formatMoney(calc.annualSavings)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#100d0c]/65">
                    {formatMoney(calc.monthlySavings)} / mes vs cafetería
                  </p>
                </div>
              </div>

              {/* Freshness / Oxidation Diagnostic */}
              <div
                className={`rounded-2xl border p-4 ${
                  calc.freshnessStatus === "optimal"
                    ? "border-[#1f7a3f]/30 bg-[#1f7a3f]/10"
                    : calc.freshnessStatus === "watch"
                    ? "border-[#7a4a00]/30 bg-[#7a4a00]/10"
                    : "border-[#c8101a]/30 bg-[#c8101a]/10"
                }`}
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]">
                  Semáforo de Frescura y Oxidación
                </p>
                <p className="mt-1 text-sm font-black text-[#100d0c]">{calc.freshnessTitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/80">
                  {calc.freshnessNote}
                </p>
              </div>
            </div>

            {/* Actionable Amazon Recommendation */}
            <div className="space-y-3 border-t border-[#100d0c]/12 pt-5">
              <p className="text-xs font-bold text-[#100d0c]/75">
                Formato recomendado en Amazon para tu ritmo ({Math.round(calc.monthlyGrams)} g/mes):
              </p>
              <div className="flex flex-wrap gap-2.5">
                <AmazonButton
                  queryES={
                    calc.freshnessStatus === "risk"
                      ? "Matcha & CO te matcha ceremonial ecologico 30g"
                      : activePreset.queryES
                  }
                  queryUS={
                    calc.freshnessStatus === "risk"
                      ? "Ippodo Tea Sayaka matcha 40g"
                      : activePreset.queryUS
                  }
                  label={
                    calc.freshnessStatus === "risk"
                      ? "Ver lata 30–40 g fresca"
                      : `Ver ${activePreset.label}`
                  }
                />
                <AmazonButton
                  queryES="bascula precision 0.1g cafe te Timemore Black Mirror"
                  queryUS="Timemore Black Mirror digital coffee tea scale 0.1g"
                  label="Báscula 0.1 g"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#100d0c] bg-white px-5 py-2 text-sm font-black text-[#100d0c] transition-colors hover:bg-[#100d0c] hover:text-white"
                />
              </div>

              {(hasCeremonialRanking || hasScaleGuide) && (
                <div className="flex flex-wrap gap-3 pt-1 text-xs font-bold">
                  {hasCeremonialRanking && (
                    <Link
                      href="/mejores-te-matcha-ceremonial-calidad-precio/"
                      className="text-[#0a2a9c] underline hover:text-[#c8101a]"
                    >
                      Ranking Matcha Ceremonial →
                    </Link>
                  )}
                  {hasScaleGuide && (
                    <Link
                      href="/mejores-basculas-precision-latas-hermeticas-matcha/"
                      className="text-[#0a2a9c] underline hover:text-[#c8101a]"
                    >
                      Básculas y latas herméticas →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
