import { describe, expect, it } from "vitest";
import {
  lineupAt,
  liveSlot,
  neighbors,
  slotsOf,
} from "../../src/helpers/now/lineup";

const session = (id: string, start: string, end: string) => ({
  id,
  startsAt: `2026-11-30T${start}:00+02:00`,
  endsAt: `2026-11-30T${end}:00+02:00`,
});

const SESSIONS = [
  session("a1", "11:10", "11:40"),
  session("b1", "11:10", "11:40"),
  session("c1", "11:10", "11:40"),
  session("a2", "11:50", "12:20"),
  session("b2", "11:50", "12:20"),
  session("l1", "14:40", "14:45"),
  session("l2", "14:45", "14:50"),
];

const at = (time: string) => {
  const { state, sessions } = lineupAt(
    SESSIONS,
    new Date(`2026-11-30T${time}:00+02:00`),
  );
  return { state, ids: sessions.map((s) => s.id) };
};

describe("lineupAt", () => {
  it("shows the sessions on stage", () => {
    expect(at("11:15")).toEqual({ state: "now", ids: ["a1", "b1", "c1"] });
  });

  it("counts a session from its first minute, not its last", () => {
    expect(at("11:10")).toEqual({ state: "now", ids: ["a1", "b1", "c1"] });
    expect(at("11:40")).toEqual({ state: "next", ids: ["a2", "b2"] });
  });

  it("shows the next slot between slots and before the conference", () => {
    expect(at("12:30")).toEqual({ state: "next", ids: ["l1"] });
    expect(at("08:00")).toEqual({ state: "next", ids: ["a1", "b1", "c1"] });
  });

  it("moves through back-to-back lightning talks", () => {
    expect(at("14:44")).toEqual({ state: "now", ids: ["l1"] });
    expect(at("14:45")).toEqual({ state: "now", ids: ["l2"] });
  });

  it("is over after the last session", () => {
    expect(at("18:00")).toEqual({ state: "over", ids: [] });
  });
});

describe("slotsOf", () => {
  it("groups sessions by start time, in order", () => {
    const shuffled = [SESSIONS[3], SESSIONS[0], SESSIONS[6], SESSIONS[1]];
    expect(slotsOf(shuffled).map((slot) => slot.map((s) => s.id))).toEqual([
      ["a1", "b1"],
      ["a2"],
      ["l2"],
    ]);
  });
});

describe("liveSlot", () => {
  const slots = slotsOf(SESSIONS);
  const at = (time: string) =>
    liveSlot(slots, new Date(`2026-11-30T${time}:00+02:00`));

  it("points at the slot on stage", () => {
    expect(at("11:15")).toEqual({ index: 0, state: "now" });
    expect(at("14:46")).toEqual({ index: 3, state: "now" });
  });

  it("points at the next slot between slots", () => {
    expect(at("12:30")).toEqual({ index: 2, state: "next" });
  });

  it("points at the last slot once it's over", () => {
    expect(at("18:00")).toEqual({ index: 3, state: "over" });
  });
});

describe("neighbors", () => {
  // [a1 b1 c1] [a2 b2] [l1] [l2]
  const slots = slotsOf(SESSIONS);
  const ids = (i: number, j: number) =>
    Object.fromEntries(
      Object.entries(neighbors(slots, i, j)).map(([k, v]) => [k, v?.id]),
    );

  it("moves sideways within the slot, without wrapping", () => {
    expect(ids(0, 0)).toMatchObject({ left: undefined, right: "b1" });
    expect(ids(0, 2)).toMatchObject({ left: "b1", right: undefined });
  });

  it("keeps the column when moving between slots", () => {
    expect(ids(0, 1)).toMatchObject({ up: undefined, down: "b2" });
    expect(ids(1, 0)).toMatchObject({ up: "a1", down: "l1" });
  });

  it("falls back to the last session of a smaller slot", () => {
    expect(ids(0, 2)).toMatchObject({ down: "b2" });
    expect(ids(1, 1)).toMatchObject({ down: "l1" });
    expect(ids(3, 0)).toMatchObject({ up: "l1", down: undefined });
  });
});
