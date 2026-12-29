export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/milaser-chat";

export const OPEN_CHAT_EVENT = "milaser-open-chat";
export const COMPARATOR_PRESET_EVENT = "milaser-comparator-preset";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToComparator(preset?: {
  categoryFilter?: string;
  beamFilter?: string;
  budgetFilter?: string;
  laserId?: string;
}) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(COMPARATOR_PRESET_EVENT, { detail: preset }));
  }
  const el = document.getElementById("comparador");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/comparador-laser/";
  }
}
