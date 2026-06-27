import { describe, it, expect } from "vitest";
import {
  rankConnections,
  KIND_WEIGHT,
  type ConnectionGroup,
} from "./connections-rank";

const row = (over: Record<string, any> = {}) => ({
  id: "x",
  title: "T",
  slug: "t",
  summary: "s",
  era: "medieval",
  category: "temple_monument",
  story_type: "documented",
  header_image_url: null,
  town_id: "town-other",
  towns: { name: "Town Other" },
  ...over,
});

const ctx = { storyId: "SELF", townId: "SELF-TOWN" };
const g = (
  kind: ConnectionGroup["kind"],
  reason: string,
  rows: any[]
): ConnectionGroup => ({ rows, kind, reason });

describe("rankConnections — weighted dedup + ordering", () => {
  it("excludes the story itself and same-town stories", () => {
    const groups = [
      g("dynasty", "d", [
        row({ id: "SELF" }),
        row({ id: "same", town_id: "SELF-TOWN" }),
      ]),
    ];
    expect(rankConnections(groups, ctx)).toHaveLength(0);
  });

  it("orders by weight: dynasty(100) > tag(50) > theme(20)", () => {
    const groups = [
      g("theme", "Same era and theme", [row({ id: "th" })]),
      g("tag", "tag", [row({ id: "tg" })]),
      g("dynasty", "Through the X dynasty", [row({ id: "dy" })]),
    ];
    expect(rankConnections(groups, ctx, 10).map((c) => c.id)).toEqual([
      "dy",
      "tg",
      "th",
    ]);
  });

  it("dedupes to the strongest connection regardless of group order", () => {
    // tag seen first (50), then dynasty (100) → must upgrade to dynasty
    const upgrade = rankConnections(
      [
        g("tag", "tag-reason", [row({ id: "1" })]),
        g("dynasty", "dynasty-reason", [row({ id: "1" })]),
      ],
      ctx
    );
    expect(upgrade).toHaveLength(1);
    expect(upgrade[0]).toMatchObject({
      weight: 100,
      kind: "dynasty",
      reason: "dynasty-reason",
    });

    // dynasty seen first (100), then tag (50) → must KEEP dynasty
    const keep = rankConnections(
      [
        g("dynasty", "dynasty-reason", [row({ id: "1" })]),
        g("tag", "tag-reason", [row({ id: "1" })]),
      ],
      ctx
    );
    expect(keep[0]).toMatchObject({ weight: 100, reason: "dynasty-reason" });
  });

  it("carries the row fields + group reason/kind/weight onto the Connection", () => {
    const r = rankConnections(
      [
        g("dynasty", "Through the Chola dynasty", [
          row({ id: "1", title: "Hampi", towns: { name: "Hampi" } }),
        ]),
      ],
      ctx
    );
    expect(r[0]).toMatchObject({
      id: "1",
      title: "Hampi",
      town_name: "Hampi",
      reason: "Through the Chola dynasty",
      kind: "dynasty",
      weight: KIND_WEIGHT.dynasty,
      era: "medieval",
      category: "temple_monument",
    });
  });

  it("caps at the limit after sorting by weight", () => {
    const groups = [
      g("dynasty", "d", [row({ id: "a" }), row({ id: "b" })]),
      g("tag", "t", [row({ id: "c" }), row({ id: "d" })]),
    ];
    const r = rankConnections(groups, ctx, 3);
    expect(r).toHaveLength(3);
    expect(r.map((c) => c.weight)).toEqual([100, 100, 50]); // sorted, capped
  });

  it("tolerates empty / missing groups and rows", () => {
    expect(rankConnections([], ctx)).toEqual([]);
    expect(rankConnections([g("tag", "t", null as any)], ctx)).toEqual([]);
    expect(rankConnections([g("tag", "t", [null, undefined])], ctx)).toEqual(
      []
    );
  });

  it("with no town (null townId), keeps cross-town logic from excluding", () => {
    const r = rankConnections(
      [g("tag", "t", [row({ id: "1", town_id: "anything" })])],
      { storyId: "SELF", townId: null }
    );
    expect(r).toHaveLength(1);
  });
});
