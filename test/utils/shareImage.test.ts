import { ShareResult, shareImage } from "@/utils/shareImage";

vi.mock("modern-screenshot", () => ({ domToBlob: vi.fn() }));

const blob = new Blob(["png"], { type: "image/png" });

function mockNavigator(share: (() => Promise<void>) | undefined) {
  Object.defineProperty(navigator, "canShare", {
    configurable: true,
    value: share ? () => true : undefined,
  });
  Object.defineProperty(navigator, "share", {
    configurable: true,
    value: share,
  });
}

describe("shareImage", () => {
  let clicked: string[];

  beforeEach(() => {
    clicked = [];
    URL.createObjectURL = vi.fn(() => "blob:image");
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this.download);
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it("opens the share sheet when files can be shared", async () => {
    const share = vi.fn(() => Promise.resolve());
    mockNavigator(share);
    expect(await shareImage(blob, "wrapped.png", "Wrapped")).toBe(
      ShareResult.Shared,
    );
    expect(share).toHaveBeenCalledOnce();
    expect(clicked).toEqual([]);
  });

  it("downloads the image when files can't be shared", async () => {
    mockNavigator(undefined);
    expect(await shareImage(blob, "wrapped.png", "Wrapped")).toBe(
      ShareResult.Downloaded,
    );
    expect(clicked).toEqual(["wrapped.png"]);
  });

  it("does nothing more when sharing is cancelled", async () => {
    mockNavigator(() => Promise.reject(new DOMException("", "AbortError")));
    expect(await shareImage(blob, "wrapped.png", "Wrapped")).toBe(
      ShareResult.Cancelled,
    );
    expect(clicked).toEqual([]);
  });

  it("falls back to the download when sharing is not allowed", async () => {
    mockNavigator(() =>
      Promise.reject(new DOMException("", "NotAllowedError")),
    );
    expect(await shareImage(blob, "wrapped.png", "Wrapped")).toBe(
      ShareResult.Downloaded,
    );
    expect(clicked).toEqual(["wrapped.png"]);
  });
});
