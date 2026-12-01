// The "Post to X" text on a /now/<session> page, in Hebrew:
//
//   מי? @alice
//   איפה: Main hall (A10)
//   מתי: 11:10
//
//   Stop Lying to Your Agent!

import type { NowSession, NowSpeaker } from "./data";

/** "@alice, Bob Cohen ו-@carol": X handles where given, names otherwise. */
export function xMentions(speakers: NowSpeaker[]) {
  const list = speakers.map((s) => (s.twitter ? `@${s.twitter}` : s.name));
  if (list.length <= 1) return list.join("");
  return `${list.slice(0, -1).join(", ")} ו-${list[list.length - 1]}`;
}

export const postText = (session: NowSession) =>
  [
    `מי? ${xMentions(session.speakers)}`,
    `איפה: ${session.room}`,
    `מתי: ${session.start}`,
    "",
    session.title,
  ].join("\n");

export const postUrl = (session: NowSession) =>
  `https://x.com/intent/post?text=${encodeURIComponent(postText(session))}`;
