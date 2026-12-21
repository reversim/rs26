import { describe, expect, it } from "vitest";
import {
  sessionPageUrl,
  shareText,
  shareUrl,
  type ShareSessionData,
} from "../../src/helpers/agenda/shareSession";

const session: ShareSessionData = {
  title: "Maps & Graphs, Not Vibes",
  speakers: ["Dana Graph", "Omer Node"],
};

const PAGE = "https://summit2026.reversim.com/session/maps-graphs-not-vibes";
const TEXT =
  '"Maps & Graphs, Not Vibes" by Dana Graph & Omer Node at Reversim Summit 2026';

describe("share session", () => {
  it("links to the session's own page", () => {
    expect(sessionPageUrl(session.title)).toBe(PAGE);
  });

  it("names the session and its speakers", () => {
    expect(shareText(session)).toBe(TEXT);
  });

  it("leaves out 'by' when the session has no speakers", () => {
    expect(shareText({ title: "Solo", speakers: [] })).toBe(
      '"Solo" at Reversim Summit 2026',
    );
  });

  it("X gets the text and the page URL", () => {
    const url = new URL(shareUrl("x", session));
    expect(url.origin + url.pathname).toBe("https://x.com/intent/post");
    expect(url.searchParams.get("text")).toBe(TEXT);
    expect(url.searchParams.get("url")).toBe(PAGE);
  });

  it.for([
    ["linkedin", "https://www.linkedin.com/sharing/share-offsite/", "url"],
    ["facebook", "https://www.facebook.com/sharer/sharer.php", "u"],
  ] as const)("%s gets the page URL", ([network, target, param]) => {
    const url = new URL(shareUrl(network, session));
    expect(url.origin + url.pathname).toBe(target);
    expect(url.searchParams.get(param)).toBe(PAGE);
  });

  it("WhatsApp gets the text followed by the page URL", () => {
    const url = new URL(shareUrl("whatsapp", session));
    expect(url.origin + url.pathname).toBe("https://wa.me/");
    expect(url.searchParams.get("text")).toBe(`${TEXT} ${PAGE}`);
  });
});
