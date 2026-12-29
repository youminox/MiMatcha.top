export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mimatcha-chat";

export const OPEN_CHAT_EVENT = "mimatcha-open-chat";
export const CALCULATOR_PRESET_EVENT = "mimatcha-calculator-preset";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToCalculator(preset?: {
  grams?: number;
  price?: number;
  doseGrams?: number;
  presetId?: string;
}) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(CALCULATOR_PRESET_EVENT, { detail: preset }));
  }
  const el = document.getElementById("calculadora");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/calculadora-matcha/";
  }
}
