"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { autosaveLimits, clientIp, firstBlocked, shortLinkLimits, tooManyAttempts } from "@/lib/rate-limit/rules";
import { consume } from "@/lib/rate-limit/store";
import { serverFailure } from "@/lib/server-error";
import { storeShortLink } from "@/lib/short-links/queries";
import type { SaveState } from "@/lib/simulations/forms";
import { insertSimulationIfRoom } from "@/lib/simulations/queries";
import { builderHref, builderResultsHref } from "./address";
import { isComplete } from "./allocate";
import { INVALID_BUILT } from "./messages";
import { findBuilt, updateOwnedBuilt } from "./queries";
import { builderReference } from "./reference";
import { createBuiltAs, type DraftState, saveBuiltDraftAs } from "./save";
import { validBuilt } from "./schema";
import { BUILT_SCENARIO_MAX } from "./schema";

const id = z.string().max(64);
const json = z.string().max(BUILT_SCENARIO_MAX);

// Opens the first province of the new election, or its Congreso when the votes
// were imported, or returns why it was not created.
export async function createBuilt(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const session = await getSession();
  const state: SaveState = await createBuiltAs(session?.user.id, formData, insertSimulationIfRoom, builderReference).catch(serverFailure);
  if (!state?.id) return state;
  revalidatePath("/profile");
  redirect(formData.get("provinces") ? builderResultsHref(state.id) : builderHref(state.id));
}

export async function saveBuiltDraft(simulationId: string, scenario: string, revision: number): Promise<DraftState> {
  const session = await getSession();
  const input = z.tuple([id, json, z.int().nonnegative()]).safeParse([simulationId, scenario, revision]);
  if (!input.success) return { error: INVALID_BUILT };
  try {
    const blocked = session ? await firstBlocked(autosaveLimits(session.user.id), consume) : null;
    if (blocked !== null) return { error: tooManyAttempts(blocked) };
    // No revalidation: it would re-render the wizard with every save and could
    // overtake a navigation away from it. The profile is dynamic anyway.
    return await saveBuiltDraftAs(session?.user.id, input.data[0], input.data[1], updateOwnedBuilt, builderReference, input.data[2]);
  } catch (error) {
    if (error instanceof Error) return serverFailure(error);
    throw error;
  }
}

// The short link id of a complete built election the user owns, or null. The
// link keeps the election as it is now; later edits do not change it.
export async function shareBuilt(simulationId: string) {
  const session = await getSession();
  const input = id.safeParse(simulationId);
  if (!session || !input.success) return null;
  const found = await findBuilt(session.user.id, input.data);
  const scenario = found && validBuilt(found.scenario, builderReference);
  if (!found || !scenario || !isComplete(scenario, builderReference)) return null;
  if ((await firstBlocked(shortLinkLimits(clientIp(await headers())), consume)) !== null) return null;
  return storeShortLink(found.scenario, "built");
}
