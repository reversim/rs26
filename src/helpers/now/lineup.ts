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
