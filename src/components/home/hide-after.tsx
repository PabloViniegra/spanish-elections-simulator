"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { currentSecond, subscribeToSeconds } from "@/lib/countdown";

type HideAfterProps = { at: string; serverNow: number; children: ReactNode };

export function HideAfter({ at, serverNow, children }: HideAfterProps) {
  const now = useSyncExternalStore(subscribeToSeconds, currentSecond, () => serverNow);
  return now >= Date.parse(at) ? null : children;
}
