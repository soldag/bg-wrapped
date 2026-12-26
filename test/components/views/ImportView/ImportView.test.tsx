import { screen } from "@testing-library/react";

import ImportView from "@/components/views/ImportView";

import { mockMediaQueryList } from "@test/helpers/mediaQuery";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const originalMatchMedia = window.matchMedia;
const DRAG_HINT = "or drag BGStatsExport.json onto this screen";

describe("ImportView", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("explains the export in three steps", () => {
    renderWithIntl(<ImportView onFile={() => {}} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("does not mention dragging the file on touch devices", () => {
    mockMediaQueryList(false);
    renderWithIntl(<ImportView onFile={() => {}} />);
    expect(screen.queryByText(DRAG_HINT)).not.toBeInTheDocument();
  });

  it("offers dragging the file with a mouse", () => {
    mockMediaQueryList(true);
    renderWithIntl(<ImportView onFile={() => {}} />);
    expect(screen.getByText(DRAG_HINT)).toBeInTheDocument();
  });
});
