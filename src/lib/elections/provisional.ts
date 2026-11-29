import election from "@/data/elections/2026-11.json";
import { blocs2026 } from "./blocs-2026";

export const provisionalResults = {
  scrutinized: "99,67 %",
  updated: "00:27 del 30 de noviembre",
  source: "https://resultados.29neleccionesgenerales.es/",
} as const;

export type BlocSeats = { id: string; name: string; colour: string; seats: number };

export function provisionalSeats(): BlocSeats[] {
  const elected = new Map<string, number>();
  for (const constituency of election.constituencies) {
    for (const { candidacyId, elected: seats } of constituency.results) {
      elected.set(candidacyId, (elected.get(candidacyId) ?? 0) + seats);
    }
  }
  return blocs2026
    .map(({ id, name, colour, candidacyIds }) => ({
      id,
      name,
      colour,
      seats: candidacyIds.reduce((sum, candidacyId) => sum + (elected.get(candidacyId) ?? 0), 0),
    }))
    .sort((a, b) => b.seats - a.seats);
}
