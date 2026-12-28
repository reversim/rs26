// JSON-LD for the pages that describe a real-world thing: the event itself,
// its sessions and its speakers. Rendered by components/shared/jsonLd.astro.
//
// Everything here comes from the same data the page renders, so the markup an
// agent reads and the page a human reads can never disagree.

import slugify from "slug";
import { event } from "../../config/event";
import { venue } from "../../config/venue";
import { ORG, SITE_URL } from "../../config/agentResources";
import type { AgendaSession, AgendaSpeaker } from "../../types/agenda";
import type { Talk } from "../../types/session";
import { getTrackName } from "../data/getAgenda";
import { plain } from "./markdown";

const url = (path: string) => `${SITE_URL}${path}`;

// Sessionize hands us venue-local wall time with no offset. Israel is UTC+2 in
// winter, which is when the summit runs.
const VENUE_OFFSET = "+02:00";
export const withOffset = (wallTime: string) => `${wallTime}${VENUE_OFFSET}`;

const PLACE = {
  "@type": "Place",
  name: venue.place,
  address: {
    "@type": "PostalAddress",
    streetAddress: venue.street,
    addressLocality: venue.city,
    addressCountry: venue.country,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: venue.lat,
    longitude: venue.lng,
  },
};

export const ORGANIZATION = {
  "@type": "Organization",
  "@id": url("/#organization"),
  name: ORG.name,
  legalName: ORG.legalName,
  url: `${SITE_URL}/`,
  description: ORG.description,
  email: ORG.email,
  foundingDate: "2013",
  logo: {
    "@type": "ImageObject",
    url: url("/apple-touch-icon.png"),
    width: 180,
    height: 180,
  },
  image: url("/og-image-2026.png"),
  address: {
    "@type": "PostalAddress",
    addressLocality: venue.city,
    addressCountry: venue.country,
  },
  sameAs: [...ORG.sameAs],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sponsorship",
    email: ORG.email,
    availableLanguage: ["en", "he"],
  },
};

const WEBSITE = {
  "@type": "WebSite",
  "@id": url("/#website"),
  url: `${SITE_URL}/`,
  name: event.name,
  inLanguage: "en",
  publisher: { "@id": url("/#organization") },
};

type Timed = { startsAt: string; endsAt: string };

/** First and last real session times. Falls back to the calendar dates, with no invented clock time. */
export function programmeBounds(sessions: Timed[]) {
  const starts = sessions
    .map((session) => session.startsAt)
    .filter(Boolean)
    .sort();
  const ends = sessions
    .map((session) => session.endsAt)
    .filter(Boolean)
    .sort();
  return {
    startDate: starts[0] ? withOffset(starts[0]) : event.startDate,
    endDate: ends.at(-1) ? withOffset(ends.at(-1)!) : event.endDate,
  };
}

/**
 * The summit as one Event. Every page emits this same object under
 * `https://summit2026.reversim.com/#event`, so a nested `superEvent` is not
 * an empty Event that only has an `@id`.
 */
export function summitEvent(sessions: Timed[]) {
  return {
    "@type": "Event",
    "@id": url("/#event"),
    name: event.name,
    url: `${SITE_URL}/`,
    description: event.description,
    ...programmeBounds(sessions),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    inLanguage: "he",
    image: url("/og-image-2026.png"),
    location: PLACE,
    organizer: { "@id": url("/#organization") },
  };
}

/** The summit itself: dates taken from the first and last session on the grid. */
export function eventSchema({
  sessions,
  speakers,
}: {
  sessions: Talk[];
  speakers: AgendaSpeaker[];
}) {
  const tracks = [
    ...new Set(sessions.map(getTrackName).filter(Boolean)),
  ] as string[];
  // A ticket offer only while registration is actually open. A closed sale is
  // not a PreOrder.
  const offers = event.registration.display
    ? {
        "@type": "Offer",
        name: "Attendee ticket",
        url: event.registration.url,
        availability: "https://schema.org/InStock",
        category: "primary",
      }
    : undefined;

  return {
    ...summitEvent(sessions),
    alternateName: event.shortName,
    isAccessibleForFree: false,
    about: tracks,
    ...(offers ? { offers } : {}),
    performer: speakers.slice(0, 50).map((speaker) => ({
      "@type": "Person",
      name: speaker.fullName,
      url: speaker.slug ? url(`/speaker/${speaker.slug}`) : undefined,
    })),
  };
}

/** The homepage carries the whole graph; inner pages reference it by @id. */
export function homeGraph({
  sessions,
  speakers,
}: {
  sessions: Talk[];
  speakers: AgendaSpeaker[];
}) {
  return [ORGANIZATION, WEBSITE, eventSchema({ sessions, speakers })];
}

/**
 * `AgendaSession` rather than `Talk`: the session page resolves its speakers to
 * full `AgendaSpeaker`s before rendering, and both shapes satisfy this.
 */
export function sessionSchema({
  session,
  speakers,
  programme,
}: {
  session: AgendaSession;
  speakers: AgendaSpeaker[];
  programme: Timed[];
}) {
  const path = `/session/${slugify(session.title)}`;
  const description = plain(session.description);
  const track = getTrackName(session);

  return {
    "@type": "Event",
    "@id": url(path),
    name: session.title,
    url: url(path),
    ...(description ? { description } : {}),
    ...(session.startsAt ? { startDate: withOffset(session.startsAt) } : {}),
    ...(session.endsAt ? { endDate: withOffset(session.endsAt) } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    inLanguage: "he",
    ...(track ? { about: track } : {}),
    image: url(`/og/session/${slugify(session.title)}.jpg`),
    location: {
      ...PLACE,
      ...(session.room ? { name: `${venue.place} — ${session.room}` } : {}),
    },
    organizer: { "@id": url("/#organization") },
    superEvent: summitEvent(programme),
    ...(speakers.length
      ? {
          performer: speakers.map((speaker) => ({
            "@type": "Person",
            name: speaker.fullName || speaker.name || "",
            ...(speaker.tagLine ? { description: speaker.tagLine } : {}),
            ...(speaker.slug ? { url: url(`/speaker/${speaker.slug}`) } : {}),
          })),
        }
      : {}),
  };
}

export function speakerSchema({
  speaker,
  talks,
  programme,
}: {
  speaker: AgendaSpeaker;
  talks: Talk[];
  programme: Timed[];
}) {
  const path = `/speaker/${speaker.slug}`;
  const description = plain(speaker.bio);
  const sameAs = (speaker.links || [])
    .map((entry) => entry.url)
    .filter(Boolean);
  const summit = summitEvent(programme);

  return {
    "@type": "Person",
    "@id": url(path),
    name: speaker.fullName || "",
    url: url(path),
    ...(speaker.tagLine ? { jobTitle: speaker.tagLine } : {}),
    ...(description ? { description } : {}),
    ...(speaker.profilePicture ? { image: speaker.profilePicture } : {}),
    // The speaker's own profiles, as they gave them to us.
    ...(sameAs.length ? { sameAs } : {}),
    performerIn: talks.map((talk) => {
      const talkPath = `/session/${slugify(talk.title)}`;
      const talkDescription = plain(talk.description);
      return {
        "@type": "Event",
        "@id": url(talkPath),
        name: talk.title,
        url: url(talkPath),
        ...(talkDescription ? { description: talkDescription } : {}),
        ...(talk.startsAt ? { startDate: withOffset(talk.startsAt) } : {}),
        ...(talk.endsAt ? { endDate: withOffset(talk.endsAt) } : {}),
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        image: url(`/og/session/${slugify(talk.title)}.jpg`),
        location: {
          ...PLACE,
          ...(talk.room ? { name: `${venue.place} — ${talk.room}` } : {}),
        },
        organizer: { "@id": url("/#organization") },
        ...(talk.speakers?.length
          ? {
              performer: talk.speakers.map((person) => ({
                "@type": "Person",
                name: person.name,
              })),
            }
          : {}),
        superEvent: summit,
      };
    }),
  };
}

/** An ItemList of the speaker lineup, for the speakers index page. */
export function speakerListSchema(speakers: AgendaSpeaker[]) {
  return {
    "@type": "ItemList",
    "@id": url("/speakers#list"),
    name: `${event.name} speakers`,
    numberOfItems: speakers.length,
    itemListElement: speakers.map((speaker, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: url(`/speaker/${speaker.slug}`),
      name: speaker.fullName || "",
    })),
  };
}

/** An ItemList of the talks, for the agenda and sessions index pages. */
export function sessionListSchema({
  sessions,
  page,
  name,
}: {
  sessions: AgendaSession[];
  page: string;
  name: string;
}) {
  return {
    "@type": "ItemList",
    "@id": `${url(page)}#list`,
    name,
    numberOfItems: sessions.length,
    itemListElement: sessions.map((session, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: url(`/session/${slugify(session.title)}`),
      name: session.title,
    })),
  };
}
