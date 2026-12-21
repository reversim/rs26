// Links for sharing an agenda session on social networks. Each network gets
// the session page's URL, whose Open Graph card does the visual work; the text
// is only for the networks that pre-fill a post (X, WhatsApp).

import { SITE_URL } from "../../config/agentResources";
import { SITE_NAME, joinNames, withDirectionMark } from "../meta";
import { createSessionUrl } from "./agendaHelpers";

export interface ShareSessionData {
  title: string;
  speakers: string[];
}

export const SHARE_NETWORKS = [
  "x",
  "linkedin",
  "facebook",
  "whatsapp",
] as const;
export type ShareNetwork = (typeof SHARE_NETWORKS)[number];

export const SHARE_NETWORK_LABELS: Record<ShareNetwork, string> = {
  x: "X",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
};

/** The absolute URL of the session's own page. */
export const sessionPageUrl = (title: string) =>
  `${SITE_URL}${createSessionUrl(title)}`;

/** "<title>" by A & B at Reversim Summit 2026 */
export function shareText({ title, speakers }: ShareSessionData): string {
  const by = joinNames(speakers);
  return `"${withDirectionMark(title)}"${by ? ` by ${by}` : ""} at ${SITE_NAME}`;
}

export function shareUrl(
  network: ShareNetwork,
  session: ShareSessionData,
): string {
  const url = encodeURIComponent(sessionPageUrl(session.title));
  const text = encodeURIComponent(shareText(session));
  switch (network) {
    case "x":
      return `https://x.com/intent/post?text=${text}&url=${url}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    case "whatsapp":
      return `https://wa.me/?text=${encodeURIComponent(
        `${shareText(session)} ${sessionPageUrl(session.title)}`,
      )}`;
  }
}
