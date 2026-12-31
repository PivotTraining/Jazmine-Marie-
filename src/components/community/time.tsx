"use client";

import { useEffect, useState } from "react";
import { ago, HOME_ZONE, timeRange } from "@/lib/community/dates";

/** "5 min ago", kept fresh while the page is open. */
export function Ago({ iso }: { iso: string }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), 60000);
    return () => clearInterval(timer);
  }, []);
  return <time dateTime={iso} suppressHydrationWarning>{ago(iso)}</time>;
}

/** Calls are listed in Eastern time. A member somewhere else also sees her own. */
export function YourTime({ startsAt, endsAt }: { startsAt: string; endsAt: string }) {
  const [label, setLabel] = useState("");
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone || zone === HOME_ZONE) return;
    const here = timeRange(startsAt, endsAt, zone);
    if (here !== timeRange(startsAt, endsAt)) setLabel(`${here} where you are`);
  }, [startsAt, endsAt]);
  return label ? <span className="block">{label}</span> : null;
}
