// The banner on a /now/<session> page. It started as a copy of the speaker kit's
// "Spotlight" design (landscape) but is kept separate on purpose, so the two can
// be tweaked independently. Only the low-level drawing helpers are shared.

import {
  C,
  F,
  background,
  loadFonts,
  loadImage,
  logo,
  photoRect,
  pills,
  resolveFonts,
  rng,
  stack,
} from "../speakerKit/draw";
import type { NowSession } from "./data";

export const BANNER = { w: 1200, h: 630 };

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

  // Full-bleed photos on the right, side by side, fading into the text side.
  const n = speakers.length;
  const px = 700;
  const pw = W - px;
  speakers.forEach((s, i) =>
    photoRect(ctx, photos[i], s.name, px + (pw / n) * i, 0, pw / n, H),
  );
  if (n > 1) {
    ctx.fillStyle = C.navy;
    for (let i = 1; i < n; i++) ctx.fillRect(px + (pw / n) * i - 2, 0, 4, H);
  }
  const fw = n > 1 ? 70 : 200;
  const fade = ctx.createLinearGradient(px, 0, px + fw, 0);
  fade.addColorStop(0, C.navy);
  fade.addColorStop(1, "rgba(14,29,66,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(px, 0, fw, H);

  const pad = 64;
  const maxW = 590;
  logo(ctx, logoImg, pad, 52, 220);

  stack(
    ctx,
    [
      {
        text: "ON STAGE AT RS26",
        font: F.mono(600),
        size: 20,
        color: C.orange,
        spacing: 0.14,
      },
      {
        text: session.title,
        font: F.display(700),
        size: 54,
        minSize: 30,
        lh: 1.08,
        spacing: -0.01,
        color: C.white,
        grow: true,
        gap: 16,
      },
      {
        text: names,
        font: F.display(600),
        size: 28,
        minSize: 20,
        maxLines: 2,
        color: C.blueBright,
        gap: 20,
      },
      n === 1 && {
        text: speakers[0].tagLine,
        font: F.body(400),
        size: 20,
        minSize: 17,
        maxLines: 2,
        color: C.muted,
        gap: 4,
      },
    ],
    { x: pad, maxW, top: 130, bottom: 478, valign: "center" },
  );

  pills(
    ctx,
    [
      `${session.dayShort} · ${session.start}`.toUpperCase(),
      session.room.toUpperCase(),
    ],
    pad,
    518,
    {
      size: 19,
      h: 46,
      padX: 18,
      gap: 10,
      color: C.white,
      stroke: C.dashed,
      fill: "rgba(10,23,54,0.8)",
      maxW,
    },
  );
  ctx.fillStyle = C.orange;
  ctx.fillRect(0, H - 8, W, 8);
}
