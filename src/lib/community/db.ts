import { cache } from "react";
import { cookies } from "next/headers";
import { getSessionSupabase } from "@/lib/supabase-session";
import { CommunityError, toCommunityError } from "./errors";
import { callTestCopy, isTestCopy, TEST_COOKIE, TEST_PEOPLE, type TestPerson } from "./test-copy";

async function testPersonId(): Promise<string | null> {
  const chosen = (await cookies()).get(TEST_COOKIE)?.value;
  return chosen && chosen in TEST_PEOPLE ? TEST_PEOPLE[chosen as TestPerson].id : null;
}

/**
 * Runs one of the community_* functions in supabase/community.sql as the
 * signed-in member. The database decides what she may see and do, so there is
 * no service role key anywhere in the community.
 */
export async function call<T = void>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  if (isTestCopy()) {
    const personId = await testPersonId();
    if (!personId) throw new CommunityError("signed_out");
    try {
      return (await callTestCopy(personId, name, args)) as T;
    } catch (error) {
      const raw = error instanceof Error ? error.message : String(error);
      const known = toCommunityError(raw);
      if (known.code === "unknown") console.error("Community call failed", { name, raw });
      throw known;
    }
  }

  const supabase = await getSessionSupabase();
  const { data, error } = await supabase.rpc(name, args);
  if (error) {
    const known = toCommunityError(error.message);
    if (known.code === "unknown") console.error("Community call failed", { name, code: error.code, raw: error.message });
    throw known;
  }
  return data as T;
}

/** The same call made twice while drawing one page only reaches the database once. */
export const cachedCall = cache(<T,>(name: string): Promise<T> => call<T>(name));
