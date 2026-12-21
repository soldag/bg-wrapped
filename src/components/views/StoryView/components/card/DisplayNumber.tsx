import { useRef } from "react";

import SpacedNumber from "@/components/views/StoryView/components/card/SpacedNumber";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { useFitText } from "@/hooks/useFitText";

interface DisplayNumberProps {
  text: string;
  animationOrder?: number;
  maxPx?: number;
}

export default function DisplayNumber({
  text,
  animationOrder = 1,
  maxPx = 200,
}: DisplayNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const fontSize = useFitText(ref, text, { min: 28, max: maxPx, maxLines: 1 });

  return (
    <span
      ref={ref}
      className="block origin-bottom-left animate-grow-in font-display leading-number font-extrabold tracking-number whitespace-nowrap tabular-nums"
      style={{
        fontSize,
        // The tight line height cuts off the comma's descender.
        ...(text.includes(",") && { paddingBottom: "0.14em" }),
        ...getStaggerStyle(animationOrder),
      }}
    >
      <SpacedNumber text={text} />
    </span>
  );
}
