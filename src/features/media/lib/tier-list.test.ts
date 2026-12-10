import { describe, expect, it } from "vitest";
import {
  assignTier,
  groupByTier,
  parseTierAssignments,
} from "./tier-list";

describe("tier list", () => {
  it("assigns, moves and clears a tier without mutating", () => {
    const base = {};
    const first = assignTier(base, "a", "S");
    expect(base).toEqual({});
    expect(assignTier(first, "a", "C")).toEqual({ a: "C" });
    expect(assignTier(first, "a", null)).toEqual({});
  });

  it("groups items and keeps unranked ones", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
    const { tiers, unranked } = groupByTier(items, { a: "S", c: "S" });
    expect(tiers.S.map((item) => item.id)).toEqual(["a", "c"]);
    expect(tiers.A).toEqual([]);
    expect(unranked.map((item) => item.id)).toEqual(["b"]);
  });

  it("drops invalid stored values", () => {
    expect(parseTierAssignments("[]")).toEqual({});
    expect(parseTierAssignments("nope")).toEqual({});
    expect(parseTierAssignments('{"a":"S","b":"Z","c":1}')).toEqual({ a: "S" });
  });
});
