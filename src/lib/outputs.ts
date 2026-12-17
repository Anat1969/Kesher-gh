/**
 * Every output of the articles page is one numbered A4 sheet: the six fixed articles first, then
 * what the player made (a pair turned into an article, a saved chain story) in the order it was
 * made. The number is the position in that one list, whatever tab is open, and it is also the
 * page order of "download all".
 */
import { ITEMS } from '../game/gameItems';
import type { StoryArticle } from './storyArticles';

/** The fixed articles; a test renders the page and fails if this drifts. */
export const FIXED_COUNT = 6;
export const MADE_LIMIT = 12;
const KEY = 'kesher:made:v1';

/** A pair of cards the player turned into an article. The sheet is rebuilt from the game's own readings. */
export interface Made { a: number; b: number; at: string }

export type Mine =
  | { kind: 'made'; at: string; made: Made }
  | { kind: 'story'; at: string; story: StoryArticle };

export const pairKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

const valid = (m: unknown): m is Made => {
  const x = m as Made;
  return !!x && Number.isInteger(x.a) && Number.isInteger(x.b) && x.a !== x.b
    && x.a >= 0 && x.b >= 0 && x.a < ITEMS.length && x.b < ITEMS.length && typeof x.at === 'string';
};

export function loadMade(): Made[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set<string>();
    return raw.filter(valid).filter(m => !seen.has(pairKey(m.a, m.b)) && !!seen.add(pairKey(m.a, m.b)));
  } catch {
    return [];
  }
}

const write = (list: Made[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage blocked: the sheet still shows */ }
};

/** Adds a new article to the end (oldest first); the same pair is never made twice. */
export function addMade(a: number, b: number, now = new Date()): Made[] {
  const list = loadMade();
  if (list.some(m => pairKey(m.a, m.b) === pairKey(a, b))) return list;
  const next = [...list, { a, b, at: now.toISOString() }].slice(-MADE_LIMIT);
  write(next);
  return next;
}

export function removeMade(a: number, b: number): Made[] {
  const next = loadMade().filter(m => pairKey(m.a, m.b) !== pairKey(a, b));
  write(next);
  return next;
}

/** What the player made, oldest first: the order the sheets are numbered and printed in. */
export function mineList(made: Made[], stories: StoryArticle[]): Mine[] {
  const all: Mine[] = [
    ...made.map((m): Mine => ({ kind: 'made', at: m.at, made: m })),
    ...stories.map((s): Mine => ({ kind: 'story', at: s.at, story: s })),
  ];
  return all.sort((x, y) => x.at.localeCompare(y.at));
}

/** Sheet number (1-based) of the n-th thing the player made. */
export const sheetNo = (index: number) => FIXED_COUNT + index + 1;
export const totalSheets = (mineCount: number) => FIXED_COUNT + mineCount;
