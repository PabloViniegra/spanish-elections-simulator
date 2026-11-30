import type { ComponentProps } from "react";
import type { Bloc } from "@/lib/elections/types";
import { ProvinceMap } from "./province-map";
import { ProvinceMapInteraction } from "./province-map-interaction";
import { ProvinceSeats } from "./province-seats";
import { ProvinceTable } from "./province-table";

export const provinceCount = (count: number) => (count === 1 ? "1 provincia" : `${count} provincias`);

type ProvinceMapSectionProps = {
  stale: boolean;
  led: readonly { bloc: Bloc; count: number }[];
  ties: number;
  largest: { name: string; deputies: number };
  smallest: { name: string; deputies: number };
  hasLocks: boolean;
  interaction: Omit<ComponentProps<typeof ProvinceMapInteraction>, "children">;
  map: ComponentProps<typeof ProvinceMap>;
  seats: ComponentProps<typeof ProvinceSeats>;
  table: ComponentProps<typeof ProvinceTable>;
};

export function ProvinceMapSection({ stale, led, ties, largest, smallest, hasLocks, interaction, map, seats, table }: ProvinceMapSectionProps) {
  return (
    <section aria-labelledby="province-map-title" className="flex flex-col gap-3">
      <h2 id="province-map-title" className="text-tagline">
        Más escaños por provincia
      </h2>
      {stale && (
        <p className="text-caption">
          <strong className="font-semibold">Último reparto válido.</strong>{" "}
          <span className="text-ink-muted-80">El mapa se actualiza cuando los porcentajes vuelven a caber en el 100 %.</span>
        </p>
      )}
      <div className={`flex flex-col gap-3 ${stale ? "grayscale" : ""}`}>
        <ul aria-label="Provincias donde cada partido saca más escaños" className="flex flex-wrap gap-x-4 gap-y-1 text-caption">
          {led.map(({ bloc, count }) => (
            <li key={bloc.id} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: bloc.colour }} />
              {bloc.name} <span className="text-ink-muted-80">· {provinceCount(count)}</span>
            </li>
          ))}
          {ties > 0 && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-[repeating-linear-gradient(45deg,var(--color-ink-muted-48)_0_1px,var(--color-canvas-parchment)_1px_3px)] ring-1 ring-ink-muted-48" />
              Empate <span className="text-ink-muted-80">· {provinceCount(ties)}</span>
            </li>
          )}
        </ul>
        <ProvinceMapInteraction {...interaction}>
          <ProvinceMap {...map} />
        </ProvinceMapInteraction>
        <p className="max-w-prose text-caption text-ink-muted-80">
          Las rayas grises marcan un empate en escaños; el reparto de cada provincia dice entre quiénes. El tamaño no refleja los escaños: {largest.name} elige {largest.deputies} y {smallest.name},{" "}
          {smallest.deputies}.{hasLocks && " El candado marca las provincias fijadas a mano."}
        </p>
        <ProvinceSeats {...seats} />
        <ProvinceTable {...table} />
      </div>
    </section>
  );
}
