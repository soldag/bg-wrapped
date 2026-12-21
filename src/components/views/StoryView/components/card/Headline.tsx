import { clsx } from "clsx";
import { useRef } from "react";

import { useFitText } from "@/hooks/useFitText";

interface HeadlineProps {
  text: string;
  className?: string;
}

export default function Headline({ text, className }: HeadlineProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const fontSize = useFitText(ref, text, { min: 28, max: 40, maxLines: 2 });

  return (
    <h2
      ref={ref}
      className={clsx(
        "font-display leading-heading font-extrabold text-balance uppercase hyphens-auto",
        className,
      )}
      style={{ fontSize }}
    >
      {text}
    </h2>
  );
}
