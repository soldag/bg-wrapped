import { useRef } from "react";

import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { useFitText } from "@/hooks/useFitText";

interface CardTitleProps {
  text: string;
  animationOrder?: number;
  /** Smallest font size in px; lower it on cards that are short of space. */
  minFontSize?: number;
}

export default function CardTitle({
  text,
  animationOrder = 0,
  minFontSize = 40,
}: CardTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const fontSize = useFitText(ref, text, {
    min: minFontSize,
    max: 46,
    maxLines: 2,
  });

  return (
    <h2
      ref={ref}
      className="origin-left animate-grow-in px-1 font-display leading-display font-extrabold tracking-display text-balance uppercase hyphens-auto"
      style={{ fontSize, ...getStaggerStyle(animationOrder) }}
    >
      {text}
    </h2>
  );
}
