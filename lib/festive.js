/**
 * Seasonal (December) campaign configuration.
 *
 * The festive theme switches ITSELF on and off around the window below, so
 * nobody has to remember to deploy anything on 2 January — once the window
 * closes the site renders exactly as it did before.
 *
 * To run it again next year, move the two dates. To retire it for good,
 * delete `components/festive/`, this file, and the two lines that mount
 * <FestiveLayer /> in app/layout.jsx and <HiddenTicket /> in app/about/page.jsx.
 */

// Local time, inclusive of the start, exclusive of the end.
export const FESTIVE_START = "2026-12-01T00:00:00";
export const FESTIVE_END = "2027-01-02T00:00:00";

/** The code on the hidden ticket. */
export const TICKET_CODE = "CITYMORE-NOEL-26";

/** Last day the code can be quoted — shown on the ticket. */
export const TICKET_EXPIRES = "31 December 2026";

/** localStorage keys. Versioned by year so next year's run starts fresh. */
export const STORAGE_FOUND = "citymore.festive.2026.ticketFound";
export const STORAGE_BAR_DISMISSED = "citymore.festive.2026.barDismissed";

/**
 * Every place the ticket can hide. One is drawn at random on each page load,
 * so a refresh (or a later visit) moves it — the hunt is never the same twice.
 *
 * A `header:` spot is the dark page header of that route; it only renders
 * there, so finding the ticket means wandering the site, not one page.
 * Deliberately NOT persisted: it is re-drawn every time the app mounts.
 *
 * To add a spot, put a <HiddenTicket spot="..." /> somewhere inside a
 * `relative` parent and add its id here.
 */
export const TICKET_SPOTS = [
  "hero",
  "footer-roofline",
  "footer-legal",
  "header:/about",
  "header:/projects",
  "header:/services",
  "header:/contact",
];

export function pickTicketSpot() {
  return TICKET_SPOTS[Math.floor(Math.random() * TICKET_SPOTS.length)];
}

/**
 * Pin the ticket to one spot while previewing: `?festive=on&ticket=hero`.
 *
 * Only honoured in preview mode (see festiveOverride), so the live December
 * hunt is always a fresh random draw. For testing the reveal without
 * refreshing twenty times.
 */
export function ticketSpotOverride() {
  if (typeof window === "undefined") return null;
  try {
    const q = new URLSearchParams(window.location.search).get("ticket");
    return TICKET_SPOTS.includes(q) ? q : null;
  } catch {
    return null;
  }
}

/**
 * Is `now` inside the festive window?
 *
 * Called on the CLIENT only. A server-rendered check would be baked in at
 * build time by Next's static generation and could be months stale, which is
 * exactly the bug this campaign must not have.
 */
export function isFestiveSeason(now = new Date()) {
  const start = new Date(FESTIVE_START);
  const end = new Date(FESTIVE_END);
  return now >= start && now < end;
}

/**
 * Preview override, for checking the theme outside December.
 *
 *   ?festive=on   force it on   ?festive=off  force it off
 *
 * The choice is kept for the tab (sessionStorage) so you can click around
 * without re-adding the query string. It never affects a normal visitor.
 */
export function festiveOverride() {
  if (typeof window === "undefined") return null;
  let fromQuery = null;
  try {
    const q = new URLSearchParams(window.location.search).get("festive");
    if (q === "on" || q === "off") {
      fromQuery = q;
      window.sessionStorage.setItem("citymore.festive.override", q);
    }
  } catch {
    // URLSearchParams is fine everywhere; sessionStorage can throw in
    // private windows. Either way, fall through to the date check.
  }
  if (fromQuery) return fromQuery === "on";
  try {
    const stored = window.sessionStorage.getItem("citymore.festive.override");
    if (stored === "on" || stored === "off") return stored === "on";
  } catch {
    /* ignore */
  }
  return null;
}
