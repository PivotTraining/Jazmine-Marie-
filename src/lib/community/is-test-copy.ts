/**
 * The test copy.
 *
 * On a preview build with no Supabase keys, the community runs on a small
 * Postgres that lives in the server's memory. It loads the same
 * supabase/community.sql as the real thing, so the same rules decide who can
 * see and do what. Everything in it is sample content and it resets often.
 *
 * It can never run on the live site: VERCEL_ENV is "production" there.
 */
export function isTestCopy(): boolean {
  const preview = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
  return preview && process.env.VERCEL_ENV !== "production" && !process.env.NEXT_PUBLIC_SUPABASE_URL;
}
