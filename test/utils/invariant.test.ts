import { invariant } from "@/utils/invariant";

describe("invariant", () => {
  it("does nothing when the condition holds", () => {
    expect(() => invariant(true, "boom")).not.toThrow();
  });

  it("throws with the message when the condition fails", () => {
    expect(() => invariant(false, "boom")).toThrow("boom");
  });
});
