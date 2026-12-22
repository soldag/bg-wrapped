import type { Game } from "@/data/model";
import { CoverVariant } from "@/types/cover";
import { getCoverUrl } from "@/utils/cover";

import { createDataset, createRawGame } from "@test/helpers/fixtures";

const THUMB_URL = "https://cf.geekdo-images.com/thumb.png";
const IMAGE_URL = "https://cf.geekdo-images.com/image.png";

function createGame(urls: { urlThumb?: string; urlImage?: string }): Game {
  return createDataset({
    games: [createRawGame(10, "Weltstadt", urls)],
  }).games.get(10)!;
}

describe("getCoverUrl", () => {
  it("picks the variant's own URL", () => {
    const game = createGame({ urlThumb: THUMB_URL, urlImage: IMAGE_URL });
    expect(getCoverUrl(game, CoverVariant.Thumb)).toBe(THUMB_URL);
    expect(getCoverUrl(game, CoverVariant.Image)).toBe(IMAGE_URL);
  });

  it("falls back to the other variant", () => {
    expect(
      getCoverUrl(createGame({ urlImage: IMAGE_URL }), CoverVariant.Thumb),
    ).toBe(IMAGE_URL);
    expect(
      getCoverUrl(createGame({ urlThumb: THUMB_URL }), CoverVariant.Image),
    ).toBe(THUMB_URL);
  });

  it("gives nothing for a game without images", () => {
    expect(getCoverUrl(createGame({}), CoverVariant.Image)).toBeUndefined();
  });
});
