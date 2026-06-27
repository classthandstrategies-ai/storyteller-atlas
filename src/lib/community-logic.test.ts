import { describe, it, expect } from "vitest";
import {
  isValidVote,
  isValidReactionType,
  computeVerificationCounts,
  groupReactions,
  threadComments,
} from "./community-logic";

const REACTION_KEYS = ["diya", "temple", "sword", "scroll", "namaste"] as const;

describe("vote validation", () => {
  it.each(["confirm", "dispute"])("%s is valid", (v) => {
    expect(isValidVote(v)).toBe(true);
  });

  it.each(["maybe", "", "CONFIRM", null, undefined, "abstain"])(
    "%s is invalid",
    (v) => {
      expect(isValidVote(v as any)).toBe(false);
    }
  );
});

describe("reaction-type validation", () => {
  it.each(REACTION_KEYS)("%s is valid", (r) => {
    expect(isValidReactionType(r)).toBe(true);
  });

  it.each(["❤️", "like", "", "diya " as any, "DIYA" as any])(
    "%s is invalid",
    (v) => {
      expect(isValidReactionType(v as any)).toBe(false);
    }
  );
});

describe("computeVerificationCounts", () => {
  it("empty array → all zero", () => {
    expect(computeVerificationCounts([])).toEqual({
      confirms: 0,
      disputes: 0,
      total: 0,
    });
  });

  it("tallies confirms and disputes separately", () => {
    const rows = [
      { vote: "confirm" },
      { vote: "confirm" },
      { vote: "dispute" },
      { vote: "dispute" },
      { vote: "dispute" },
    ];
    expect(computeVerificationCounts(rows)).toEqual({
      confirms: 2,
      disputes: 3,
      total: 5,
    });
  });
});

describe("groupReactions", () => {
  it("empty → empty map", () => {
    expect(groupReactions([])).toEqual({});
  });

  it("groups by reaction_type", () => {
    const rows = [
      { reaction_type: "diya" },
      { reaction_type: "temple" },
      { reaction_type: "diya" },
    ];
    expect(groupReactions(rows)).toEqual({ diya: 2, temple: 1 });
  });
});

describe("threadComments", () => {
  it("empty → empty", () => {
    expect(threadComments([])).toEqual([]);
  });

  it("flat (all top-level, no parent_id)", () => {
    const rows = [{ id: "1" }, { id: "2" }];
    const t = threadComments(rows);
    expect(t).toHaveLength(2);
    expect(t.map((c) => c.replies.length)).toEqual([0, 0]);
  });

  it("nests replies under their parent", () => {
    const rows = [{ id: "1" }, { id: "2", parent_id: "1" }];
    const t = threadComments(rows);
    expect(t).toHaveLength(1);
    expect(t[0].id).toBe("1");
    expect(t[0].replies).toHaveLength(1);
    expect(t[0].replies[0].id).toBe("2");
  });

  it("orphan (unknown parent_id) goes to top level", () => {
    const rows = [{ id: "1", parent_id: "missing" }];
    const t = threadComments(rows);
    expect(t).toHaveLength(1);
    expect(t[0].id).toBe("1");
  });
});
