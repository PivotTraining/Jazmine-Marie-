import { readFile } from "node:fs/promises";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";

export { isTestCopy } from "./is-test-copy";

export const TEST_COOKIE = "oh-test-person";

export const TEST_PEOPLE = {
  member: { id: "00000000-0000-4000-8000-000000000001", label: "A paying member", note: "Sees every room, can post, chat and RSVP." },
  new: { id: "00000000-0000-4000-8000-000000000002", label: "A woman who just joined", note: "Paid a minute ago. Sees the guidelines first." },
  admin: { id: "00000000-0000-4000-8000-000000000003", label: "An admin (what Jazmine sees)", note: "Everything a member sees, plus the pages that run the community." },
  unpaid: { id: "00000000-0000-4000-8000-000000000004", label: "Signed in, never paid", note: "Has an account but no membership." },
  lapsed: { id: "00000000-0000-4000-8000-000000000005", label: "A lapsed member", note: "Her subscription was cancelled in Stripe." },
  blocked: { id: "00000000-0000-4000-8000-000000000006", label: "A blocked member", note: "Paid up, but an admin blocked her." },
} as const;
export type TestPerson = keyof typeof TEST_PEOPLE;

type Args = Record<string, unknown>;
/** One thing somebody did: who, which community function, with what, and when. */
interface Step { person: string | null; name: string; args: Args; at: string }
interface Copy { day: string; db: PGlite; writes: Set<string>; done: number; turn: Promise<unknown> }

const globalStore = globalThis as unknown as { __overcomeherTestCopy?: { day: string; copy: Promise<Copy> } };
const SUBSCRIPTION = "#subscription";
const ONE_DAY = 24 * 60 * 60;

/*
 * Vercel can run several copies of the server at once, each with its own
 * memory. To keep them the same, everything anyone does goes on a shared list
 * in Vercel's Runtime Cache, and each copy catches up on that list before it
 * answers. The list starts over with every new build and every new day.
 */
const today = () => `${process.env.VERCEL_DEPLOYMENT_ID ?? "local"}-${new Date().toISOString().slice(0, 10)}`;
interface SharedCache { get(key: string): Promise<unknown>; set(key: string, value: unknown, options?: { ttl?: number; name?: string }): Promise<void> }
const alone = new Map<string, unknown>();

function list(day: string) {
  // The same place @vercel/functions getCache() looks. Off Vercel there's only one copy, so its own memory will do.
  const vercel = globalThis as unknown as Record<symbol, { get?: () => { cache?: SharedCache } | undefined } | undefined>;
  const cache = vercel[Symbol.for("@vercel/request-context")]?.get?.()?.cache;
  return {
    get: async (key: string): Promise<unknown> => (cache ? cache.get(`${day}-${key}`) : alone.get(`${day}-${key}`)),
    set: async (key: string, value: unknown): Promise<void> => {
      if (cache) await cache.set(`${day}-${key}`, value, { ttl: ONE_DAY, name: "community test copy" });
      else alone.set(`${day}-${key}`, value);
    },
  };
}

async function start(day: string): Promise<Copy> {
  const { PGlite: Database } = await import("@electric-sql/pglite");
  const shared = list(day);
  let began = await shared.get("began");
  if (typeof began !== "string") {
    began = new Date().toISOString();
    await shared.set("began", began);
  }

  const db = new Database();
  // Catching up has to land on the same times and the same posting limits, so
  // the test copy's clock can be set. Nothing else in the rules is changed.
  await db.exec(`create schema if not exists private;
    create function private.test_now() returns timestamptz language sql stable set search_path = '' as
    $$ select coalesce(nullif(current_setting('test.now', true), '')::timestamptz, pg_catalog.now()) $$;`);
  await db.query("select set_config('test.now', $1, false)", [began]);
  const dir = path.join(process.cwd(), "supabase");
  for (const file of ["tests/supabase-stand-in.sql", "tests/accounts-stand-in.sql", "community.sql", "tests/sample-content.sql"]) {
    await db.exec((await readFile(path.join(dir, file), "utf8")).replace(/(?<![\w.])now\(\)/g, "private.test_now()"));
  }
  await db.exec("grant execute on function private.test_now() to public; grant usage on schema private to anon; select set_config('test.now', '', false);");

  const writes = await db.query<{ proname: string }>(
    "select proname from pg_proc where pronamespace = 'public'::regnamespace and proname like 'community_%' and provolatile = 'v'");
  const names = new Set(writes.rows.map((row) => row.proname));
  names.delete("community_enter"); // Runs on every page, and each copy can do it for itself.
  return { day, db, writes: names, done: 0, turn: Promise.resolve() };
}

async function getCopy(): Promise<Copy> {
  const day = today();
  if (globalStore.__overcomeherTestCopy?.day !== day) {
    const copy = start(day).catch((error) => {
      globalStore.__overcomeherTestCopy = undefined;
      throw error;
    });
    globalStore.__overcomeherTestCopy = { day, copy };
  }
  return globalStore.__overcomeherTestCopy!.copy;
}

/** Runs one community function as the chosen sample person, the way Supabase would. */
async function run(db: PGlite, { person, name, args, at }: Step): Promise<unknown> {
  if (name === SUBSCRIPTION) {
    // Stands in for the Stripe webhook: writes the membership row the way it does.
    await db.query("update public.memberships set status = $1 where user_id = $2", [args.status, person]);
    return null;
  }
  const claims = JSON.stringify(person ? { role: "authenticated", sub: person } : { role: "anon" });
  const keys = Object.keys(args);
  const params = keys.map((key, index) => `${key} => $${index + 1}`).join(", ");
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true), set_config('test.now', $2, true)", [claims, at]);
    await tx.exec(`set local role ${person ? "authenticated" : "anon"}`);
    const result = await tx.query<{ out: unknown }>(`select public.${name}(${params}) as out`, keys.map((key) => args[key]));
    return result.rows[0]?.out ?? null;
  });
}

async function catchUp(copy: Copy): Promise<void> {
  const shared = list(copy.day);
  for (let size = 1; ; size = 25) {
    const next = (await Promise.all(Array.from({ length: size }, (_, index) => shared.get(`step-${copy.done + index + 1}`)))) as (Step | null | undefined)[];
    for (const step of next) {
      if (!step) return;
      if (step.name !== SUBSCRIPTION) await run(copy.db, { ...step, name: "community_enter", args: {} }).catch(() => undefined);
      // A step that was refused the first time is refused again here, which keeps the numbering the same.
      await run(copy.db, step).catch(() => undefined);
      copy.done += 1;
    }
  }
}

async function takeTurn<T>(work: (copy: Copy) => Promise<T>): Promise<T> {
  const copy = await getCopy();
  const mine = copy.turn.then(async () => {
    await catchUp(copy);
    return work(copy);
  });
  copy.turn = mine.catch(() => undefined);
  return mine;
}

export async function callTestCopy(person: string | null, name: string, args: Args): Promise<unknown> {
  return takeTurn(async (copy) => {
    const step: Step = { person, name, args, at: new Date().toISOString() };
    if (!copy.writes.has(name) && name !== SUBSCRIPTION) return run(copy.db, step);
    try {
      return await run(copy.db, step);
    } finally {
      copy.done += 1;
      await list(copy.day).set(`step-${copy.done}`, step);
    }
  });
}

export async function setTestSubscription(person: string, status: "active" | "canceled" | "past_due"): Promise<void> {
  await callTestCopy(person, SUBSCRIPTION, { status });
}
