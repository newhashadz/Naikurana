import { BANNED_TERMS, checkText, flatten } from '../data/compliance.js';
import { safeRead } from './db';
// Phrases that contain a banned word but are themselves safe disclaimers.
const ALLOW = ['not a medicine', 'not intended to diagnose', 'is not a treatment', 'or a treatment', 'not a replacement for medicine', 'your doctor', 'prescribed medicine', 'regular medicine', 'any medicine', 'medicines you take', 'fertility and sterility'];
export async function terms(): Promise<[string, string][]> {
  const rows = await safeRead((sql) => sql<{ term: string; kind: string }[]>`select term, kind from banned_terms`, []);
  return rows.length ? rows.map((r) => [r.term, r.kind] as [string, string]) : (BANNED_TERMS as [string, string][]);
}
export async function check(value: unknown) {
  return checkText(flatten(value), await terms(), ALLOW) as { blocked: { term: string; sample: string }[]; review: string[] };
}
