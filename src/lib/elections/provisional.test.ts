import { describe, expect, it } from "vitest";
import { provisionalSeats } from "./provisional";

describe("provisionalSeats", () => {
  const seats = provisionalSeats();

  it("shares out the whole Congreso", () => {
    expect(seats.reduce((sum, bloc) => sum + bloc.seats, 0)).toBe(350);
  });

  it("lists the blocs from most to fewest seats", () => {
    expect(seats.map((bloc) => bloc.seats)).toEqual(seats.map((bloc) => bloc.seats).toSorted((a, b) => b - a));
    expect(seats.slice(0, 3)).toMatchObject([
      { id: "pp", seats: 132 },
      { id: "psoe", seats: 116 },
      { id: "vox", seats: 52 },
    ]);
  });
});
