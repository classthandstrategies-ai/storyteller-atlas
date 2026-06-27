import { describe, it, expect } from "vitest";
import {
  computeProvenance,
  TIER_COLOR,
  type ProvenanceInput,
} from "./provenance";

// A fully "bare" documented story; override one field at a time in each test.
const documented = (over: Partial<ProvenanceInput> = {}): ProvenanceInput => ({
  storyType: "documented",
  sourceCount: 0,
  confirms: 0,
  disputes: 0,
  isFeatured: false,
  ...over,
});

describe("computeProvenance — the epistemic firewall", () => {
  it("NEVER scores a legend as a documentary fact (the core product invariant)", () => {
    // Even maxed-out evidence cannot turn a legend into a scored fact.
    const p = computeProvenance({
      storyType: "legend",
      sourceCount: 5,
      confirms: 99,
      disputes: 0,
      isFeatured: true,
      corroborations: 9,
    });
    expect(p.tier).toBe("legend");
    expect(p.score).toBe(0);
    expect(p.label).toBe("Oral tradition");
  });

  it("a bare documented story lands in the low tier", () => {
    // 0.10 baseline + neutral verification (0.5 * 0.25 = 0.125) = 0.225
    const p = computeProvenance(documented());
    expect(p.score).toBeCloseTo(0.225, 5);
    expect(p.tier).toBe("low");
    expect(p.label).toBe("Needs corroboration");
  });

  it("sources raise confidence and cap at three", () => {
    const one = computeProvenance(documented({ sourceCount: 1 }));
    const three = computeProvenance(documented({ sourceCount: 3 }));
    const five = computeProvenance(documented({ sourceCount: 5 }));
    expect(three.score).toBeGreaterThan(one.score);
    expect(five.score).toBe(three.score); // capped at 3
    expect(three.score).toBeCloseTo(0.625, 5); // 0.225 baseline + 0.40 sources
    expect(three.tier).toBe("medium");
  });

  it("independent corroboration raises confidence and caps at three", () => {
    const base = computeProvenance(documented({ sourceCount: 3 }));
    const corrob = computeProvenance(
      documented({ sourceCount: 3, corroborations: 3 })
    );
    const more = computeProvenance(
      documented({ sourceCount: 3, corroborations: 10 })
    );
    expect(corrob.score - base.score).toBeCloseTo(0.15, 5);
    expect(more.score).toBe(corrob.score); // capped at 3
    expect(corrob.tier).toBe("high"); // 0.625 + 0.15 = 0.775
  });

  it("disputes lower the verification component", () => {
    const allConfirm = computeProvenance(
      documented({ confirms: 4, disputes: 0 })
    );
    const split = computeProvenance(documented({ confirms: 2, disputes: 2 }));
    expect(allConfirm.score).toBeGreaterThan(split.score);
  });

  it("a fully-evidenced documented story is well-corroborated (high, ~1.0)", () => {
    const p = computeProvenance(
      documented({
        sourceCount: 3,
        corroborations: 3,
        confirms: 10,
        disputes: 0,
        isFeatured: true,
      })
    );
    expect(p.score).toBeCloseTo(1.0, 5);
    expect(p.tier).toBe("high");
    expect(p.label).toBe("Well-corroborated");
  });

  it("score is monotonic — adding evidence never lowers it", () => {
    const steps: Partial<ProvenanceInput>[] = [
      {},
      { sourceCount: 1 },
      { sourceCount: 3 },
      { sourceCount: 3, corroborations: 1 },
      { sourceCount: 3, corroborations: 3 },
      { sourceCount: 3, corroborations: 3, isFeatured: true },
      { sourceCount: 3, corroborations: 3, isFeatured: true, confirms: 5 },
    ];
    let prev = -1;
    for (const over of steps) {
      const s = computeProvenance(documented(over)).score;
      expect(s).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
  });

  it("score is always clamped to [0, 1]", () => {
    for (const over of [
      {},
      { sourceCount: 99 },
      { corroborations: 99, confirms: 99, isFeatured: true },
      { disputes: 99 },
    ]) {
      const s = computeProvenance(documented(over)).score;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
  });

  it("corroborations is optional and defaults to zero", () => {
    const a = computeProvenance(documented({ sourceCount: 2 }));
    const b = computeProvenance(
      documented({ sourceCount: 2, corroborations: 0 })
    );
    expect(a.score).toBe(b.score);
  });

  it("tier thresholds: high >= 0.75 > medium >= 0.45 > low", () => {
    expect(
      computeProvenance(
        documented({ sourceCount: 3, corroborations: 3, confirms: 9 })
      ).tier
    ).toBe("high");
    expect(computeProvenance(documented({ sourceCount: 3 })).tier).toBe(
      "medium"
    );
    expect(computeProvenance(documented()).tier).toBe("low");
  });

  it("every tier has a color token", () => {
    for (const tier of ["high", "medium", "low", "legend"] as const) {
      expect(TIER_COLOR[tier]).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});
