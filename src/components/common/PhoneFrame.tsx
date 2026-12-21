import { clsx } from "clsx";
import type { ComponentProps, ReactNode } from "react";

interface PhoneFrameProps extends ComponentProps<"div"> {
  /** Desktop-only content left of the card. */
  left?: ReactNode;
  /** Desktop-only content right of the card. */
  right?: ReactNode;
  /** Desktop-only content under the card; its 2rem are always reserved so the frame never changes size. */
  footer?: ReactNode;
}

export default function PhoneFrame({
  children,
  className,
  left,
  right,
  footer,
  ...cardProps
}: PhoneFrameProps) {
  return (
    <div className="flex min-h-full items-center justify-center gap-6 bg-ink desktop:bg-backdrop desktop:p-6">
      {left}
      <div className="flex w-full max-w-story flex-col items-center gap-3">
        <div
          {...cardProps}
          className={clsx(
            "@container relative flex h-dvh w-full flex-col overflow-hidden desktop:h-[min(860px,calc(100dvh-5rem))] desktop:rounded-card",
            className,
          )}
        >
          {children}
        </div>
        {footer}
      </div>
      {right}
    </div>
  );
}
