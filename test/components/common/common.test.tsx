import { fireEvent, render, screen } from "@testing-library/react";

import CoverImage from "@/components/common/CoverImage";
import { CoverVariant } from "@/types/cover";

import { createDataset, createRawGame } from "@test/helpers/fixtures";

describe("CoverImage", () => {
  const ds = createDataset({
    games: [
      createRawGame(10, "Weltstadt", {
        urlImage: "https://cf.geekdo-images.com/game.png",
        copies: [
          {
            statusOwned: true,
            urlThumb: "https://cf.geekdo-images.com/de-thumb.png",
            urlImage: "https://cf.geekdo-images.com/de.png",
            metaData: {},
          },
        ],
      }),
      createRawGame(11, "No cover"),
    ],
  });

  it("prefers the own edition's cover", () => {
    render(
      <CoverImage
        game={ds.games.get(10)!}
        variant={CoverVariant.Image}
        maxWidth={280}
        maxHeight={240}
        fallback={null}
      />,
    );
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://cf.geekdo-images.com/de.png",
    );
  });

  it("shows the fallback without image or on error", () => {
    render(
      <CoverImage
        game={ds.games.get(11)!}
        variant={CoverVariant.Thumb}
        maxWidth={44}
        maxHeight={44}
        fallback={<span role="img" aria-label="fallback" />}
      />,
    );
    expect(screen.getByRole("img", { name: "fallback" })).toBeInTheDocument();

    render(
      <CoverImage
        game={ds.games.get(10)!}
        variant={CoverVariant.Thumb}
        maxWidth={44}
        maxHeight={44}
        fallback={<span role="img" aria-label="fallback" />}
      />,
    );
    const image = screen.getByRole("img", { name: "Weltstadt" });
    fireEvent.error(image);
    expect(screen.getAllByRole("img", { name: "fallback" })).toHaveLength(2);
  });
});
