import { render, screen } from "@testing-library/react";

import App from "@/components/App";

import { mockPhoneOrientation } from "@test/helpers/phoneOrientation";

const originalMatchMedia = window.matchMedia;

describe("App", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("covers the view with the rotate overlay in phone landscape", () => {
    const rotatePhone = mockPhoneOrientation();
    render(<App />);
    const main = screen.getByRole("main");
    expect(screen.queryByText("Rotate your phone")).not.toBeInTheDocument();

    rotatePhone(true);
    expect(screen.getByText("Rotate your phone")).toBeInTheDocument();
    expect(main.closest("[inert]")).toBeInTheDocument();

    rotatePhone(false);
    expect(screen.queryByText("Rotate your phone")).not.toBeInTheDocument();
    // The same element, so the view kept its state.
    expect(screen.getByRole("main")).toBe(main);
    expect(main.closest("[inert]")).not.toBeInTheDocument();
  });

  it("shows the rotate overlay right away when opened in landscape", () => {
    mockPhoneOrientation(true);
    render(<App />);
    expect(screen.getByText("Rotate your phone")).toBeInTheDocument();
  });
});
