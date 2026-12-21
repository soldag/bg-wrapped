import { Locale } from "@/types/i18n";

import de from "./de.json";
import en from "./en.json";

export type Messages = Record<string, string>;

export const translations: Record<Locale, Messages> = {
  [Locale.En]: en,
  [Locale.De]: de,
};
