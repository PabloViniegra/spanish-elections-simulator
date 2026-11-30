import { and, count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { type ScenarioKind, simulation, user } from "@/lib/db/schema";
import { MAX_SIMULATIONS } from "./forms";
import type { InsertIfRoom, UpdateOwned } from "./save";

// Scoped to the owner, so an id from someone else matches nothing.
const owned = (userId: string, id: string) => and(eq(simulation.id, id), eq(simulation.userId, userId));

// One page of the user's simulations, newest first; the id breaks ties so pages do not overlap.
export function listSimulations(userId: string, limit: number, offset: number) {
  return db
    .select({
      id: simulation.id,
      name: simulation.name,
      kind: simulation.kind,
      scenario: simulation.scenario,
      createdAt: simulation.createdAt,
      updatedAt: simulation.updatedAt,
    })
    .from(simulation)
    .where(eq(simulation.userId, userId))
    .orderBy(desc(simulation.createdAt), desc(simulation.id))
    .limit(limit)
    .offset(offset);
}

export async function countSimulations(userId: string) {
  const [row] = await db.select({ total: count() }).from(simulation).where(eq(simulation.userId, userId));
  return row?.total ?? 0;
}

// The saved simulation a scenario was opened from, if the user still has it.
export async function findSimulation(userId: string, id: string) {
  const [found] = await db
    .select({ id: simulation.id, name: simulation.name })
    .from(simulation)
    .where(and(owned(userId, id), eq(simulation.kind, "projection")));
  return found ?? null;
}

// A saved projection opened by its id alone, with the scenario to restore.
export async function findSavedProjection(userId: string, id: string) {
  const [found] = await db
    .select({ id: simulation.id, name: simulation.name, scenario: simulation.scenario })
    .from(simulation)
    .where(and(owned(userId, id), eq(simulation.kind, "projection")));
  return found ?? null;
}

// One transaction: locking the owner row queues concurrent saves, and the
// insert's fresh snapshot then counts the saves committed before it.
export const insertSimulationIfRoom: InsertIfRoom = async (userId, name, scenario, kind: ScenarioKind = "projection") => {
  const id = crypto.randomUUID();
  const [, inserted] = await db.batch([
    db.select({ id: user.id }).from(user).where(eq(user.id, userId)).for("update"),
    db.execute(sql`
      insert into ${simulation} (id, user_id, name, kind, scenario)
      select ${id}, ${userId}, ${name}, ${kind}, ${scenario}
      where (select count(*) from ${simulation} where ${simulation.userId} = ${userId}) < ${MAX_SIMULATIONS}
      returning id
    `),
  ]);
  return inserted.rows.length > 0 ? id : null;
};

// Renames any kind, but only overwrites a projection with a projection.
export const updateOwnedSimulation: UpdateOwned = async (userId, id, values) => {
  const updated = await db
    .update(simulation)
    .set({ ...values, updatedAt: new Date() })
    .where(values.scenario === undefined ? owned(userId, id) : and(owned(userId, id), eq(simulation.kind, "projection")))
    .returning({ id: simulation.id });
  return updated.length > 0;
};

export async function deleteOwnedSimulation(userId: string, id: string) {
  const deleted = await db.delete(simulation).where(owned(userId, id)).returning({ id: simulation.id });
  return deleted.length > 0;
}
