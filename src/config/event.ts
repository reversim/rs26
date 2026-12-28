// Single source of truth for the event's headline content.

import type { FilterOption } from "../components/shared/filterTabs.astro";

// Update these once per year instead of hunting through components.
export const event = {
  name: "Reversim Summit 2026",
  shortName: "RS26",
  year: 2026,

  // Shown in the hero. Kept as separate words because each is styled/colored.
  title: {
    line1: "Reversim",
    line2: "Winter",
    line3: "Summit",
  },

  // Human date line, e.g. header pill (uppercased via CSS) and hero meta row.
  dates: "Nov 30 – Dec 1, 2026",
  // Calendar dates only. Session times come from the agenda, not from here.
  // The sitemap filter in astro.config.mjs copies these two values.
  startDate: "2026-11-30",
  endDate: "2026-12-01",

  hero: {
    lede:
      "Two days of deep engineering as Israel's dev community wires up the " +
      "next generation of autonomous, agentic systems — one node at a time.",
    hint: "drag the nodes · they don't bite",
  },

  // Homepage about section: big display lede + supporting paragraphs.
  aboutLede:
    "A community-driven summit for the people who build software in Israel.",
  aboutBody: [
    "Reversim Winter Summit is a two-day, content-first conference for " +
      "software developers, product managers, data scientists and everyone " +
      "else in the industry. We've been running it since 2013 — and this is " +
      "the agentic edition.",
    "Reversim is not-for-profit. Its sole purpose is to enrich the community " +
      "with great content and real networking, organised by a volunteer team " +
      "drawn from the top of the industry.",
  ],

  // Intro paragraph under the hero.
  description:
    "Reversim Summit 2026 (RS26) is a community driven event in Israel for " +
    "software developers, product managers, data scientists and everyone else " +
    "in the software industry. With an enthusiastic team of volunteers we've " +
    "been creating a content-first software conferences since 2013 and " +
    "successfully leading the market. Reversim Summit (RS) is not for profit " +
    "and its sole purpose is to enrich the community with content and " +
    "networking. We are grateful to have such an excellent top of the " +
    "industry team of volunteer moderators and event organizers.",

  // Hero call-to-action. Set `url` to the CFP submission link when ready.
  cfp: {
    display: false,
    label: "CFP is open →",
    url: "https://sessionize.com/reversim-summit-2026/",
  },
  // Hero CTA + sitewide bar. Flip `display` to true once registration is
  // live — until then the hero keeps showing the "opening soon" pill and
  // the bar stays off. Set `url` to the real registration link first.
  registration: {
    display: false,
    label: "Register now →",
    url: "https://ti.to/reversim-summit/2026/",
    announcement: "Registration for RS26 is open — grab your spot.",
    // Optional warning shown under the bar (e.g. payment issues); leave
    // undefined to hide it.
    notice: undefined as string | undefined,
  },
  agenda: {
    label: "Go to agenda →",
    url: "/agenda",
  },
  // Post-summit hero sign-off, shown in place of the agenda button.
  farewell: {
    label: "See You Next Year!",
  },
  // The session recordings on YouTube: the hero CTA and the header button.
  // `display` switches both.
  recordings: {
    display: true,
    label: "Watch summit sessions here",
    headerLabel: "Watch sessions",
    ariaLabel: "Watch summit sessions on YouTube",
    url: "https://www.youtube.com/playlist?list=PLVngI9hMjyTM",
  },
  days: {
    options: [
      { value: "all", label: "All" },
      { value: "1", label: "Day 1" },
      { value: "2", label: "Day 2" },
    ] as FilterOption[],
    dates: {
      1: "Nov 30, 2026",
      2: "Dec 1, 2026",
    },
  },
} as const;
