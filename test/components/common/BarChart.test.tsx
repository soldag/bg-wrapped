import { render, screen, within } from "@testing-library/react";

import BarChart from "@/components/common/BarChart";

describe("BarChart", () => {
  const bars = [
    { key: 1, label: "J", value: 12, valueLabel: "12" },
    { key: 2, label: "F", value: 0, valueLabel: "0" },
    { key: 3, label: "M", value: 30, valueLabel: "30" },
  ];

  function columns() {
    return [...screen.getByTestId("bar-chart").children] as HTMLElement[];
  }

  it("shows values above bars, but none for empty bars", () => {
    render(
      <BarChart
        bars={bars}
        peakIndex={2}
        barClassName="bg-plays"
        peakClassName="bg-ink"
      />,
    );
    const [january, february, march] = columns();
    expect(within(january).getByText("12")).toBeInTheDocument();
    expect(within(february).queryByText("0")).not.toBeInTheDocument();
    expect(within(march).getByText("30")).toBeInTheDocument();
    expect(screen.getByText("F")).toBeInTheDocument();
  });

  it("colors the peak bar differently", () => {
    render(
      <BarChart
        bars={bars}
        peakIndex={2}
        barClassName="bg-plays"
        peakClassName="bg-ink"
      />,
    );
    const bar = (column: HTMLElement) => column.lastElementChild!;
    const [january, february, march] = columns();
    expect(bar(january)).toHaveClass("bg-plays");
    // An empty bar keeps a thin stub in the bar color.
    expect(bar(february)).toHaveClass("bg-plays", "min-h-1");
    expect(bar(march)).toHaveClass("bg-ink");
  });
});
