import { describe, it, expect } from "vitest";
import {
  CONTRIBUTION_POINTS,
  computeHeritageScore,
  roleForScore,
  progressToNextRole,
  ROLE_THRESHOLDS,
  ROLE_LADDER,
  type ContributionCounts,
} from "./heritage-score";

// ── Contribution point values ──────────────────────────────────────

describe("CONTRIBUTION_POINTS", () => {
  it("stories are worth 10 points each", () => {
    expect(CONTRIBUTION_POINTS.stories).toBe(10);
  });

  it("featured stories are worth 20 points each", () => {
    expect(CONTRIBUTION_POINTS.featuredStories).toBe(20);
  });

  it("tours are worth 8 points each", () => {
    expect(CONTRIBUTION_POINTS.tours).toBe(8);
  });

  it("verifications are worth 1 point each", () => {
    expect(CONTRIBUTION_POINTS.verifications).toBe(1);
  });

  it("corrections are worth 5 points each", () => {
    expect(CONTRIBUTION_POINTS.corrections).toBe(5);
  });

  it("comments are worth 2 points each", () => {
    expect(CONTRIBUTION_POINTS.comments).toBe(2);
  });

  it("elders are worth 5 points each", () => {
    expect(CONTRIBUTION_POINTS.elders).toBe(5);
  });

  it("oral histories are worth 5 points each", () => {
    expect(CONTRIBUTION_POINTS.oralHistories).toBe(5);
  });
});

// ── computeHeritageScore ───────────────────────────────────────────

describe("computeHeritageScore", () => {
  it("returns 0 when all counts are zero", () => {
    const counts: ContributionCounts = {
      stories: 0,
      featuredStories: 0,
      tours: 0,
      verifications: 0,
      corrections: 0,
      comments: 0,
      elders: 0,
      oralHistories: 0,
    };
    expect(computeHeritageScore(counts)).toBe(0);
  });

  it("computes score for a single story", () => {
    const counts: ContributionCounts = {
      stories: 1,
      featuredStories: 0,
      tours: 0,
      verifications: 0,
      corrections: 0,
      comments: 0,
      elders: 0,
      oralHistories: 0,
    };
    expect(computeHeritageScore(counts)).toBe(10);
  });

  it("computes score for a single featured story", () => {
    const counts: ContributionCounts = {
      stories: 0,
      featuredStories: 1,
      tours: 0,
      verifications: 0,
      corrections: 0,
      comments: 0,
      elders: 0,
      oralHistories: 0,
    };
    expect(computeHeritageScore(counts)).toBe(20);
  });

  it("computes score for multiple contribution types", () => {
    const counts: ContributionCounts = {
      stories: 3,
      featuredStories: 1,
      tours: 2,
      verifications: 10,
      corrections: 4,
      comments: 5,
      elders: 2,
      oralHistories: 1,
    };
    // 3*10 + 1*20 + 2*8 + 10*1 + 4*5 + 5*2 + 2*5 + 1*5
    // 30 + 20 + 16 + 10 + 20 + 10 + 10 + 5 = 121
    expect(computeHeritageScore(counts)).toBe(121);
  });

  it("accumulates total correctly for a prolific contributor", () => {
    const counts: ContributionCounts = {
      stories: 20,
      featuredStories: 5,
      tours: 10,
      verifications: 100,
      corrections: 30,
      comments: 50,
      elders: 15,
      oralHistories: 12,
    };
    // 20*10 + 5*20 + 10*8 + 100*1 + 30*5 + 50*2 + 15*5 + 12*5
    // 200 + 100 + 80 + 100 + 150 + 100 + 75 + 60 = 865
    expect(computeHeritageScore(counts)).toBe(865);
  });
});

// ── Role thresholds ────────────────────────────────────────────────

describe("ROLE_THRESHOLDS", () => {
  it("explorer starts at 0", () => {
    expect(ROLE_THRESHOLDS.explorer).toBe(0);
  });

  it("storyteller threshold is 50", () => {
    expect(ROLE_THRESHOLDS.storyteller).toBe(50);
  });

  it("curator threshold is 150", () => {
    expect(ROLE_THRESHOLDS.curator).toBe(150);
  });

  it("guardian threshold is 300", () => {
    expect(ROLE_THRESHOLDS.guardian).toBe(300);
  });

  it("thresholds are strictly increasing", () => {
    for (let i = 1; i < ROLE_LADDER.length; i++) {
      const prev = ROLE_THRESHOLDS[ROLE_LADDER[i - 1]];
      const current = ROLE_THRESHOLDS[ROLE_LADDER[i]];
      expect(current).toBeGreaterThan(prev);
    }
  });
});

// ── ROLE_LADDER ordering ──────────────────────────────────────────

describe("ROLE_LADDER", () => {
  it("has exactly 4 roles in ascending order", () => {
    expect(ROLE_LADDER).toEqual([
      "explorer",
      "storyteller",
      "curator",
      "guardian",
    ]);
  });
});

// ── roleForScore ───────────────────────────────────────────────────

describe("roleForScore", () => {
  it("returns explorer at score 0", () => {
    expect(roleForScore(0)).toBe("explorer");
  });

  it("returns explorer at score 49 (just below storyteller)", () => {
    expect(roleForScore(49)).toBe("explorer");
  });

  it("returns storyteller at exactly 50 (at threshold)", () => {
    expect(roleForScore(50)).toBe("storyteller");
  });

  it("returns storyteller at score 51", () => {
    expect(roleForScore(51)).toBe("storyteller");
  });

  it("returns storyteller at score 149 (just below curator)", () => {
    expect(roleForScore(149)).toBe("storyteller");
  });

  it("returns curator at exactly 150 (at threshold)", () => {
    expect(roleForScore(150)).toBe("curator");
  });

  it("returns curator at score 151", () => {
    expect(roleForScore(151)).toBe("curator");
  });

  it("returns curator at score 299 (just below guardian)", () => {
    expect(roleForScore(299)).toBe("curator");
  });

  it("returns guardian at exactly 300 (at threshold)", () => {
    expect(roleForScore(300)).toBe("guardian");
  });

  it("returns guardian at score 301", () => {
    expect(roleForScore(301)).toBe("guardian");
  });

  it("returns guardian at very high scores (e.g. 1000)", () => {
    expect(roleForScore(1000)).toBe("guardian");
  });

  it("handles negative scores gracefully (returns explorer)", () => {
    expect(roleForScore(-10)).toBe("explorer");
  });
});

// ── progressToNextRole ─────────────────────────────────────────────

describe("progressToNextRole", () => {
  // ── Explorer → Storyteller ──
  it("shows 0% progress at the start of explorer", () => {
    const result = progressToNextRole(0);
    expect(result.currentRole).toBe("explorer");
    expect(result.nextRole).toBe("storyteller");
    expect(result.currentThreshold).toBe(0);
    expect(result.nextThreshold).toBe(50);
    expect(result.progress).toBe(0);
    expect(result.pointsToNext).toBe(50);
  });

  it("shows 50% progress halfway through explorer", () => {
    const result = progressToNextRole(25);
    expect(result.currentRole).toBe("explorer");
    expect(result.nextRole).toBe("storyteller");
    expect(result.progress).toBe(0.5);
    expect(result.pointsToNext).toBe(25);
  });

  it("shows 98% progress one point before storyteller", () => {
    const result = progressToNextRole(49);
    expect(result.currentRole).toBe("explorer");
    expect(result.nextRole).toBe("storyteller");
    expect(result.progress).toBe(49 / 50);
    expect(result.pointsToNext).toBe(1);
  });

  it("shows 0% progress at exactly storyteller threshold", () => {
    const result = progressToNextRole(50);
    expect(result.currentRole).toBe("storyteller");
    expect(result.nextRole).toBe("curator");
    expect(result.currentThreshold).toBe(50);
    expect(result.nextThreshold).toBe(150);
    expect(result.progress).toBe(0);
    expect(result.pointsToNext).toBe(100);
  });

  // ── Storyteller → Curator ──
  it("shows 50% progress halfway through storyteller", () => {
    const result = progressToNextRole(100);
    expect(result.currentRole).toBe("storyteller");
    expect(result.nextRole).toBe("curator");
    expect(result.progress).toBe(0.5);
    expect(result.pointsToNext).toBe(50);
  });

  it("shows near-complete progress one point before curator", () => {
    const result = progressToNextRole(149);
    expect(result.currentRole).toBe("storyteller");
    expect(result.nextRole).toBe("curator");
    expect(result.progress).toBe(99 / 100);
    expect(result.pointsToNext).toBe(1);
  });

  // ── Curator → Guardian ──
  it("shows 0% progress at exactly curator threshold", () => {
    const result = progressToNextRole(150);
    expect(result.currentRole).toBe("curator");
    expect(result.nextRole).toBe("guardian");
    expect(result.currentThreshold).toBe(150);
    expect(result.nextThreshold).toBe(300);
    expect(result.progress).toBe(0);
    expect(result.pointsToNext).toBe(150);
  });

  it("shows 50% progress halfway through curator", () => {
    const result = progressToNextRole(225);
    expect(result.currentRole).toBe("curator");
    expect(result.nextRole).toBe("guardian");
    expect(result.progress).toBe(0.5);
    expect(result.pointsToNext).toBe(75);
  });

  it("shows near-complete progress one point before guardian", () => {
    const result = progressToNextRole(299);
    expect(result.currentRole).toBe("curator");
    expect(result.nextRole).toBe("guardian");
    expect(result.progress).toBe(149 / 150);
    expect(result.pointsToNext).toBe(1);
  });

  // ── Guardian (max role) ──
  it("shows 100% progress at guardian with no next role", () => {
    const result = progressToNextRole(300);
    expect(result.currentRole).toBe("guardian");
    expect(result.nextRole).toBeNull();
    expect(result.currentThreshold).toBe(300);
    expect(result.nextThreshold).toBeNull();
    expect(result.progress).toBe(1);
    expect(result.pointsToNext).toBe(0);
  });

  it("shows 100% progress well beyond guardian", () => {
    const result = progressToNextRole(500);
    expect(result.currentRole).toBe("guardian");
    expect(result.nextRole).toBeNull();
    expect(result.progress).toBe(1);
    expect(result.pointsToNext).toBe(0);
  });
});

// ── Integration: role ladder consistency ───────────────────────────

describe("role ladder consistency", () => {
  it("every role in ROLE_LADDER has a threshold in ROLE_THRESHOLDS", () => {
    for (const role of ROLE_LADDER) {
      expect(ROLE_THRESHOLDS[role]).toBeDefined();
      expect(typeof ROLE_THRESHOLDS[role]).toBe("number");
    }
  });

  it("no extra thresholds exist beyond the role ladder", () => {
    const ladderRoles = new Set(ROLE_LADDER);
    for (const role of Object.keys(ROLE_THRESHOLDS)) {
      expect(ladderRoles.has(role as (typeof ROLE_LADDER)[number])).toBe(true);
    }
  });
});
