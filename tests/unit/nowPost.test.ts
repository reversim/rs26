import { describe, expect, it } from "vitest";
import {
  EMOJIS,
  postText,
  postUrl,
  randomEmoji,
  xMentions,
} from "../../src/helpers/now/post";
import type { NowSession } from "../../src/helpers/now/data";

const speaker = (name: string, twitter: string | null = null) => ({
  name,
  twitter,
  tagLine: "",
  photo: "",
});

const session: NowSession = {
  slug: "taste-the-engineering-skill-nobody-taught-us",
  title: "Taste: The Engineering Skill Nobody Taught Us",
  room: "Main hall (A10)",
  track: "Craft",
  trackColor: "#f3a0c5",
  startsAt: "2026-11-30T11:50:00+02:00",
  endsAt: "2026-11-30T12:20:00+02:00",
  start: "11:50",
  end: "12:20",
  dayShort: "Mon, Nov 30",
  speakers: [speaker("Alon Wolf", "alonwo")],
};

describe("xMentions", () => {
  it("uses handles where given and names otherwise, joined in Hebrew", () => {
    expect(xMentions([speaker("A", "a")])).toBe("@a");
    expect(xMentions([speaker("A", "a"), speaker("Bob Cohen")])).toBe(
      "@a ו-Bob Cohen",
    );
    expect(
      xMentions([speaker("A", "a"), speaker("B"), speaker("C", "c")]),
    ).toBe("@a, B ו-@c");
  });
});

describe("postText", () => {
  it("gives the time, room, speaker and title", () => {
    expect(postText(session, "🎤")).toBe(
      "🎤 בשעה 11:50 ב A10 נשמע את @alonwo מדבר על:\n" +
        "Taste: The Engineering Skill Nobody Taught Us",
    );
  });

  it("names the room by its number only", () => {
    expect(postText({ ...session, room: "A4+A5" })).toContain("ב A4+A5 נשמע");
  });

  it("uses the plural for more than one speaker", () => {
    const two = { ...session, speakers: [speaker("A", "a"), speaker("B")] };
    expect(postText(two)).toContain("נשמע את @a ו-B מדברים על:");
  });

  it("starts with a randomly picked emoji", () => {
    expect(randomEmoji(() => 0)).toBe(EMOJIS[0]);
    expect(randomEmoji(() => 0.9999)).toBe(EMOJIS.at(-1));
    const emoji = [...postText(session)][0];
    expect(EMOJIS.some((e) => e.startsWith(emoji))).toBe(true);
  });

  it("has no link", () => {
    expect(postUrl(session)).not.toMatch(/https?%3A/i);
  });
});
