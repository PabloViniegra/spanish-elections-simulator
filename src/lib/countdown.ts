export type CountdownParts = { days: number; hours: number; minutes: number; seconds: number };

export type PollPhase = { phase: "before" | "open"; parts: CountdownParts } | { phase: "closed" };

export function countdownParts(msLeft: number): CountdownParts {
  const total = Math.max(0, Math.ceil(msLeft / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function pollPhase(now: number, opens: number, closes: number): PollPhase {
  if (now < opens) return { phase: "before", parts: countdownParts(opens - now) };
  if (now < closes) return { phase: "open", parts: countdownParts(closes - now) };
  return { phase: "closed" };
}

// Re-aligned to every wall-clock second: setInterval drifts and would skip or repeat a second.
export function subscribeToSeconds(onTick: () => void) {
  let id: ReturnType<typeof setTimeout>;
  const schedule = () => {
    id = setTimeout(() => {
      onTick();
      schedule();
    }, 1005 - (Date.now() % 1000));
  };
  schedule();
  return () => clearTimeout(id);
}

export const currentSecond = () => Math.floor(Date.now() / 1000) * 1000;
