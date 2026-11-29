import Link from "next/link";
import type { BlocSeats } from "@/lib/elections/provisional";

type ElectionResultsProps = { seats: readonly BlocSeats[]; scrutinized: string; updated: string; source: string };

export function ElectionResults({ seats, scrutinized, updated, source }: ElectionResultsProps) {
  return (
    <aside aria-labelledby="resultados-29n" className="bg-surface-black px-5 sm:px-8">
      <div className="mx-auto flex max-w-content flex-col gap-4 border-b border-on-dark/15 pt-6 pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="flex flex-col gap-1">
            <p id="resultados-29n" className="text-tagline text-on-dark text-balance">
              Resultados provisionales del 29&nbsp;de&nbsp;noviembre
            </p>
            <p className="text-caption text-on-dark-muted">
              Escrutado el {scrutinized} a las {updated}. Fuente:{" "}
              <a href={source} className="underline underline-offset-2 hover:text-on-dark">
                Ministerio del Interior
              </a>
              .
            </p>
          </div>
          <Link
            href="/simulator"
            className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-full bg-action-blue px-[22px] text-body text-ink transition-[background-color,scale] duration-200 ease-snappy hover:bg-action-blue-hover active:scale-[0.97] sm:self-auto"
          >
            Simular desde estos resultados
          </Link>
        </div>
        <ul aria-label="Escaños por partido" className="flex flex-wrap gap-x-5 gap-y-2">
          {seats.map(({ id, name, colour, seats: count }) => (
            <li key={id} className="flex items-baseline gap-2 text-caption text-on-dark-muted">
              <span aria-hidden="true" className="size-2.5 self-center rounded-full" style={{ backgroundColor: colour }} />
              {name}
              <span className="text-body font-semibold text-on-dark tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
