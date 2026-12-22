import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FullscreenButton } from "./FullscreenButton";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";

function setup(options: {
  fullscreen: boolean;
  userAgent?: string;
  standalone?: boolean;
}) {
  Object.defineProperty(document, "fullscreenEnabled", {
    configurable: true,
    value: options.fullscreen,
  });
  if (options.userAgent)
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(options.userAgent);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("standalone") && Boolean(options.standalone),
    media: query,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  render(<FullscreenButton />);
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "fullscreenEnabled");
  Reflect.deleteProperty(document.documentElement, "requestFullscreen");
});

describe("FullscreenButton", () => {
  it("goes fullscreen where the browser allows it", () => {
    const request = vi.fn().mockResolvedValue(undefined);
    document.documentElement.requestFullscreen = request;
    setup({ fullscreen: true });
    fireEvent.click(screen.getByRole("button"));
    expect(request).toHaveBeenCalledOnce();
    expect(screen.queryByText("layout.iosFullscreen.title")).toBeNull();
  });

  it("explains the Home Screen route on iPhone", () => {
    setup({ fullscreen: false, userAgent: IPHONE });
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText("layout.iosFullscreen.add")).toBeInTheDocument();
  });

  it("disappears once the iPhone runs the game from the Home Screen", () => {
    setup({ fullscreen: false, userAgent: IPHONE, standalone: true });
    expect(screen.queryByRole("button")).toBeNull();
  });
});
