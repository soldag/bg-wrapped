import { screen } from "@testing-library/react";

import RotateOverlay from "@/components/common/RotateOverlay";
import { Locale } from "@/types/i18n";

import { renderWithIntl } from "@test/helpers/renderWithIntl";

describe("RotateOverlay", () => {
  it.each([
    [Locale.En, "Rotate your phone", "BG Wrapped only works in portrait mode."],
    [
      Locale.De,
      "Dreh dein Handy",
      "BG Wrapped funktioniert nur im Hochformat.",
    ],
  ])("asks to rotate the phone in %s", (locale, title, hint) => {
    renderWithIntl(<RotateOverlay />, locale);
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(hint)).toBeInTheDocument();
  });
});
