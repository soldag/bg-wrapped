import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { IntlProvider } from "react-intl";

import { translations } from "@/translations";
import { Locale } from "@/types/i18n";

/** Renders the element with the locale's translations. */
export function renderWithIntl(ui: ReactElement, locale: Locale = Locale.En) {
  return render(
    <IntlProvider
      locale={locale}
      defaultLocale={Locale.En}
      messages={translations[locale]}
    >
      {ui}
    </IntlProvider>,
  );
}
