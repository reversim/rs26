import { describe, expect, it, vi } from "vitest";
import {
  agenda,
  agendaLocation,
  openAgenda,
  shareButton,
  shareOption,
  watchNavigation,
  win,
} from "./support/agenda";
import { feed } from "./support/feed";

// The URLs each network gets are covered by tests/unit/shareSession.test.ts;
// these check the menu that leads to them.

const day = feed[0];
const path = `/agenda/${day.slug}`;

const talks = day.sessions.filter(
  (s) => s.track && s.track !== "Ignites" && s.track !== "Keynote",
);
const talk = talks[0];
const keynote = day.sessions.find((s) => s.track === "Keynote")!;
const IGNITES = "Lightning Sessions";

const expectMenuOpen = (title: string) =>
  expect.element(shareButton(title, true)).toBeVisible();
const expectMenuClosed = (title: string) =>
  expect.element(shareButton(title, false)).toBeVisible();

describe("share a session", () => {
  it("the share button opens the network menu", async () => {
    await openAgenda(path);
    await expectMenuClosed(talk.title);
    await expect.element(shareOption("LinkedIn")).not.toBeInTheDocument();

    await shareButton(talk.title).click();
    await expectMenuOpen(talk.title);
    await expect.element(shareOption("X")).toBeVisible();
    await expect.element(shareOption("LinkedIn")).toBeVisible();
    await expect.element(shareOption("Facebook")).toBeVisible();
    await expect.element(shareOption("WhatsApp")).toBeVisible();
    await expect.element(shareOption("Copy link")).toBeVisible();
  });

  it("clicking the button again closes the menu", async () => {
    await openAgenda(path);
    await shareButton(talk.title).click();
    await shareButton(talk.title).click();
    await expectMenuClosed(talk.title);
    await expect.element(shareOption("LinkedIn")).not.toBeInTheDocument();
  });

  it("clicking outside closes the menu", async () => {
    await openAgenda(path);
    await shareButton(talk.title).click();
    await agenda.getByRole("heading", { level: 2 }).first().click();
    await expectMenuClosed(talk.title);
  });

  it("opening another session's menu closes the first one", async () => {
    await openAgenda(path);
    await shareButton(talk.title).click();
    await shareButton(keynote.title).click();
    await expectMenuClosed(talk.title);
    await expectMenuOpen(keynote.title);
  });

  it.for(["Opening Words", IGNITES])("%s has no share button", async (card) => {
    await openAgenda(path);
    await expect.element(shareButton(card)).not.toBeInTheDocument();
  });

  // The menu hangs below its card, over the next one. The trial click runs
  // Playwright's actionability checks (visible, receives the pointer) without
  // clicking, so it fails when the next card paints over the menu.
  it.for([talk.title, talks[1].title, keynote.title])(
    "Copy link can be clicked on %s",
    async (card) => {
      await openAgenda(path);
      await shareButton(card).click();
      await shareOption("Copy link").click({ trial: true });
    },
  );

  it("a network opens in a new tab without leaving the agenda", async () => {
    await openAgenda(path);
    const open = vi.spyOn(win(), "open").mockReturnValue(null);
    const navigated = watchNavigation();
    await shareButton(talk.title).click();
    await shareOption("LinkedIn").click();

    expect(open).toHaveBeenCalledOnce();
    const url = new URL(open.mock.calls[0][0] as string);
    expect(url.hostname).toBe("www.linkedin.com");
    expect(url.searchParams.get("url")).toMatch(/\/session\/[\w-]+$/);
    expect(open.mock.calls[0][1]).toBe("_blank");
    expect(navigated()).toBe(false);
    expect(agendaLocation()).toBe(path);
    await expectMenuClosed(talk.title);
  });

  it("Copy link copies the session page URL", async () => {
    await openAgenda(path);
    const write = vi
      .spyOn(win().navigator.clipboard, "writeText")
      .mockResolvedValue();
    await shareButton(talk.title).click();
    await shareOption("Copy link").click();

    expect(write).toHaveBeenCalledOnce();
    expect(write.mock.calls[0][0]).toMatch(
      /^https:\/\/summit2026\.reversim\.com\/session\/[\w-]+$/,
    );
    await expect.element(shareOption("Copied!")).toBeVisible();
  });
});
