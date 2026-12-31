"use server";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { isTestCopy, setTestSubscription, TEST_COOKIE, TEST_PEOPLE, type TestPerson } from "@/lib/community/test-copy";

export async function comeInAs(form: FormData) {
  if (!isTestCopy()) notFound();
  const person = String(form.get("person") ?? "");
  const jar = await cookies();
  if (person in TEST_PEOPLE) jar.set(TEST_COOKIE, person, { httpOnly: true, sameSite: "lax", secure: process.env.VERCEL_ENV === "preview", path: "/" });
  else jar.delete(TEST_COOKIE);
  redirect(person === "admin" ? "/community/admin" : "/community");
}

/** Plays the part of Stripe telling the site a subscription changed. */
export async function pretendStripeSays(form: FormData) {
  if (!isTestCopy()) notFound();
  const status = form.get("status") === "active" ? "active" : form.get("status") === "past_due" ? "past_due" : "canceled";
  await setTestSubscription(TEST_PEOPLE.member.id, status);
  (await cookies()).set(TEST_COOKIE, "member", { httpOnly: true, sameSite: "lax", secure: process.env.VERCEL_ENV === "preview", path: "/" });
  redirect("/community");
}
