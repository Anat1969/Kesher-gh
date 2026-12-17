import { describe, expect, it } from 'vitest';
import { gameReducer, initialState } from '../../game/engine';
import { buildStory, storyText } from '../story';
import { ITEMS } from '../../game/gameItems';

const idOf = (n: string) => ITEMS.findIndex(i => i.l === n);
function play(names: string[]) {
  const ids = names.map(idOf);
  const deck = ids.concat([...Array(ITEMS.length).keys()].filter(i => !ids.includes(i))).slice(0, 25);
  let s = gameReducer(initialState('game'), { type: 'start', deck });
  for (const c of ids) s = gameReducer(s, { type: 'pick', card: c });
  return s;
}

describe('the story of a chain', () => {
  it('tells every card in order, from the first to the last, with the player own words', () => {
    let s = play(['נבט', 'ברק', 'פרפר', 'מסכה', 'מראה']);
    s = gameReducer(s, { type: 'annotate', index: 0, note: 'שניהם מתחילים מניצוץ' });
    const story = buildStory(s.path, s.directConns)!;
    const text = storyText(story);
    expect(story.title).toBe('מנבט אל מראה');
    let at = -1;
    for (const n of ['נבט', 'ברק', 'פרפר', 'מסכה', 'מראה']) {
      const k = text.indexOf(n, at + 1);
      expect(k, n).toBeGreaterThan(at);
      at = k;
    }
    expect(text).toContain('"שניהם מתחילים מניצוץ"');
    expect(story.facts).toHaveLength(4);
  });

  it('verbs agree with feminine cards', () => {
    const text = storyText(buildStory(play(['פרפר', 'ברק', 'גל', 'מסכה', 'אש']).path, play(['פרפר', 'ברק', 'גל', 'מסכה', 'אש']).directConns)!);
    expect(text).not.toMatch(/הופיע (מסכה|אש)|מסכה הוביל |נפתח (מסכה|אש)/);
  });

  it('needs at least one connection', () => {
    expect(buildStory([idOf('נבט')], [])).toBeNull();
  });
});

import { beforeEach } from 'vitest';
import { loadStories, removeStory, saveStory, storyHeadline, storyToArticle, STORY_LIMIT } from '../storyArticles';

describe('a chain story kept as an article', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the chain, the text and who wrote it', () => {
    const s = play(['נבט', 'ברק', 'פרפר', 'מסכה', 'מראה']);
    const story = buildStory(s.path, s.directConns)!;
    const own = storyToArticle(story, null, s.path, s.directConns);
    expect(own.by).toBe('game');
    expect(own.path).toEqual(s.path);
    expect(own.levels).toHaveLength(4);
    expect(own.paragraphs.join(' ')).toContain('נבט');
    expect(storyHeadline(own).insight).toContain('4 צעדים, מנבט אל מראה');

    const lit = storyToArticle(story, { title: '**ניצוץ**', paragraphs: ['פסקה.'], closing: 'סוף.', by: 'gemini' }, s.path, s.directConns);
    expect(lit.title).toBe('ניצוץ');
    expect(lit.by).toBe('gemini');
    expect(storyHeadline(lit).credit).toContain('מודל שפה (Gemini)');
    expect(lit.id).not.toBe(own.id);
  });

  it('saves newest first, replaces the same chain, keeps a limit, and removes', () => {
    const s = play(['נבט', 'ברק', 'פרפר']);
    const story = buildStory(s.path, s.directConns)!;
    const a = storyToArticle(story, null, s.path, s.directConns);
    saveStory(a);
    expect(saveStory(a)).toHaveLength(1);
    for (let i = 0; i < STORY_LIMIT + 3; i++) saveStory({ ...a, id: `x${i}` });
    expect(loadStories()).toHaveLength(STORY_LIMIT);
    expect(loadStories()[0].id).toBe(`x${STORY_LIMIT + 2}`);
    expect(removeStory(`x${STORY_LIMIT + 2}`)).toHaveLength(STORY_LIMIT - 1);
  });

  it('ignores a broken record', () => {
    localStorage.setItem('kesher:stories:v1', JSON.stringify([{ id: 'bad', title: 'x', paragraphs: [], path: [999], levels: [], deepest: 'p' }, 5]));
    expect(loadStories()).toEqual([]);
  });
});

import { afterEach, vi } from 'vitest';
import { syncStories } from '../storyArticles';

describe('saved stories follow the player to another device', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());
  const base = { title: 'x', paragraphs: ['a'], closing: 'b', path: [0, 1], levels: ['p'], deepest: 'p', motif: null, by: 'game' };
  const cloud = (rows: unknown[]) => {
    const calls: { fn: string; body: Record<string, unknown> }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: { body: string }) => {
      const fn = url.split('/').pop()!;
      calls.push({ fn, body: JSON.parse(init.body) });
      return { ok: true, json: async () => (fn === 'kesher_story_list' ? rows : true) };
    }));
    return calls;
  };

  it('does nothing without a player', async () => {
    expect(await syncStories()).toBeNull();
  });

  it('pulls the cloud, sends what is new here, and drops what was removed elsewhere', async () => {
    localStorage.setItem('kesher:player:v1', JSON.stringify({ id: 'i', key: 'k', name: 'ענת' }));
    localStorage.setItem('kesher:stories:v1', JSON.stringify([
      { ...base, id: 'local-new', at: '2026-12-03T00:00:00Z' },
      { ...base, id: 'gone', at: '2026-12-02T00:00:00Z' },
    ]));
    localStorage.setItem('kesher:stories:synced:v1', JSON.stringify(['gone']));
    const calls = cloud([{ ...base, id: 'remote', at: '2026-12-04T00:00:00Z' }, { broken: true }]);
    const list = (await syncStories())!;
    expect(list.map(s => s.id)).toEqual(['remote', 'local-new']);
    expect(loadStories().map(s => s.id)).toEqual(['remote', 'local-new']);
    expect(calls.filter(c => c.fn === 'kesher_story_save').map(c => (c.body.p_story as { id: string }).id)).toEqual(['local-new']);
    expect(JSON.parse(localStorage.getItem('kesher:stories:synced:v1')!).sort()).toEqual(['local-new', 'remote']);
  });

  it('keeps the local list when the cloud does not answer', async () => {
    localStorage.setItem('kesher:player:v1', JSON.stringify({ id: 'i', key: 'k', name: 'ענת' }));
    localStorage.setItem('kesher:stories:v1', JSON.stringify([{ ...base, id: 'a', at: '2026-12-03T00:00:00Z' }]));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
    expect(await syncStories()).toBeNull();
    expect(loadStories()).toHaveLength(1);
  });
});
