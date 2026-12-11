/**
 * Single source of truth for the wedding details.
 * Both the invitation (App.tsx) and the admin link generator (Admin.tsx) read from here.
 */

export const WEDDING = {
  brideName: "Vihara",
  groomName: "Chamoth",
  brideParents: ["Mr. Nimal Withana", "Mrs. Amara Chandrakanthi"],
  groomParents: ["Mr. Jayasiri", "Mrs. Ramya Hettiarachchi"],

  // Sri Lanka time (+05:30)
  date: new Date("2026-01-15T09:30:00+05:30"),
  dateLabel: "2026.01.15",
  startTime: "09:30 AM",
  endTime: "04:00 PM",
  poruwaTime: "10:00 AM",

  venueName: "Sueen Nature Resort",
  venueLocation: "Sri Lanka",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Sueen Nature Resort Sri Lanka"),
};

export const weddingWeekday = WEDDING.date
  .toLocaleDateString("en-US", { weekday: "long", timeZone: "Asia/Colombo" })
  .toUpperCase();

/**
 * Google Apps Script web-app URL (see Code.ts).
 * Set VITE_SCRIPT_URL in Vercel / .env.local, or paste the URL here.
 */
export const SCRIPT_URL: string = import.meta.env.VITE_SCRIPT_URL || "";

/* ------------------------------------------------------------------ */
/* Guest prefix logic                                                  */
/* ------------------------------------------------------------------ */

export const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
export type Prefix = (typeof PREFIXES)[number];

// Short, URL-safe codes used in the invitation link (?p=mr)
const PREFIX_SLUGS: Record<Prefix, string> = {
  "Mr.": "mr",
  "Mrs.": "mrs",
  "Miss": "miss",
  "Mr. & Mrs.": "mrmrs",
  "Family": "family",
  "Dear": "",
};

export function prefixFromSlug(slug: string | null): Prefix {
  if (!slug) return "Dear";
  const s = slug.trim().toLowerCase();
  const bySlug = (Object.keys(PREFIX_SLUGS) as Prefix[]).find((p) => PREFIX_SLUGS[p] === s);
  if (bySlug) return bySlug;
  // Backward compatibility with old links that used the full prefix text (?p=Mr.)
  const byText = PREFIXES.find((p) => p.toLowerCase() === s);
  return byText ?? "Dear";
}

export function cleanName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

/**
 * Combines prefix + name. "Dear" is a message style, not part of the name,
 * so it is never included here (the greeting adds "Dear" itself).
 */
export function formatDisplayName(prefix: Prefix, rawName: string): string {
  const name = cleanName(rawName);
  if (!name) return "";
  switch (prefix) {
    case "Family":
      return `${name} and Family`;
    case "Dear":
      return name;
    default:
      return `${prefix} ${name}`;
  }
}

export function formatGreeting(displayName: string): string {
  return `Dear ${displayName}`;
}

/** {baseURL}/{guestName}?p={prefixCode} with the name safely encoded. */
export function buildInviteLink(baseUrl: string, prefix: Prefix, rawName: string): string {
  const name = cleanName(rawName);
  const encoded = encodeURIComponent(name).replace(
    /[.!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()
  );
  const slug = PREFIX_SLUGS[prefix];
  return `${baseUrl.replace(/\/+$/, "")}/${encoded}${slug ? `?p=${slug}` : ""}`;
}

/** Reads the guest from the current URL: /{guestName}?p=mr (or legacy ?n=Name&p=Mr.) */
export function readGuestFromLocation(loc: Location = window.location): { prefix: Prefix; name: string; displayName: string } | null {
  const params = new URLSearchParams(loc.search);
  let raw = params.get("n") ?? "";
  if (!raw) {
    const segment = loc.pathname.replace(/^\/+|\/+$/g, "").split("/")[0] ?? "";
    try {
      raw = decodeURIComponent(segment);
    } catch {
      raw = segment;
    }
  }
  const name = cleanName(raw);
  if (!name || name.toLowerCase() === "admin" || name.toLowerCase() === "index.html") return null;
  const prefix = prefixFromSlug(params.get("p"));
  return { prefix, name, displayName: formatDisplayName(prefix, name) };
}

export function buildInviteMessage(displayName: string, link: string): string {
  return `${formatGreeting(displayName)} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${WEDDING.groomName} & ${WEDDING.brideName}`;
}
