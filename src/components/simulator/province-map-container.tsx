"use client";

import { useState } from "react";
import type { ConstituencyResult } from "@/lib/engine/types";
import type { Bloc } from "@/lib/elections/types";
import { provinces } from "@/lib/provinces";
import { provinceWinners } from "@/lib/scenario/province-winners";
import { PROVINCE_INPUTS_ID } from "./ids";
import { CITY_CODES } from "./province-map";
import { provinceCount, ProvinceMapSection } from "./province-map-section";

type ProvinceMapContainerProps = {
  blocs: readonly Bloc[];
  results: readonly ConstituencyResult[];
  stale: boolean;
  selected: string | null;
  lockedCodes: readonly string[];
  onPick?: (code: string) => void;
  onDetail: (code: string) => void;
};

// FR-07: provinces coloured by the bloc with the most seats, ties striped.
export function ProvinceMapContainer({ blocs, results, stale, selected, lockedCodes, onPick, onDetail }: ProvinceMapContainerProps) {
  const [active, setActive] = useState<string | null>(null);
  const [mouse, setMouse] = useState(false);
  const outcomes = provinceWinners(results);
  const blocOf = new Map(blocs.map((bloc) => [bloc.id, bloc]));
  const known = (ids: readonly string[]) => ids.flatMap((id) => blocOf.get(id) ?? []);
  const rows = provinces.map(({ code, name }) => {
    const outcome = outcomes.get(code);
    return {
      code,
      name,
      deputies: results.find((result) => result.code === code)?.seats ?? 0,
      leaders: known(outcome?.leaders ?? []),
      tied: (outcome?.leaders.length ?? 0) > 1,
      seats: (outcome?.seats ?? []).flatMap(({ id, seats }) => known([id]).map((bloc) => ({ bloc, seats }))),
    };
  });
  const ties = rows.filter((row) => row.tied).length;
  const led = blocs
    .map((bloc) => ({ bloc, count: rows.filter((row) => !row.tied && row.leaders[0]?.id === bloc.id).length }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);
  const mainland = rows.filter((row) => !CITY_CODES.has(row.code));
  const largest = mainland.reduce((most, row) => (row.deputies > most.deputies ? row : most));
  const smallest = mainland.reduce((least, row) => (row.deputies < least.deputies ? row : least));
  const summary = [...led.map(({ bloc, count }) => `${bloc.name} en ${provinceCount(count)}`), ...(ties > 0 ? [`empate en ${provinceCount(ties)}`] : [])].join(", ");
  const hovered = mouse ? rows.find((row) => row.code === active) ?? null : null;
  const shown = (mouse ? null : active) ?? selected;
  const edit = () => {
    const inputs = document.getElementById(PROVINCE_INPUTS_ID);
    inputs?.scrollIntoView();
    inputs?.querySelector("select")?.focus({ preventScroll: true });
  };

  return (
    <ProvinceMapSection
      stale={stale}
      led={led}
      ties={ties}
      largest={largest}
      smallest={smallest}
      hasLocks={lockedCodes.length > 0}
      interaction={{
        province: hovered,
        onMouseChange: setMouse,
        hint: onPick ? (hovered?.code === selected ? null : "Haz clic para editar esta provincia.") : "Haz clic para ver su reparto D’Hondt.",
      }}
      map={{
        leaders: new Map(rows.map((row) => [row.code, row.leaders])),
        active,
        selected,
        lockedCodes: new Set(lockedCodes),
        label: `Mapa del partido con más escaños en cada provincia: ${summary}.`,
        onActive: setActive,
        onPick,
        onDetail,
      }}
      seats={{
        province: rows.find((row) => row.code === shown) ?? null,
        editing: shown !== null && shown === selected,
        onEdit: edit,
        onDetail: () => shown && onDetail(shown),
      }}
      table={{
        rows,
        lockedCodes,
        onEdit:
          onPick &&
          ((code) => {
            onPick(code);
            edit();
          }),
      }}
    />
  );
}
