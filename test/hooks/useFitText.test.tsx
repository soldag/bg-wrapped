import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useFitText } from "@/hooks/useFitText";

interface FitTextProbeProps {
  text: string;
  maxLines: number;
}

function FitTextProbe({ text, maxLines }: FitTextProbeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const fontSize = useFitText(ref, text, { min: 10, max: 80, maxLines });

  return (
    <div ref={ref} data-text={text} style={{ lineHeight: 1 }}>
      {fontSize}
    </div>
  );
}

// Fake layout: every character is 0.5em wide in a 100px wide box, lines = text width / box width.
let boxWidth = 100;

function getLayout(element: Element) {
  const fontSize = parseFloat((element as HTMLElement).style.fontSize) || 16;
  const text = element.getAttribute("data-text") ?? "";
  const charWidth = fontSize * 0.5;
  const longestWord = Math.max(...text.split(" ").map((word) => word.length));
  return {
    scrollWidth: Math.max(boxWidth, longestWord * charWidth),
    scrollHeight: Math.ceil((text.length * charWidth) / boxWidth) * fontSize,
  };
}

// The fake layout reads the text from `data-text`, as the probe renders the result.
function renderProbe(text: string, maxLines: number) {
  render(<FitTextProbe text={text} maxLines={maxLines} />);
  return screen.getByText(/^\d+$/);
}

describe("useFitText", () => {
  beforeEach(() => {
    boxWidth = 100;
    vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(
      () => boxWidth,
    );
    vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(
      function (this: Element) {
        return getLayout(this).scrollWidth;
      },
    );
    vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(
      function (this: Element) {
        return getLayout(this).scrollHeight;
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("picks the largest size at which the text fits the lines", () => {
    // 9 characters take 4.5em; 2 lines of 100px fit up to 44px.
    const probe = renderProbe("abcd abcd", 2);
    expect(probe).toHaveTextContent("44");
  });

  it("shrinks further for fewer lines", () => {
    const probe = renderProbe("abcd abcd", 1);
    expect(probe).toHaveTextContent("22");
  });

  it("keeps the largest size without layout", () => {
    boxWidth = 0;
    const probe = renderProbe("abcd abcd", 1);
    expect(probe).toHaveTextContent("80");
  });
});
