import { describe, expect, it } from "vitest";
import {
  addCustomEntry,
  parseCustomEntries,
  removeCustomEntry,
} from "./custom-entries";

describe("custom entries", () => {
  it("adds a trimmed entry at the top", () => {
    const first = addCustomEntry([], { title: "  Tetris ", kind: "game" }, "a", 1);
    const second = addCustomEntry(first, { title: "Heat", kind: "movie" }, "b", 2);
    expect(second.map((entry) => entry.title)).toEqual(["Heat", "Tetris"]);
  });

  it("ignores empty titles and same-kind duplicates", () => {
    const base = addCustomEntry([], { title: "Tetris", kind: "game" }, "a", 1);
    expect(addCustomEntry(base, { title: "   ", kind: "game" }, "b", 2)).toBe(base);
    expect(addCustomEntry(base, { title: "tetris", kind: "game" }, "c", 3)).toBe(base);
    expect(addCustomEntry(base, { title: "tetris", kind: "movie" }, "d", 4)).toHaveLength(2);
  });

  it("removes by id", () => {
    const base = addCustomEntry([], { title: "Tetris", kind: "game" }, "a", 1);
    expect(removeCustomEntry(base, "a")).toEqual([]);
  });

  it("parses stored data defensively", () => {
    expect(parseCustomEntries(null)).toEqual([]);
    expect(parseCustomEntries("not json")).toEqual([]);
    expect(parseCustomEntries('{"a":1}')).toEqual([]);
    const parsed = parseCustomEntries(
      JSON.stringify([{ id: "a", title: "X", kind: "bogus" }, { id: 1 }, null]),
    );
    expect(parsed).toEqual([
      { id: "a", title: "X", kind: "other", note: "", createdAt: 0 },
    ]);
  });
});
