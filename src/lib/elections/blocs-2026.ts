import type { Bloc } from "./types";

// Default blocs for the November 2026 base (R-08). Regional lists of PSOE, PP,
// Frente Amplio, EH Bildu, BNG and CC count with their national party, as the
// Ministerio del Interior groups them; every other candidacy with a seat is
// its own bloc. Ids are the candidacy codes in src/data/elections/2026-11.json.
export const blocs2026: Bloc[] = [
  { id: "pp", name: "PP", colour: "#1d84ce", candidacyIds: ["7", "46"] },
  { id: "psoe", name: "PSOE", colour: "#e30613", candidacyIds: ["1", "16", "24", "41", "54", "64", "68"] },
  { id: "vox", name: "Vox", colour: "#63be21", candidacyIds: ["6"] },
  { id: "erc", name: "ERC", colour: "#ffb232", candidacyIds: ["43"] },
  {
    id: "fa",
    name: "Frente Amplio",
    colour: "#e51c55",
    candidacyIds: ["13", "14", "23", "25", "45", "57", "72", "130", "154"],
  },
  { id: "bildu", name: "EH Bildu", colour: "#b5cf18", candidacyIds: ["69", "133"] },
  { id: "junts", name: "Junts", colour: "#00c3b2", candidacyIds: ["42"] },
  { id: "adelante", name: "Adelante Andalucía", colour: "#24c87f", candidacyIds: ["4"] },
  { id: "compromis", name: "Compromís", colour: "#f15722", candidacyIds: ["77"] },
  { id: "bng", name: "BNG", colour: "#76b3dd", candidacyIds: ["56", "109"] },
  { id: "pnv", name: "PNV", colour: "#2a8343", candidacyIds: ["70"] },
  { id: "cc", name: "CC", colour: "#ffd700", candidacyIds: ["28", "137"] },
  { id: "upn", name: "UPN", colour: "#2b4c8c", candidacyIds: ["67"] },
];
