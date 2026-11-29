// Which sessions to show at a given moment: the ones on stage now, or, between
// slots and before the conference, the ones starting next.

export interface Timed {
  /** ISO 8601 with an offset. */
  startsAt: string;
  endsAt: string;
}

export interface Lineup<T> {
  state: "now" | "next" | "over";
  sessions: T[];
}

export function lineupAt<T extends Timed>(sessions: T[], now: Date): Lineup<T> {
  const t = now.getTime();
  const start = (s: T) => new Date(s.startsAt).getTime();
  const end = (s: T) => new Date(s.endsAt).getTime();

  const live = sessions.filter((s) => start(s) <= t && t < end(s));
  if (live.length) return { state: "now", sessions: live };

  const upcoming = sessions.filter((s) => start(s) > t);
  if (!upcoming.length) return { state: "over", sessions: [] };
  const first = Math.min(...upcoming.map(start));
  return {
    state: "next",
    sessions: upcoming.filter((s) => start(s) === first),
  };
}

/** Sessions grouped by start time, in time order: what Up/Down steps through. */
export function slotsOf<T extends Timed>(sessions: T[]): T[][] {
  const byStart = new Map<number, T[]>();
  for (const s of sessions) {
    const key = new Date(s.startsAt).getTime();
    byStart.set(key, [...(byStart.get(key) ?? []), s]);
  }
  return [...byStart.entries()].sort(([a], [b]) => a - b).map(([, v]) => v);
}

/**
 * The slot the clock points at: the one on stage, else the next one. After the
 * conference it's the last slot, so there is still something to browse.
 */
export function liveSlot<T extends Timed>(
  slots: T[][],
  now: Date,
): { index: number; state: Lineup<T>["state"] } {
  const { state, sessions } = lineupAt(slots.flat(), now);
  const index =
    state === "over"
      ? slots.length - 1
      : slots.findIndex((slot) => slot.includes(sessions[0]));
  return { index, state };
}

/**
 * Where the arrow keys lead from the session at slots[i][j]: Left/Right to the
 * parallel sessions in its slot, Up/Down to the same column of the previous or
 * next slot (or that slot's last session, if it has fewer). No wrapping.
 */
export function neighbors<T>(slots: T[][], i: number, j: number) {
  const column = (slot: T[] | undefined) =>
    slot?.[Math.min(j, slot.length - 1)];
  return {
    left: slots[i][j - 1],
    right: slots[i][j + 1],
    up: column(slots[i - 1]),
    down: column(slots[i + 1]),
  };
}
