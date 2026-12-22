/** An `Image` that only settles when a test calls its `onload` or `onerror`. */
export class StubImage {
  onload?: () => void;
  onerror?: () => void;
  referrerPolicy = "";
  src = "";

  constructor() {
    StubImage.created.push(this);
  }

  static created: StubImage[] = [];
}

/** Replaces the global `Image` and returns the images created from then on. */
export function stubImages(): StubImage[] {
  StubImage.created = [];
  vi.stubGlobal("Image", StubImage);
  return StubImage.created;
}
