"use client";

import { useEffect } from "react";
import { noticesRead, threadRead } from "@/app/community/actions";

/** Opening the bell counts as seeing what's in it. */
export function ClearNotices({ any }: { any: boolean }) {
  useEffect(() => {
    if (!any) return;
    const timer = setTimeout(() => void noticesRead(), 2500);
    return () => clearTimeout(timer);
  }, [any]);
  return null;
}

/** Marks a private conversation read when she opens it and again when she leaves. */
export function ClearThread({ id }: { id: number }) {
  useEffect(() => {
    void threadRead(id);
    return () => void threadRead(id);
  }, [id]);
  return null;
}
