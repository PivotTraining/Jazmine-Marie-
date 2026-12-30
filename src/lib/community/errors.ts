/** What the database says when it stops something, in words a member can use. */
const WORDS: Record<string, string> = {
  signed_out: "Please sign in again.",
  no_access: "Your membership isn't active, so this is closed right now.",
  guidelines: "Please agree to the community guidelines first.",
  admin_only: "Only an admin can do that.",
  not_found: "That isn't here any more. Refresh the page and try again.",
  empty: "Write something first.",
  too_long: "That's too long. Shorten it a little and try again.",
  too_fast: "You're posting very fast. Give it a minute and try again.",
  no_messages: "She isn't taking messages right now.",
  is_admin: "You can't do that to an admin.",
};

export class CommunityError extends Error {
  constructor(readonly code: string) {
    super(WORDS[code] ?? "Something went wrong. Please try again.");
  }
}

/** Turns a raw database message into one of ours. */
export function toCommunityError(raw: string): CommunityError {
  if (raw in WORDS) return new CommunityError(raw);
  if (/permission denied/i.test(raw)) return new CommunityError("no_access");
  if (/(zoom_url|recording_url|_url_check|_link_check)/.test(raw)) {
    const error = new CommunityError("link");
    error.message = "Links have to start with https://";
    return error;
  }
  if (/check constraint|violates not-null|invalid input/i.test(raw)) {
    const error = new CommunityError("invalid");
    error.message = "Something on the form is missing, too long, or out of order. Check the dates and required boxes.";
    return error;
  }
  return new CommunityError("unknown");
}
