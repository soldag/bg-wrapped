import { preloadImages } from "@/utils/preloadImages";

import { type StubImage, stubImages } from "@test/helpers/stubImage";

const TIMEOUT_MS = 1000;

let images: StubImage[];

function startPreload(urls: string[]) {
  const onDone = vi.fn();
  void preloadImages(urls, TIMEOUT_MS).then(onDone);
  return onDone;
}

describe("preloadImages", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    images = stubImages();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("requests every image without a referrer", () => {
    startPreload(["a.png", "b.png"]);
    expect(images.map((image) => image.src)).toEqual(["a.png", "b.png"]);
    expect(
      images.every((image) => image.referrerPolicy === "no-referrer"),
    ).toBe(true);
  });

  it("waits for the last image and counts a failed one as finished", async () => {
    const onDone = startPreload(["a.png", "b.png"]);
    images[0].onerror?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(onDone).not.toHaveBeenCalled();
    images[1].onload?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("stops waiting at the time limit without cancelling the images", async () => {
    const onDone = startPreload(["a.png"]);
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS - 1);
    expect(onDone).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onDone).toHaveBeenCalledOnce();
    expect(images[0].src).toBe("a.png");
  });

  it("finishes at once without images", async () => {
    const onDone = startPreload([]);
    await vi.advanceTimersByTimeAsync(0);
    expect(onDone).toHaveBeenCalledOnce();
  });
});
