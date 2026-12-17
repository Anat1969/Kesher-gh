import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Articles from '../../pages/Articles';
import { FIXED_COUNT, MADE_LIMIT, addMade, loadMade, mineList, pairKey, removeMade, sheetNo, totalSheets } from '../outputs';
import type { StoryArticle } from '../storyArticles';

const story = (id: string, at: string) => ({ id, at, title: 't', paragraphs: ['p'], closing: 'c', path: [0, 1], levels: ['p'], deepest: 'p', motif: null, by: 'game' }) as StoryArticle;

describe('numbered outputs', () => {
  beforeEach(() => localStorage.clear());

  it('the fixed count is the number of articles the page really holds', () => {
    const { container } = render(<MemoryRouter><Articles /></MemoryRouter>);
    expect(container.querySelectorAll('.article-sheet')).toHaveLength(FIXED_COUNT);
  });

  it('adds a pair once, oldest first, with a limit, and removes it', () => {
    addMade(0, 1, new Date('2026-12-01'));
    addMade(1, 0, new Date('2026-12-02'));
    expect(loadMade()).toHaveLength(1);
    for (let i = 2; i < MADE_LIMIT + 5; i++) addMade(0, i, new Date(`2026-12-${String(i).padStart(2, '0')}`));
    expect(loadMade()).toHaveLength(MADE_LIMIT);
    expect(loadMade().at(-1)!.b).toBe(MADE_LIMIT + 4);
    const left = removeMade(0, MADE_LIMIT + 4);
    expect(left.some(m => pairKey(m.a, m.b) === pairKey(0, MADE_LIMIT + 4))).toBe(false);
  });

  it('ignores a broken record', () => {
    localStorage.setItem('kesher:made:v1', JSON.stringify([{ a: 1, b: 1, at: 'x' }, { a: 999, b: 2, at: 'x' }, 7, { a: 2, b: 3, at: '2026-12-01' }]));
    expect(loadMade()).toEqual([{ a: 2, b: 3, at: '2026-12-01' }]);
  });

  it('numbers articles and stories in the order they were made, after the fixed ones', () => {
    const made = [{ a: 0, b: 1, at: '2026-12-03T00:00:00Z' }, { a: 2, b: 3, at: '2026-12-05T00:00:00Z' }];
    const stories = [story('late', '2026-12-06T00:00:00Z'), story('mid', '2026-12-04T00:00:00Z')];
    const mine = mineList(made, stories);
    expect(mine.map(m => (m.kind === 'made' ? `m${m.made.a}` : m.story.id))).toEqual(['m0', 'mid', 'm2', 'late']);
    expect(mine.map((_, i) => sheetNo(i))).toEqual([FIXED_COUNT + 1, FIXED_COUNT + 2, FIXED_COUNT + 3, FIXED_COUNT + 4]);
    expect(totalSheets(mine.length)).toBe(FIXED_COUNT + 4);
  });
});
