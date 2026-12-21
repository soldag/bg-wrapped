import { hashString } from "@/utils/hash";

describe("hashString", () => {
  it("is stable and spreads similar inputs", () => {
    expect(hashString("3:2026:18000")).toBe(hashString("3:2026:18000"));
    expect(hashString("3:2026:18000")).not.toBe(hashString("3:2025:18000"));
    expect(hashString("")).toBe(0x811c9dc5);
  });
});
