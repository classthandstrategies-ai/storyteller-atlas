import { describe, it, expect } from "vitest";
import {
  rankCorroborations,
  type CorroborationGroup,
} from "./corroboration-rank";

// A valid candidate: documented, sourced, in a different town from ctx.
const row = (over: Record<string, any> = {}) => ({
  id: "x",
  title: "T",
  slug: "t",
  story_type: "documented",
  town_id: "town-other",
  sources: [{ title: "s" }],
  towns: { name: "Town Other" },
  ...over,
});

const ctx = { storyId: "SELF", townId: "SELF-TOWN" };

describe("rankCorroborations — independent-evidence rules", () => {
  it("excludes the story itself", () => {
    expect(
      rankCorroborations([{ rows: [row({ id: "SELF" })], basis: "x" }], ctx)
    ).toHaveLength(0);
  });

  it("excludes legends — facts corroborate facts, legends never do", () => {
    expect(
      rankCorroborations(
        [{ rows: [row({ id: "1", story_type: "legend" })], basis: "x" }],
        ctx
      )
    ).toHaveLength(0);
  });

  it("excludes documented stories with no sources", () => {
    expect(
      rankCorroborations(
        [{ rows: [row({ id: "1", sources: [] })], basis: "x" }],
        ctx
      )
    ).toHaveLength(0);
  });

  it("excludes same-town stories — corroboration must be independent", () => {
    expect(
      rankCorroborations(
        [{ rows: [row({ id: "1", town_id: "SELF-TOWN" })], basis: "x" }],
        ctx
      )
    ).toHaveLength(0);
  });

  it("accepts a documented, sourced, cross-town story and carries its basis + sourceCount", () => {
    const groups = [
      {
        rows: [row({ id: "1", sources: [{}, {}], towns: { name: "Pelling" } })],
        basis: "the Namgyal dynasty",
      },
    ];
    const r = rankCorroborations(groups, ctx);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({
      id: "1",
      basis: "the Namgyal dynasty",
      sourceCount: 2,
      town_name: "Pelling",
    });
  });

  it("dedupes across groups — the first (strongest) basis wins", () => {
    const dynasty: CorroborationGroup = {
      rows: [row({ id: "1" })],
      basis: "the Namgyal dynasty",
    };
    const tag: CorroborationGroup = {
      rows: [row({ id: "1" })],
      basis: "the theme “buddhism”",
    };
    const r = rankCorroborations([dynasty, tag], ctx);
    expect(r).toHaveLength(1);
    expect(r[0].basis).toBe("the Namgyal dynasty"); // dynasty group came first
  });

  it("preserves discovery order across groups (dynasty → tag → era)", () => {
    const groups = [
      { rows: [row({ id: "d" })], basis: "the Namgyal dynasty" },
      { rows: [row({ id: "t" })], basis: "the theme “buddhism”" },
      { rows: [row({ id: "e" })], basis: "the Medieval period" },
    ];
    expect(rankCorroborations(groups, ctx, 10).map((c) => c.id)).toEqual([
      "d",
      "t",
      "e",
    ]);
  });

  it("caps results at the limit", () => {
    const rows = ["a", "b", "c", "d", "e"].map((id) => row({ id }));
    const r = rankCorroborations([{ rows, basis: "x" }], ctx, 3);
    expect(r.map((c) => c.id)).toEqual(["a", "b", "c"]);
  });

  it("tolerates empty / missing groups and rows", () => {
    expect(rankCorroborations([], ctx)).toEqual([]);
    expect(
      rankCorroborations([{ rows: null as any, basis: "x" }], ctx)
    ).toEqual([]);
    expect(
      rankCorroborations([{ rows: [null, undefined], basis: "x" }], ctx)
    ).toEqual([]);
  });

  it("with no town (null townId), skips the cross-town exclusion", () => {
    const groups = [
      { rows: [row({ id: "1", town_id: "anything" })], basis: "x" },
    ];
    expect(
      rankCorroborations(groups, { storyId: "SELF", townId: null })
    ).toHaveLength(1);
  });
});
