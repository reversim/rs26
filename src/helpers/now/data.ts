// Build-time data for the "What's on now" pages (src/pages/now/). Every session
// is baked into the page; the browser picks the ones on stage (lineup.ts).

import slug from "slug";
import { getSessions } from "../data/getSessions";
import { getSpeakers } from "../data/getSpeakers";
import { withOffset } from "../agents/schema";
import { twitterHandle } from "../speakerKit/data";
import { MAIN_HALL } from "../../config/rooms";
import { getTrackColor } from "../../config/trackColors";
import { resolveTrack } from "../agenda/resolveTrack";

export interface NowSpeaker {
  name: string;
  tagLine: string;
  photo: string;
  /** Without the "@", or null if the speaker gave none. */
  twitter: string | null;
}

export interface NowSession {
  /** Same slug as /session/<slug>. */
  slug: string;
  title: string;
  room: string;
  /** e.g. "AI/ML", as on the agenda; null if the session has none. */
  track: string | null;
  /** The track's accent color, as on the agenda. */
  trackColor: string;
  /** ISO 8601 with the venue's offset, so any browser compares them correctly. */
  startsAt: string;
  endsAt: string;
  /** Venue wall-clock "HH:MM". */
  start: string;
  end: string;
  /** e.g. "Mon, Nov 30" */
  dayShort: string;
  speakers: NowSpeaker[];
}

// "Mon, Nov 30" for a venue-local "YYYY-MM-DDTHH:MM:SS"; noon UTC is the same date everywhere.
function dayShort(wallTime: string) {
  return new Date(`${wallTime.slice(0, 10)}T12:00:00Z`).toLocaleDateString(
    "en-US",
    { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" },
  );
}

// Main hall first, then the other rooms by name.
const roomOrder = (a: NowSession, b: NowSession) =>
  Number(b.room === MAIN_HALL) - Number(a.room === MAIN_HALL) ||
  a.room.localeCompare(b.room);

export async function getNowSessions(): Promise<NowSession[]> {
  const [{ rawSessionsList }, speakers] = await Promise.all([
    getSessions(),
    getSpeakers(),
  ]);
  const speakersById = new Map(speakers.map((s) => [String(s.id), s]));

  return rawSessionsList
    .filter((s) => !s.isServiceSession && s.startsAt && s.endsAt)
    .map((s) => ({
      slug: slug(s.title),
      title: s.title.trim(),
      room: s.room,
      track: resolveTrack(s),
      trackColor: getTrackColor(resolveTrack(s)),
      startsAt: withOffset(s.startsAt),
      endsAt: withOffset(s.endsAt),
      start: s.startsAt.slice(11, 16),
      end: s.endsAt.slice(11, 16),
      dayShort: dayShort(s.startsAt),
      speakers: s.speakers.map(({ id, name }) => {
        const sp = speakersById.get(String(id));
        return {
          name: (sp?.fullName ?? name).trim(),
          tagLine: (sp?.tagLine ?? "").trim(),
          photo: sp?.profilePicture ?? "",
          twitter: twitterHandle(sp),
        };
      }),
    }))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || roomOrder(a, b));
}
