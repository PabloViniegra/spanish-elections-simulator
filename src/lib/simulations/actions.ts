"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { serverFailure } from "@/lib/server-error";
import type { SaveState } from "./forms";
import { deleteOwnedSimulation, insertSimulationIfRoom, updateOwnedSimulation } from "./queries";
import { saveSimulationAs, updateSimulationAs } from "./save";

export async function saveSimulation(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const session = await getSession();
  const state: SaveState = await saveSimulationAs(session?.user.id, formData, insertSimulationIfRoom).catch(serverFailure);
  if (state?.saved) revalidatePath("/profile");
  return state;
}

// Renames a saved simulation, or overwrites it with the scenario sent.
export async function updateSimulation(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const session = await getSession();
  const state: SaveState = await updateSimulationAs(session?.user.id, formData, updateOwnedSimulation).catch(serverFailure);
  if (state?.saved) revalidatePath("/profile");
  return state;
}

// True once the simulation is gone.
export async function deleteSimulation(id: string) {
  const session = await getSession();
  const input = z.string().max(64).safeParse(id);
  if (!session || !input.success) return false;
  const deleted = await deleteOwnedSimulation(session.user.id, input.data);
  if (deleted) revalidatePath("/profile");
  return deleted;
}
