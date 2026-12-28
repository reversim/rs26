// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  // Prefetch every internal link: on hover for desktop, and nav links opt into
  // "viewport" (see headerLink/navDrawer) so touch devices benefit too.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  site: "https://summit2026.reversim.com",

  // Canonical URLs have no trailing slash (e.g. `/about`). Pages are still
  // built as `about/index.html`: the site used to 301 `/about` -> `/about/`,
  // browsers cache that indefinitely, so `/about/` must keep serving the page
  // (never redirect it to `/about`, which loops for returning visitors).
  // GitHub Pages answers `/about` with a 301 to `/about/` (the same direction
  // as the old cached redirect, so nothing loops); Layout.astro sets the
  // canonical URL and tidies the address bar.
  trailingSlash: "never",
  // Astro 7 defaults to JSX-style whitespace stripping, which can glue inline
  // elements together; keep the pre-7 behavior our templates were written for.
  compressHTML: true,

  image: {
    // Authorize the back office and Sessionize asset hosts so remote
    // sponsor/team/speaker images are downloaded and optimized at build time
    // instead of hotlinked.
    remotePatterns: [
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "cdn.sessionize.com" },
    ],
    // Some sponsor logos in the back office are SVGs; keep rasterizing them
    // to AVIF/WebP like Astro 5 did. Sources are our own trusted assets.
    dangerouslyProcessSVG: true,
  },

  fonts: [
    {
      provider: fontProviders.google(),
      name: "Space Grotesk",
      cssVariable: "--font-space-grotesk",
      weights: ["400", "500", "600", "700"],
      styles: ["normal"],
      display: "swap",
    },
    {
      provider: fontProviders.google(),
      name: "Hanken Grotesk",
      cssVariable: "--font-hanken-grotesk",
      weights: ["400", "500", "600", "700", "800"],
      styles: ["normal"],
      display: "swap",
    },
    {
      provider: fontProviders.google(),
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      weights: ["400", "500", "600", "700"],
      styles: ["normal"],
      display: "swap",
    },
  ],
  // Sessions whose title changed after search engines indexed the page. The slug
  // comes from the title, so the old URL needs a redirect page (meta refresh
  // and canonical; Astro writes both). Shirli Di Castro Shashua has no 2026
  // page; that URL stays a 404.
  redirects: {
    "/session/accidental-conversion-when-ai-completes-actions-users-never-chose":
      "/session/accidental-conversion-when-better-optimization-leads-to-worse-outcomes",
    "/session/accidental-conversion-when-success-hides-failure-and-how-ai-can-help":
      "/session/accidental-conversion-when-better-optimization-leads-to-worse-outcomes",
    "/session/forward-to-shraga-training-a-small-agent-to-handle-1m-production-logs-a-day":
      "/session/the-curious-case-of-training-a-small-but-mighty-agent",
    "/session/quantum-computers-are-actually-slower":
      "/session/do-quantum-computers-try-everything-at-once",
    "/session/the-agent-acts-the-owners-asleep-trust-and-control-for-an-always-on-ai-agent":
      "/session/the-agent-acts-the-owner-sleeps-trust-and-control-for-an-always-on-ai-agent",
    "/session/dvt-710-rkhyvn-l-hy-l-hhvvh-khytsd-vvnym-rkhyvn-hmtd-yrv-vzmn-mt":
      "/session/edut-710s-living-archive-of-the-present-how-to-build-an-archive-of-an-event-in-real-time",
    "/session/rs26-song-yoni-iftach": "/session/yr-yvny-vyfth-nfrdym",
    "/session/teaching-ai-glasses-to-track-a-drawing-in-the-making":
      "/session/through-the-ai-glasses-creating-a-drawing-timelapse",
    "/session/how-to-navigate-a-t-rex-sized-codebases":
      "/session/how-to-navigate-t-rex-sized-codebases",
  },

  integrations: [
    // The speaker kit is shared with speakers directly and kept out of search.
    // /now/<session> pages repeat /session/<session> for sharing; /now stays.
    // /agenda/<index day> repeats /agenda. Same rule as agendaIndexDay().
    sitemap({
      filter: (page) => {
        if (page.includes("/speaker-kit") || /\/now\/./.test(page))
          return false;
        const days = ["2026-11-30", "2026-12-01"];
        const today = new Date().toLocaleDateString("en-CA", {
          timeZone: "Asia/Jerusalem",
        });
        const indexDay = days.includes(today) ? today : days[0];
        return !page.replace(/\/+$/, "").endsWith(`/agenda/${indexDay}`);
      },
    }),
  ],
});
