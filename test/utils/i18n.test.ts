import { Locale } from "@/types/i18n";
import { detectLocale, getPossessiveForm } from "@/utils/i18n";

describe("detectLocale", () => {
  it("picks German for a German browser", () => {
    expect(detectLocale(["de-DE", "en"])).toBe(Locale.De);
  });

  it("picks German as second preference", () => {
    expect(detectLocale(["fr-FR", "de"])).toBe(Locale.De);
  });

  it("falls back to English for unsupported languages", () => {
    expect(detectLocale(["fr-FR", "es"])).toBe(Locale.En);
  });

  it("falls back to English without languages", () => {
    expect(detectLocale([])).toBe(Locale.En);
  });

  it("picks English when it comes first", () => {
    expect(detectLocale(["en-GB", "de-DE"])).toBe(Locale.En);
  });
});

describe("getPossessiveForm", () => {
  it.each([
    ["Nora", "Nora's"],
    ["Hugo", "Hugo's"],
    ["Klaus", "Klaus'"],
  ])("English: %s → %s", (name, expected) => {
    expect(getPossessiveForm(name, Locale.En)).toBe(expected);
  });

  it.each([
    ["Nora", "Noras"],
    ["Hugo", "Hugos"],
    ["Klaus", "Klaus'"],
    ["Trix", "Trix'"],
    ["Fritz", "Fritz'"],
    ["Grieß", "Grieß'"],
  ])("German: %s → %s", (name, expected) => {
    expect(getPossessiveForm(name, Locale.De)).toBe(expected);
  });

  it("trims whitespace", () => {
    expect(getPossessiveForm("Nora \n", Locale.De)).toBe("Noras");
  });
});
