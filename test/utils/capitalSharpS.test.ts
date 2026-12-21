import { installCapitalSharpS } from "@/utils/capitalSharpS";

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("installCapitalSharpS", () => {
  it("uses the capital ẞ only in uppercase text, also after updates", async () => {
    const root = document.createElement("div");
    root.innerHTML =
      '<p style="text-transform: uppercase">saßen</p><p>Straße</p>';
    document.body.append(root);
    const uninstall = installCapitalSharpS(root);
    const [upper, normal] = root.querySelectorAll("p");
    expect(upper.textContent).toBe("saẞen");
    expect(normal.textContent).toBe("Straße");

    upper.firstChild!.nodeValue = "groß";
    const added = document.createElement("span");
    added.style.textTransform = "uppercase";
    added.textContent = "Fuß";
    root.append(added);
    await flush();
    expect(upper.textContent).toBe("groẞ");
    expect(added.textContent).toBe("Fuẞ");

    uninstall();
    root.remove();
  });
});
