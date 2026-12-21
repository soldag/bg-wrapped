import { getInitials } from "@/utils/initials";

describe("getInitials", () => {
  it("uses up to two initials", () => {
    expect(getInitials("Konstantin Beispielmann")).toBe("KB");
    expect(getInitials("Nora")).toBe("N");
    expect(getInitials("Edda Q.")).toBe("EQ");
    expect(getInitials("Ida & Hugo")).toBe("IH");
    expect(getInitials("hans peter müller")).toBe("HP");
  });
});
