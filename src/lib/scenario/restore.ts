import { baseById } from "@/lib/elections/bases";
import { provinces } from "@/lib/provinces";
import { baselineOf } from "./baselines";
import { fitsBase, parseScenarioParam } from "./url";

const provinceCodes = new Set(provinces.map(({ code }) => code));

// A shared link fits the base election it names, or none (FR-01, FR-10).
export function restoreScenario(param: string) {
  const scenario = parseScenarioParam(param);
  const base = scenario && baseById(scenario.baseElectionId);
  if (!scenario || !base) return null;
  const candidacyIds = new Set(base.election.candidacies.map(({ id }) => id));
  return fitsBase(scenario, baselineOf(base).scenario, provinceCodes, candidacyIds) ? scenario : null;
}
