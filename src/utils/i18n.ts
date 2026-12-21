import { Locale } from "@/types/i18n";

const SUPPORTED_LOCALES: readonly Locale[] = [Locale.En, Locale.De];
const FALLBACK_LOCALE = Locale.En;

/** The first supported locale among the languages, else English. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.toLowerCase().split("-")[0];
    const match = SUPPORTED_LOCALES.find((locale) => locale === base);
    if (match) {
      return match;
    }
  }

  return FALLBACK_LOCALE;
}

/** The browser's preferred languages, most preferred first. */
export function getBrowserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") {
    return [];
  }

  if (navigator.languages && navigator.languages.length > 0) {
    return navigator.languages;
  }

  return navigator.language ? [navigator.language] : [];
}

// German: names ending in an s sound take only an apostrophe ("Klaus'").
const GERMAN_SIBILANT_ENDING = /(s|ß|x|z|ce)$/i;
const ENGLISH_S_ENDING = /s$/i;

/** The name in possessive form, e.g. "Hugos" in German, "Hugo's" in English. */
export function getPossessiveForm(name: string, locale: Locale): string {
  const trimmed = name.trim();
  switch (locale) {
    case Locale.De:
      return GERMAN_SIBILANT_ENDING.test(trimmed)
        ? `${trimmed}'`
        : `${trimmed}s`;
    case Locale.En:
      return ENGLISH_S_ENDING.test(trimmed) ? `${trimmed}'` : `${trimmed}'s`;
  }
}
