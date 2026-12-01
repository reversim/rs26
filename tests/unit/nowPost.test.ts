import { describe, expect, it } from "vitest";
import { postText, postUrl, xMentions } from "../../src/helpers/now/post";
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
  it("gives the speaker, room, time and title", () => {
    expect(postText(session)).toBe(
      "מי? @alonwo\n" +
        "איפה: Main hall (A10)\n" +
        "מתי: 11:50\n" +
        "\n" +
        "Taste: The Engineering Skill Nobody Taught Us",
    );
  });

  it("lists every speaker", () => {
    const two = { ...session, speakers: [speaker("A", "a"), speaker("B")] };
    expect(postText(two)).toMatch(/^מי\? @a ו-B\n/);
  });

  it("has no link", () => {
    expect(postUrl(session)).not.toMatch(/https?%3A/i);
  });
});
