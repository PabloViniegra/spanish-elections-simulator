import { provisionalResults, provisionalSeats } from "@/lib/elections/provisional";
import { ElectionResults } from "./election-results";

export function ElectionNotice() {
  return <ElectionResults seats={provisionalSeats()} {...provisionalResults} />;
}
