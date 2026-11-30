import { describe, expect, it } from 'vitest';
import cards from '../data/cards.json';
import { LAB_SAMPLE_IDS } from './lab-samples';

describe('lab samples', () => {
  it('only references Cards that exist', () => {
    const ids = new Set((cards as { id: number }[]).map((c) => c.id));
    for (const id of LAB_SAMPLE_IDS) expect(ids.has(id), `card ${id}`).toBe(true);
  });

  it('covers every Card Class', () => {
    const byId = new Map((cards as { id: number; class: string }[]).map((c) => [c.id, c.class]));
    const covered = new Set(LAB_SAMPLE_IDS.map((id) => byId.get(id)));
    const all = new Set((cards as { class: string }[]).map((c) => c.class));
    expect(covered).toEqual(all);
  });
});
