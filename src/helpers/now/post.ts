// The "Post to X" text on a /now/<session> page, in Hebrew:
//
//   🎤 בשעה 11:10 ב A10 נשמע את @alice מדבר על:
//   Stop Lying to Your Agent!
//
// The emoji is picked at random from EMOJIS each time, so posts vary.

import { roomNumber } from "../../config/rooms";
import type { NowSession, NowSpeaker } from "./data";

/** "@alice, Bob Cohen ו-@carol": X handles where given, names otherwise. */
export function xMentions(speakers: NowSpeaker[]) {
  const list = speakers.map((s) => (s.twitter ? `@${s.twitter}` : s.name));
  if (list.length <= 1) return list.join("");
  return `${list.slice(0, -1).join(", ")} ו-${list[list.length - 1]}`;
}

export const EMOJIS = [
  // On stage
  "🎤",
  "🎙️",
  // Announcement
  "📣",
  "📢",
  // Important
  "📌",
  "❗",
  // It's going to be great
  "🔥",
  "🚀",
  "⚡",
  "💡",
  "✨",
  "🌟",
  "🤩",
  "🎉",
  "🙌",
];

export const randomEmoji = (random = Math.random) =>
  EMOJIS[Math.floor(random() * EMOJIS.length)];

export function postText(session: NowSession, emoji = randomEmoji()) {
  const talking = session.speakers.length > 1 ? "מדברים" : "מדבר";
  return (
    `${emoji} בשעה ${session.start} ב ${roomNumber(session.room)} נשמע את ` +
    `${xMentions(session.speakers)} ${talking} על:\n${session.title}`
  );
}

export const postUrl = (session: NowSession, emoji = randomEmoji()) =>
  `https://x.com/intent/post?text=${encodeURIComponent(postText(session, emoji))}`;
