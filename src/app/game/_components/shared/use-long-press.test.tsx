import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LONG_PRESS_MS, useLongPress } from "./use-long-press";

function Card({ onRead, onTap }: { onRead: () => void; onTap: () => void }) {
  const longPress = useLongPress(onRead, { ignore: ".actions" });
  return (
    <div data-testid="card" onClick={onTap} {...longPress}>
      <button type="button">carte</button>
      <button type="button" className="actions">
        lire
      </button>
    </div>
  );
}

function setup() {
  const onRead = vi.fn();
  const onTap = vi.fn();
  render(<Card onRead={onRead} onTap={onTap} />);
  return { onRead, onTap, face: screen.getByText("carte") };
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("useLongPress", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("reads on a hold and drops the click that follows, then taps work again", () => {
    const { onRead, onTap, face } = setup();
    fireEvent.pointerDown(face, { pointerType: "touch" });
    wait(LONG_PRESS_MS);
    expect(onRead).toHaveBeenCalledOnce();
    fireEvent.pointerUp(face);
    fireEvent.click(face);
    expect(onTap).not.toHaveBeenCalled();

    wait(200);
    fireEvent.click(face);
    expect(onTap).toHaveBeenCalledOnce();
  });

  it("leaves a short tap alone", () => {
    const { onRead, onTap, face } = setup();
    fireEvent.pointerDown(face, { pointerType: "touch" });
    wait(100);
    fireEvent.pointerUp(face);
    fireEvent.click(face);
    wait(LONG_PRESS_MS);
    expect(onRead).not.toHaveBeenCalled();
    expect(onTap).toHaveBeenCalledOnce();
  });

  it("gives up when the finger is taken over by scrolling", () => {
    const { onRead, face } = setup();
    fireEvent.pointerDown(face, { pointerType: "touch" });
    fireEvent.pointerCancel(face);
    wait(LONG_PRESS_MS);
    expect(onRead).not.toHaveBeenCalled();
  });

  it("ignores the buttons that have their own action", () => {
    const { onRead } = setup();
    fireEvent.pointerDown(screen.getByText("lire"), { pointerType: "touch" });
    wait(LONG_PRESS_MS);
    expect(onRead).not.toHaveBeenCalled();
  });
});
