import { db } from './db';
export async function audit(actor: { id?: string | null; label: string }, action: string, entity: string | null, entityId: string | null, before?: unknown, after?: unknown, ip?: string) {
  const sql = db();
  if (!sql) return;
  try {
    await sql`insert into audit_logs (actor_id, actor_label, action, entity, entity_id, before, after, ip)
      values (${actor.id ?? null}, ${actor.label}, ${action}, ${entity}, ${entityId}, ${before === undefined ? null : sql.json(before as never)}, ${after === undefined ? null : sql.json(after as never)}, ${ip ?? null})`;
  } catch (e) { console.error('[audit]', (e as Error).message); }
}
