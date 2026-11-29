import { describe, expect, it } from "vitest";
import { lineupAt } from "../../src/helpers/now/lineup";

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
