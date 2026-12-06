import { describe, expect, it } from 'vitest';
import { uniqueById } from './uniqueById';

describe('uniqueById', () => {
  it('keeps the first of each id, in order', () => {
    const rows = [
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
      { id: 'a', n: 3 },
      { id: 'c', n: 4 },
    ];
    expect(uniqueById(rows)).toEqual([
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
      { id: 'c', n: 4 },
    ]);
  });

  it('returns an empty list for an empty list', () => {
    expect(uniqueById([])).toEqual([]);
  });
});
