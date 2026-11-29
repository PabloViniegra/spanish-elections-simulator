"use client";

import { useDeferredValue, useState, useTransition } from "react";
import { notify } from "@/components/feedback/notify";
import { baseOptions } from "@/lib/elections/base-options";
import { loadBase } from "@/lib/elections/load-base";
import { baselineFor, baselineOf } from "@/lib/scenario/baselines";
import { rankedBlocs, scenarioBlocs } from "@/lib/scenario/blocs";
import { adjustBlank, adjustShare, rebalance } from "@/lib/scenario/rebalance";
import { fitsInFull, othersShare, provinceShares, simulate } from "@/lib/scenario/simulate";
import type { ProvinceShares, Scenario } from "@/lib/scenario/types";
import type { SimulatorInitialState } from "@/lib/scenario/initial";
import { encodeScenario } from "@/lib/scenario/address";
import { provinces } from "@/lib/provinces";
import { simulationSeats } from "@/lib/elections/current";
import { DHONDT_ID } from "./ids";
import type { InputMode } from "./mode-switch";
import { useScenario } from "./use-scenario";
import { useScenarioAddress } from "./use-scenario-address";

const BLANK_FIELD = "blank";

function found<T>(value: T | undefined, code: string): T {
  if (value === undefined) throw new Error(`Unknown province ${code}`);
  return value;
}

// Kept outside the hook: React Compiler skips any hook holding a try/catch like this one.
const fetchBase = (id: string) =>
  loadBase(id).catch(() => {
    notify.error({ title: "No se ha podido cargar la elección", description: "Vuelve a seleccionarla para intentarlo de nuevo." });
    return undefined;
  });

export function useSimulator(initial: SimulatorInitialState) {
  const [loadedBases, setLoadedBases] = useState(() => new Map([[initial.base.election.id, initial.base]]));
  const [changingBase, startBaseChange] = useTransition();
  const { scenario, valid: latestValid, notice, update, discard, undo } = useScenario(initial.scenario ?? baselineOf(initial.base).scenario);
  // Inputs repaint first; the results re-render in the background so a slider never waits on them.
  const valid = useDeferredValue(latestValid);
  const base = loadedBases.get(valid.baseElectionId) ?? initial.base;
  // Results follow the blocs of the last valid scenario, the inputs those being edited (FR-11).
  const blocs = scenarioBlocs(valid, base);
  const editBlocs = scenarioBlocs(scenario, base);
  const baseline = baselineFor(base, blocs);
  const scenarioParam = base.election.id === baseOptions[0].id && valid === baselineOf(base).scenario ? null : encodeScenario(valid);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [mode, setMode] = useState<InputMode>("national");
  const [code, setCode] = useState("28");
  const [free, setFree] = useState(false);
  // Shares when the edit started: automatic adjustment scales from there.
  const [anchor, setAnchor] = useState<{ scope: string; field: string; base: ProvinceShares } | null>(null);
  useScenarioAddress(scenarioParam);

  const scope = mode === "national" ? mode : code;
  const edit = <T extends ProvinceShares>(current: T, field: string, apply: (base: T) => T, plain: T) => {
    // SAFETY: the scope pins the shape to the same type as `current`.
    const base = anchor?.scope === scope && anchor.field === field ? (anchor.base as T) : current;
    setAnchor({ scope, field, base });
    return free ? plain : apply(base);
  };
  const keptField = anchor?.scope === scope && anchor.field !== BLANK_FIELD ? anchor.field : undefined;
  const editsOf = <T extends ProvinceShares>(current: T, commit: (next: T) => void, others: number) => ({
    onShareChange: (blocId: string, value: number) =>
      commit(edit(current, blocId, (from) => adjustShare(from, blocId, value), { ...current, shares: { ...current.shares, [blocId]: value } })),
    onBlankChange: (blank: number) => commit(edit(current, BLANK_FIELD, (from) => adjustBlank(from, blank), { ...current, blank })),
    onRebalance: () => {
      setAnchor(null);
      commit(rebalance(current, others, keptField));
    },
  });
  // FR-04: starting over throws edits away, so it can be undone.
  const restart = (next: Scenario, message: string) => {
    setAnchor(null);
    discard(next, message);
  };
  const updateUnanchored = (next: Scenario) => {
    setAnchor(null);
    update(next);
  };
  const reset = () => restart(baseline.scenario, `Escenario restablecido a los votos de ${base.label}.`);
  const changeBase = (id: string) => {
    startBaseChange(async () => {
      const next = loadedBases.get(id) ?? await fetchBase(id);
      if (!next) return;
      setLoadedBases((loaded) => new Map(loaded).set(id, next));
      restart(baselineOf(next).scenario, `Votos de partida: generales de ${next.label}.`);
    });
  };

  const stale = !fitsInFull(scenario);
  const simulation = simulate(valid, base.election, blocs, simulationSeats);
  const lockedCodes = provinces.map((province) => province.code).filter((locked) => scenario.provinces?.[locked]);
  const projected = provinceShares(found(simulation.provinces.get(code), code), blocs);
  const province = scenario.provinces?.[code] ?? projected;
  // P-05: regional blocs only appear where they ran or the user gave them votes.
  const provinceBlocs = editBlocs.filter((bloc) =>
    bloc.candidacyIds.length === 0 || (baseline.simulation.provinces.get(code)?.get(bloc.id) ?? 0) > 0 || (province.shares[bloc.id] ?? 0) > 0,
  );
  const editProvince = (next: ProvinceShares) => update({ ...scenario, provinces: { ...scenario.provinces, [code]: next } });
  const unlockProvince = () => {
    const rest = Object.entries(scenario.provinces ?? {}).filter(([locked]) => locked !== code);
    const name = provinces.find((option) => option.code === code)?.name;
    restart({ ...scenario, provinces: rest.length > 0 ? Object.fromEntries(rest) : undefined }, `${name} vuelve a la proyección.`);
  };
  const showDetail = (next: string) => {
    setCode(next);
    const panel = document.getElementById(DHONDT_ID);
    panel?.scrollIntoView();
    panel?.querySelector("select")?.focus({ preventScroll: true });
  };
  const result = found(
    simulation.results.find((constituency) => constituency.code === code),
    code,
  );
  const picked = new Set([...selected].filter((blocId) => blocs.some((bloc) => bloc.id === blocId)));
  const toggle = (blocId: string) => {
    const next = new Set(picked);
    if (!next.delete(blocId)) next.add(blocId);
    setSelected(next);
  };

  return {
    brokenLink: initial.brokenLink,
    changingBase,
    scenario,
    valid,
    scenarioParam,
    notice,
    undo,
    base,
    blocs,
    editBlocs,
    baseline,
    simulation,
    ranked: rankedBlocs(blocs, simulation.seats),
    editedBloc: mode === "national" && anchor?.scope === "national"
      ? blocs.find((bloc) => bloc.id === anchor.field)
      : undefined,
    stale,
    mode,
    setMode,
    code,
    setCode,
    free,
    setFree,
    lockedCodes,
    province,
    provinceBlocs,
    result,
    picked,
    toggle,
    nationalEdits: editsOf(scenario, update, baseline.others),
    provinceEdits: editsOf(province, editProvince, othersShare(projected)),
    restart,
    updateUnanchored,
    reset,
    changeBase,
    unlockProvince,
    showDetail,
  };
}
