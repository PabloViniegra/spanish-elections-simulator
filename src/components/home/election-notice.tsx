import { currentSecond } from "@/lib/countdown";
import { ElectionCountdown } from "./election-countdown";
import { HideAfter } from "./hide-after";

// Peninsular time (CET): Canarias votes at the same local hours, so its polls open an hour after this.
const ELECTION_DAY = "2026-11-29T00:00:00+01:00";
const POLLS_OPEN = "2026-11-29T09:00:00+01:00";
const POLLS_CLOSE = "2026-11-29T20:00:00+01:00";
const HIDE_AT = "2026-11-30T00:00:00+01:00";

export function ElectionNotice() {
  const now = currentSecond();
  const when = now >= Date.parse(ELECTION_DAY) ? "Hoy" : "Este domingo";
  return (
    <HideAfter at={HIDE_AT} serverNow={now}>
      <aside aria-label="Aviso de elecciones" className="bg-surface-black px-5 sm:px-8">
        <div className="mx-auto flex max-w-content flex-col gap-4 border-b border-on-dark/15 pt-6 pb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <p className="text-tagline text-on-dark text-balance">
            {when}, 29&nbsp;de&nbsp;noviembre, hay elecciones.
          </p>
          <ElectionCountdown opens={POLLS_OPEN} closes={POLLS_CLOSE} serverNow={now} />
        </div>
      </aside>
    </HideAfter>
  );
}
