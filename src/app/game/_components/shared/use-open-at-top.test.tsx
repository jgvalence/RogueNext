import { cleanup, render, screen } from "@testing-library/react";
import { useEffect, useRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { useOpenAtTop } from "./use-open-at-top";

afterEach(cleanup);

/** Like the map: centres on the player once it is on the page. */
function CentredMap() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scroller = ref.current?.closest<HTMLElement>("[data-game-scroll]");
    if (scroller) scroller.scrollTop = 640;
  }, []);
  return <div ref={ref} />;
}

function Shell({ screenKey, clock }: { screenKey: string; clock: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useOpenAtTop(ref, screenKey);
  return (
    <div data-game-scroll data-testid="scroller" ref={ref}>
      {clock}
      {screenKey === "MAP" && <CentredMap />}
    </div>
  );
}

describe("useOpenAtTop", () => {
  it("opens each new screen at the top of the shared scrolling area", () => {
    const { rerender } = render(<Shell screenKey="MAP" clock={0} />);
    const scroller = screen.getByTestId("scroller");
    expect(scroller.scrollTop).toBe(640);
    for (const screenKey of ["MERCHANT", "SPECIAL", "PRE_BOSS"]) {
      scroller.scrollTop = 640;
      rerender(<Shell screenKey={screenKey} clock={0} />);
      expect(scroller.scrollTop, screenKey).toBe(0);
    }
  });

  it("leaves the player's scrolling alone while the screen stays the same", () => {
    const { rerender } = render(<Shell screenKey="MERCHANT" clock={0} />);
    const scroller = screen.getByTestId("scroller");
    scroller.scrollTop = 300;
    // The run clock renders the page every second.
    rerender(<Shell screenKey="MERCHANT" clock={1} />);
    expect(scroller.scrollTop).toBe(300);
  });

  it("still lets the map centre on the player", () => {
    const { rerender } = render(<Shell screenKey="MERCHANT" clock={0} />);
    rerender(<Shell screenKey="MAP" clock={0} />);
    expect(screen.getByTestId("scroller").scrollTop).toBe(640);
  });
});
