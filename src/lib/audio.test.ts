import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const preferences = vi.hoisted(() => ({ music: 0, effects: 0 }));
vi.mock("./audio-preferences", () => ({
  readAudioPreferences: () => preferences,
}));
beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  preferences.music = 0;
  preferences.effects = 0;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
describe("audio lifecycle", () => {
  it("does not allocate an AudioContext while effects are muted", async () => {
    const context = vi.fn();
    vi.stubGlobal("AudioContext", context);
    const { playSound } = await import("./sound");
    playSound("BUTTON_CLICK");
    playSound("ENEMY_HIT");
    expect(context).not.toHaveBeenCalled();
  });
  it("loads no muted music, resumes the latest scene, and disposes its track on mute", async () => {
    const pause = vi.fn(),
      load = vi.fn(),
      removeAttribute = vi.fn();
    const audio = vi.fn().mockImplementation((src: string) => ({
      src,
      volume: 0,
      loop: false,
      play: vi.fn().mockResolvedValue(undefined),
      pause,
      load,
      removeAttribute,
      addEventListener: vi.fn(),
    }));
    vi.stubGlobal("Audio", audio);
    const music = await import("./music");
    music.startMusic("combat");
    music.startMusic("boss");
    expect(audio).not.toHaveBeenCalled();
    preferences.music = 0.5;
    music.refreshMusicVolume();
    await Promise.resolve();
    expect(audio).toHaveBeenCalledOnce();
    expect(audio).toHaveBeenCalledWith("/sounds/music/boss.ogg");
    preferences.music = 0;
    music.refreshMusicVolume();
    expect(pause).toHaveBeenCalledOnce();
    expect(removeAttribute).toHaveBeenCalledWith("src");
    expect(load).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
  it.each([
    ["suspended", 1],
    ["interrupted", 1],
    ["running", 0],
  ])("hears effects again when the sound is %s", async (state, resumed) => {
    preferences.effects = 0.5;
    const resume = vi.fn().mockResolvedValue(undefined);
    const param = {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    };
    const node = () => ({
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      gain: param,
      frequency: param,
    });
    vi.stubGlobal(
      "AudioContext",
      vi.fn().mockImplementation(() => ({
        state,
        resume,
        currentTime: 0,
        destination: {},
        createOscillator: node,
        createGain: node,
      }))
    );
    const { playSound } = await import("./sound");
    playSound("BUTTON_CLICK");
    expect(resume).toHaveBeenCalledTimes(resumed);
  });
  it("starts the music again when the page comes back after a call", async () => {
    preferences.music = 0.5;
    const tracks: Array<{ paused: boolean }> = [];
    const audio = vi.fn().mockImplementation((src: string) => {
      const track = {
        src,
        paused: true,
        play: vi.fn(() => {
          track.paused = false;
          return Promise.resolve();
        }),
        pause: vi.fn(() => void (track.paused = true)),
        load: vi.fn(),
        removeAttribute: vi.fn(),
        addEventListener: vi.fn(),
      };
      tracks.push(track);
      return track;
    });
    vi.stubGlobal("Audio", audio);
    const music = await import("./music");
    const comeBack = () =>
      document.dispatchEvent(new Event("visibilitychange"));
    music.startMusic("boss");
    await Promise.resolve();
    comeBack();
    expect(audio).toHaveBeenCalledOnce();

    tracks[0]!.paused = true;
    comeBack();
    expect(audio).toHaveBeenCalledTimes(2);
    expect(tracks[1]!.paused).toBe(false);

    music.stopMusic(0);
    comeBack();
    expect(audio).toHaveBeenCalledTimes(2);
  });
});
