"use client";

import { useSyncExternalStore } from "react";
import { currentSecond, pollPhase, subscribeToSeconds, type CountdownParts } from "@/lib/countdown";

type UnitKey = keyof CountdownParts;

const labels = {
  days: (n) => (n === 1 ? "día" : "días"),
  hours: () => "h",
  minutes: () => "min",
  seconds: () => "s",
} satisfies Record<UnitKey, (n: number) => string>;

function Unit({ unit, value }: { unit: UnitKey; value: number }) {
  const text = String(value).padStart(unit === "days" ? 1 : 2, "0");
  return (
    <span className="flex items-baseline gap-1">
      {/* Keyed by value so only the digits that changed replay the roll. */}
      <span
        key={text}
        className={`digit-roll inline-block text-display-md leading-none tabular-nums ${unit === "seconds" ? "text-action-blue" : "text-on-dark"}`}
      >
        {text}
      </span>
      <span className="text-caption text-on-dark-muted">{labels[unit](value)}</span>
    </span>
  );
}

function Countdown({ parts }: { parts: CountdownParts }) {
  const units: UnitKey[] = parts.days === 0 ? ["hours", "minutes", "seconds"] : ["days", "hours", "minutes", "seconds"];
  return (
    <span className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
      {units.map((unit) => (
        <Unit key={unit} unit={unit} value={parts[unit]} />
      ))}
    </span>
  );
}

type ElectionCountdownProps = { opens: string; closes: string; serverNow: number };

// Hydrating from the server's clock makes the first paint match the server HTML, so nothing shifts.
export function ElectionCountdown({ opens, closes, serverNow }: ElectionCountdownProps) {
  const now = useSyncExternalStore(subscribeToSeconds, currentSecond, () => serverNow);
  const state = pollPhase(now, Date.parse(opens), Date.parse(closes));

  if (state.phase === "closed") {
    return (
      <p className="settle text-tagline text-on-dark">
        Han cerrado los colegios. <span className="text-action-blue">Empieza el escrutinio.</span>
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption text-on-dark-muted">
        {state.phase === "before" ? "Los colegios abren en" : "Los colegios cierran en"}
      </p>
      <Countdown parts={state.parts} />
    </div>
  );
}
