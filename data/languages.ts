import type { Language } from "@/lib/types";

export const LANGUAGES: Language[] = [
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिंदी" },
];

/** Localized greeting shown by Pushkara Mithra. */
export const GREETINGS: Record<Language["code"], string> = {
  te: "నమస్కారం! నేను పుష్కర మిత్ర. మీకు ఎలా సహాయం చేయగలను?",
  en: "Namaskaram! I am Pushkara Mithra. How can I help you today?",
  hi: "नमस्कारम्! मैं पुष्कर मित्र हूँ। मैं आपकी कैसे मदद करूँ?",
};
