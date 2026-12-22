import { RotateCwSquare } from "lucide-react";
import { FormattedMessage } from "react-intl";

/** Covers the screen and asks the user to turn their phone upright. */
export default function RotateOverlay() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-ink p-6 text-paper"
    >
      <RotateCwSquare className="size-20" aria-hidden="true" />
      <div className="flex flex-col gap-3 text-center">
        <p className="font-display text-display-lg font-extrabold text-balance uppercase">
          <FormattedMessage
            id="RotateOverlay.title"
            defaultMessage="Rotate your phone"
          />
        </p>
        <p className="text-tagline font-semibold text-balance">
          <FormattedMessage
            id="RotateOverlay.hint"
            defaultMessage="BG Wrapped only works in portrait mode."
          />
        </p>
      </div>
    </div>
  );
}
