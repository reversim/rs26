// The banner on a /now/<session> page: the session's track, title and speakers.
// It began as a copy of the speaker kit's "Spotlight" design, but is its own
// design: changing it must not touch speakerKit/templates.ts, and vice versa.
// Only the low-level drawing helpers (speakerKit/draw.ts) are shared.

import {
  C,
  F,
  background,
  label,
  loadFonts,
  loadImage,
  photoRect,
  resolveFonts,
  rng,
  stack,
} from "../speakerKit/draw";
import type { NowSession } from "./data";

export const BANNER = { w: 1200, h: 630 };

type Ctx = CanvasRenderingContext2D;

// Just the "RS26" mark from rs-26-logo.png (999x250), in its colors (blue "2",
// orange "6"). The "Reversim Winter Summit" subtitle to its right is too small
// to read at banner size, so it's cropped off.
const MARK = { x: 4, y: 35, w: 695, h: 180 };

function mark(
  ctx: Ctx,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
) {
  if (img)
    ctx.drawImage(
      img,
      MARK.x,
      MARK.y,
      MARK.w,
      MARK.h,
      x,
      y,
      w,
      (w * MARK.h) / MARK.w,
    );
}

// The track as a ribbon across the banner's top-right corner: a pink band at
// 45°, with the name in dark mono caps. Always pink, not the agenda's track
// color: on a single banner the color carries no meaning (the ribbon spells the
// track out), and pink with the orange names is the logo's own pairing (the
// orange "6" and its pink block). Some track colors were too pale on navy, and
// AI/ML's orange clashed with the names.
function trackRibbon(ctx: Ctx, track: string, W: number) {
  // Distance from the corner to the band's center line, and the band's width.
  const d = 150;
  const h = 64;
  ctx.save();
  ctx.translate(W, 0);
  ctx.rotate(Math.PI / 4);
  // In these coordinates, +y points from the corner into the banner.
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = C.pink;
  ctx.fillRect(-d - h, d - h / 2, 2 * (d + h), h);
  ctx.restore();

  ctx.save();
  ctx.translate(W, 0);
  ctx.rotate(Math.PI / 4);
  // Fine stitched edges, as on a fabric ribbon.
  ctx.strokeStyle = "rgba(6, 15, 37, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  for (const y of [d - h / 2 + 7, d + h / 2 - 7]) {
    ctx.beginPath();
    ctx.moveTo(-d - h, y);
    ctx.lineTo(d + h, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // The band is cut by the banner's edges: the text has to fit the inner edge.
  label(ctx, track.toUpperCase(), 0, d + 9, {
    font: F.mono(700),
    size: 26,
    color: C.navy3,
    align: "center",
    spacing: 0.1,
    maxW: 2 * (d - h / 2) - 24,
  });
  ctx.restore();
}

export async function drawNowBanner(
  canvas: HTMLCanvasElement,
  session: NowSession,
  logoSrc: string,
) {
  resolveFonts();
  const { speakers } = session;
  const names = speakers.map((s) => s.name).join(" & ");
  const [logoImg, photos] = await Promise.all([
    loadImage(logoSrc),
    Promise.all(speakers.map((s) => loadImage(s.photo))),
    loadFonts(),
    // Only fetches emoji subsets if the session text actually contains emoji.
    document.fonts
      .load('20px "Noto Color Emoji"', session.title + names)
      .catch(() => {}),
  ]);

  const { w: W, h: H } = BANNER;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const rand = rng(session.slug + "now");
  background(ctx, W, H, rand, { glow: false });

  // The speakers come first (on the left), full-bleed and side by side,
  // fading into the text side. The track ribbon's corner is then always over
  // the text side, so it can never cover a face.
  const n = speakers.length;
  const pw = 480;
  speakers.forEach((s, i) =>
    photoRect(ctx, photos[i], s.name, (pw / n) * i, 0, pw / n, H),
  );
  if (n > 1) {
    ctx.fillStyle = C.navy;
    for (let i = 1; i < n; i++) ctx.fillRect((pw / n) * i - 2, 0, 4, H);
  }
  const fw = n > 1 ? 80 : 200;
  const fade = ctx.createLinearGradient(pw, 0, pw - fw, 0);
  fade.addColorStop(0, C.navy);
  fade.addColorStop(1, "rgba(14,29,66,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(pw - fw, 0, fw, H);

  const x = pw + 56;
  const maxW = W - x - 72;
  mark(ctx, logoImg, x, 56, 150);

  // The title and names, centered below the logo. The text starts low enough
  // that a long title's first line stays clear of the ribbon's corner.
  stack(
    ctx,
    [
      {
        text: session.title,
        font: F.display(700),
        size: 60,
        minSize: 32,
        lh: 1.08,
        spacing: -0.01,
        color: C.white,
        grow: true,
      },
      {
        // One speaker per line: at this size two names rarely share a line,
        // and a break mid-name reads badly.
        text: speakers.map((s) => s.name).join(" &\n"),
        font: F.display(600),
        size: 44,
        minSize: 30,
        maxLines: Math.max(2, speakers.length),
        // The one warm color on the text side, so the speakers stand out.
        color: C.orange,
        gap: 26,
      },
    ],
    { x, maxW, top: 190, bottom: H - 50, valign: "center" },
  );

  if (session.track) trackRibbon(ctx, session.track, W);

  // An orange strip along the bottom, echoing the names.
  ctx.fillStyle = C.orange;
  ctx.fillRect(0, H - 10, W, 10);
}
