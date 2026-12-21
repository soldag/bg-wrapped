import { withLoadingOverlay } from "@/utils/loadingOverlay";

function delayedTask(ms: number) {
  return () =>
    new Promise<string>((resolve) => setTimeout(() => resolve("done"), ms));
}

describe("withLoadingOverlay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ["parsing", 80],
    ["computing", 100],
  ])("does not show the loading view for fast %s", async (moment, ms) => {
    void moment;
    const onShow = vi.fn();
    const onHide = vi.fn();
    const result = withLoadingOverlay(delayedTask(ms), { onShow, onHide });
    await vi.advanceTimersByTimeAsync(ms);
    await expect(result).resolves.toBe("done");
    await vi.advanceTimersByTimeAsync(1000);
    expect(onShow).not.toHaveBeenCalled();
    expect(onHide).not.toHaveBeenCalled();
  });

  it.each([
    ["parsing", 300],
    ["computing", 200],
  ])("keeps the view for at least 600 ms for slow %s", async (moment, ms) => {
    void moment;
    const onShow = vi.fn();
    const onHide = vi.fn();
    let resolved = false;
    void withLoadingOverlay(delayedTask(ms), { onShow, onHide }).then(() => {
      resolved = true;
    });

    await vi.advanceTimersByTimeAsync(149);
    expect(onShow).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onShow).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(ms - 150);
    expect(resolved).toBe(false);
    expect(onHide).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(150 + 600 - ms - 1);
    expect(onHide).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onHide).toHaveBeenCalledOnce();
    expect(resolved).toBe(true);
  });

  it("stays as long as the task takes when longer than 600 ms", async () => {
    const onShow = vi.fn();
    const onHide = vi.fn();
    void withLoadingOverlay(delayedTask(1000), { onShow, onHide });
    await vi.advanceTimersByTimeAsync(999);
    expect(onHide).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onHide).toHaveBeenCalledOnce();
  });

  it("hides the view and rethrows when the task fails", async () => {
    const onShow = vi.fn();
    const onHide = vi.fn();
    const result = withLoadingOverlay(
      () =>
        delayedTask(300)().then(() => {
          throw new Error("boom");
        }),
      { onShow, onHide },
    );
    const assertion = expect(result).rejects.toThrow("boom");
    await vi.advanceTimersByTimeAsync(1000);
    await assertion;
    expect(onHide).toHaveBeenCalledOnce();
  });
});
