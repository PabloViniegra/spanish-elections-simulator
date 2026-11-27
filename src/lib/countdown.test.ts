import { describe, expect, it } from "vitest";
import { countdownParts, pollPhase } from "./countdown";

const opens = Date.parse("2026-11-29T09:00:00+01:00");
const closes = Date.parse("2026-11-29T20:00:00+01:00");

describe("countdownParts", () => {
  it("splits a duration into days, hours, minutes and seconds", () => {
    expect(countdownParts((86400 + 3 * 3600 + 4 * 60 + 5) * 1000)).toEqual({ days: 1, hours: 3, minutes: 4, seconds: 5 });
  });

  it("rounds a partial second up so the count never reaches zero early", () => {
    expect(countdownParts(59_001)).toEqual({ days: 0, hours: 0, minutes: 1, seconds: 0 });
  });

  it("clamps negative durations to zero", () => {
    expect(countdownParts(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});

describe("pollPhase", () => {
  it("counts down to opening until polls open", () => {
    expect(pollPhase(opens - 1000, opens, closes)).toEqual({
      phase: "before",
      parts: { days: 0, hours: 0, minutes: 0, seconds: 1 },
    });
  });

  it("counts down to closing from the moment polls open", () => {
    expect(pollPhase(opens, opens, closes)).toEqual({
      phase: "open",
      parts: { days: 0, hours: 11, minutes: 0, seconds: 0 },
    });
  });

  it("is closed from the moment polls close", () => {
    expect(pollPhase(closes, opens, closes)).toEqual({ phase: "closed" });
  });
});
