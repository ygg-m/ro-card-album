import { describe, expect, it } from 'vitest';
import { EMPTY_QUERY } from './album';
import { parseQuery, serializeQuery } from './album-url';

describe('album URL state', () => {
  it('parses an empty query string as the default query', () => {
    expect(parseQuery(new URLSearchParams(''))).toEqual(EMPTY_QUERY);
  });

  it('serializes the default query to an empty string', () => {
    expect(serializeQuery(EMPTY_QUERY).toString()).toBe('');
  });

  it('round-trips a full query', () => {
    const query = {
      text: 'poring',
      classes: ['normal', 'mvp'],
      positions: ['weapon'],
      elements: ['Water'],
      monsterId: 1002,
      sourceKinds: ['monster'],
      suffix: 'lucky',
      keywords: ['atk', 'crit'],
      sort: 'date',
    } as const;
    const params = serializeQuery({ ...query, classes: [...query.classes] } as never);
    expect(parseQuery(params)).toEqual(query);
  });

  it('drops invalid values', () => {
    const q = parseQuery(
      new URLSearchParams(
        'class=normal,wizard&socket=nope&monster=abc&sort=color&has=atk,bogus&source=x',
      ),
    );
    expect(q.classes).toEqual(['normal']);
    expect(q.positions).toEqual([]);
    expect(q.monsterId).toBeUndefined();
    expect(q.sort).toBe('id');
    expect(q.keywords).toEqual(['atk']);
    expect(q.sourceKinds).toEqual([]);
  });

  it('rejects a non-positive or fractional monster id', () => {
    expect(parseQuery(new URLSearchParams('monster=0')).monsterId).toBeUndefined();
    expect(parseQuery(new URLSearchParams('monster=1.5')).monsterId).toBeUndefined();
  });
});
