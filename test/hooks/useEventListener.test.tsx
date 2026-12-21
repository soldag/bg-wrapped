import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEventListener } from "@/hooks/useEventListener";

interface KeyProbeProps {
  onKey: (key: string) => void;
}

function KeyProbe({ onKey }: KeyProbeProps) {
  useEventListener(window, "keydown", (event) => onKey(event.key));

  return null;
}

describe("useEventListener", () => {
  it("calls the latest handler and stops after unmount", () => {
    const first = vi.fn();
    const second = vi.fn();
    const addSpy = vi.spyOn(window, "addEventListener");

    const { rerender, unmount } = render(<KeyProbe onKey={first} />);
    rerender(<KeyProbe onKey={second} />);
    fireEvent.keyDown(window, { key: "a" });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith("a");
    expect(
      addSpy.mock.calls.filter(([type]) => type === "keydown"),
    ).toHaveLength(1);

    unmount();
    fireEvent.keyDown(window, { key: "b" });

    expect(second).toHaveBeenCalledTimes(1);
    addSpy.mockRestore();
  });

  it("ignores a missing target", () => {
    function MissingTargetProbe() {
      useEventListener(null, "change", () => {});

      return null;
    }

    expect(() => render(<MissingTargetProbe />)).not.toThrow();
  });
});
