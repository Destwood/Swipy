import { describe, expect, it } from "vitest";
import { resolveSwipe } from "./use-card-swipe";

describe("resolveSwipe", () => {
  it("commits past the distance threshold regardless of speed", () => {
    expect(resolveSwipe(120, 0)).toBe("like");
    expect(resolveSwipe(-120, 0)).toBe("dislike");
  });

  it("commits a short fast flick in its direction", () => {
    expect(resolveSwipe(60, 0.8)).toBe("like");
    expect(resolveSwipe(-60, -0.8)).toBe("dislike");
  });

  it("ignores a slow short drag", () => {
    expect(resolveSwipe(60, 0.1)).toBeNull();
    expect(resolveSwipe(-60, -0.1)).toBeNull();
  });

  it("ignores a flick that is too short or goes back the other way", () => {
    expect(resolveSwipe(20, 1)).toBeNull();
    expect(resolveSwipe(60, -0.9)).toBeNull();
  });
});
