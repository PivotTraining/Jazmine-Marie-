import { readFile } from "node:fs/promises";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";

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
export const TEST_COOKIE = "oh-test-person";

export function isTestCopy(): boolean {
  const preview = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
  return preview && process.env.VERCEL_ENV !== "production" && !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export const TEST_PEOPLE = {
  member: { id: "00000000-0000-4000-8000-000000000001", label: "A paying member", note: "Sees every room, can post, chat and RSVP." },
  new: { id: "00000000-0000-4000-8000-000000000002", label: "A woman who just joined", note: "Paid a minute ago. Sees the guidelines first." },
  admin: { id: "00000000-0000-4000-8000-000000000003", label: "An admin (what Jazmine sees)", note: "Everything a member sees, plus the pages that run the community." },
  unpaid: { id: "00000000-0000-4000-8000-000000000004", label: "Signed in, never paid", note: "Has an account but no membership." },
  lapsed: { id: "00000000-0000-4000-8000-000000000005", label: "A lapsed member", note: "Her subscription was cancelled in Stripe." },
  blocked: { id: "00000000-0000-4000-8000-000000000006", label: "A blocked member", note: "Paid up, but an admin blocked her." },
} as const;
export type TestPerson = keyof typeof TEST_PEOPLE;

const globalStore = globalThis as unknown as { __overcomeherTestDb?: Promise<PGlite> };

async function start(): Promise<PGlite> {
  const { PGlite: Database } = await import("@electric-sql/pglite");
  const db = new Database();
  const dir = path.join(process.cwd(), "supabase");
  const files = ["tests/supabase-stand-in.sql", "tests/accounts-stand-in.sql", "community.sql", "tests/sample-content.sql"];
  for (const file of files) await db.exec(await readFile(path.join(dir, file), "utf8"));
  return db;
}

export function testDatabase(): Promise<PGlite> {
  globalStore.__overcomeherTestDb ??= start().catch((error) => {
    globalStore.__overcomeherTestDb = undefined;
    throw error;
  });
  return globalStore.__overcomeherTestDb;
}

/** Runs one community function as the chosen sample person, the way Supabase would. */
export async function callTestCopy(personId: string | null, name: string, args: Record<string, unknown>): Promise<unknown> {
  const db = await testDatabase();
  const claims = JSON.stringify(personId ? { role: "authenticated", sub: personId } : { role: "anon" });
  const keys = Object.keys(args);
  const list = keys.map((key, index) => `${key} => $${index + 1}`).join(", ");
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [claims]);
    await tx.exec(`set local role ${personId ? "authenticated" : "anon"}`);
    const result = await tx.query<{ out: unknown }>(`select public.${name}(${list}) as out`, keys.map((key) => args[key]));
    return result.rows[0]?.out ?? null;
  });
}

/** Stands in for the Stripe webhook: writes the membership row the way it does. */
export async function setTestSubscription(personId: string, status: "active" | "canceled" | "past_due"): Promise<void> {
  const db = await testDatabase();
  await db.query("update public.memberships set status = $1 where user_id = $2", [status, personId]);
}
