import { fireEvent, screen } from "@testing-library/react";

import SelectionView from "@/components/views/SelectionView";

import { ME, createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const ds = createDataset({
  games: [createRawGame(10, "Amberfield")],
  plays: [
    {
      game: 10,
      date: "2026-03-01 20:00:00",
      players: [
        { id: ME, winner: true },
        { id: 2, winner: false },
      ],
    },
  ],
});

function renderSelection(isLoading = false) {
  const onStart = vi.fn();
  const onBack = vi.fn();
  renderWithIntl(
    <SelectionView
      dataset={ds}
      isLoading={isLoading}
      onStart={onStart}
      onBack={onBack}
    />,
  );
  return { onStart, onBack };
}

const press = (key: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(window, { key, ...init });

describe("arrow keys", () => {
  it("go through the steps and start the story", () => {
    const { onStart } = renderSelection();
    press("ArrowRight");
    expect(screen.getByText("Whose year?")).toBeInTheDocument();
    press("ArrowLeft");
    expect(screen.getByText("Which year?")).toBeInTheDocument();
    press("ArrowRight");
    press("ArrowRight");
    expect(onStart).toHaveBeenCalledWith(2026, ME);
  });

  it("go back to the import view from the year step", () => {
    const { onBack } = renderSelection();
    press("ArrowLeft");
    expect(onBack).toHaveBeenCalled();
  });

  it("ignore held keys", () => {
    renderSelection();
    press("ArrowRight", { repeat: true });
    expect(screen.getByText("Which year?")).toBeInTheDocument();
  });

  it("do nothing while the review is prepared", () => {
    const { onStart, onBack } = renderSelection(true);
    press("ArrowLeft");
    press("ArrowRight");
    press("ArrowRight");
    expect(onStart).not.toHaveBeenCalled();
    expect(onBack).not.toHaveBeenCalled();
    expect(screen.getByRole("main", { hidden: true })).toHaveAttribute("inert");
  });
});
