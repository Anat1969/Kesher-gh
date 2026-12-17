/**
 * A chain story kept as an article: one A4 sheet that can be downloaded, and that stays in
 * "הסיפורים שלי" on the articles page. Built only from the story that was on the screen
 * (the game's own, or the literary retelling), never from anything new.
 */
import { ITEMS, LEVEL_NAMES, LEVEL_ORDER, type Level } from '../game/gameItems';
import type { Connection } from '../game/personality';
import type { Story } from './story';
import { deleteStory, fetchStories, loadPlayer, pushStory, type LiteraryStory } from './remote';
import { plain } from './marker';

export interface StoryArticle {
  id: string;
  /** ISO date of saving. */
  at: string;
  title: string;
  /** Paragraphs with **highlights**. */
  paragraphs: string[];
  closing: string;
  /** The cards of the chain, in order, and the level of each step between them. */
  path: number[];
  levels: Level[];
  deepest: Level;
  motif: string | null;
  /** Who wrote the text: the game's readings, or a language model from the same facts. */
  by: 'game' | 'gemini' | 'claude';
}

const KEY = 'kesher:stories:v1';
/** Ids the cloud already holds: a story missing there later was removed on another device. */
const SYNCED = 'kesher:stories:synced:v1';
export const STORY_LIMIT = 12;

export function storyToArticle(story: Story, lit: LiteraryStory | null, path: number[], conns: Connection[], now = new Date()): StoryArticle {
  const levels = conns.map(c => (c.meantLv ?? c.ev.lv) as Level);
  const deepest = conns.reduce<Level>((m, c) => (LEVEL_ORDER.indexOf(c.ev.lv) > LEVEL_ORDER.indexOf(m) ? c.ev.lv : m), 'p');
  const by: StoryArticle['by'] = lit ? (lit.by === 'claude' ? 'claude' : 'gemini') : 'game';
  return {
    id: `${path.join('-')}:${lit ? 'lit' : 'game'}`,
    at: now.toISOString(),
    title: plain(lit ? lit.title : story.title),
    paragraphs: lit ? lit.paragraphs : story.paragraphs.map(p => p.map(b => b.text).join(' ')),
    closing: lit ? lit.closing : story.closing,
    path,
    levels,
    deepest,
    motif: story.motif,
    by,
  };
}

const valid = (a: unknown): a is StoryArticle => {
  const s = a as StoryArticle;
  return !!s && typeof s.id === 'string' && typeof s.title === 'string' && Array.isArray(s.paragraphs)
    && Array.isArray(s.path) && s.path.every(i => Number.isInteger(i) && i >= 0 && i < ITEMS.length)
    && Array.isArray(s.levels) && s.levels.every(l => LEVEL_ORDER.includes(l)) && LEVEL_ORDER.includes(s.deepest);
};

export function loadStories(): StoryArticle[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter(valid) : [];
  } catch {
    return [];
  }
}

const write = (list: StoryArticle[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full or blocked: the sheet still shows */ }
};
const syncedIds = (): Set<string> => {
  try { const a = JSON.parse(localStorage.getItem(SYNCED) ?? '[]'); return new Set(Array.isArray(a) ? a : []); } catch { return new Set(); }
};
const markSynced = (ids: Iterable<string>) => {
  try { localStorage.setItem(SYNCED, JSON.stringify([...ids])); } catch { /* blocked */ }
};

/** Newest first; the same chain in the same version replaces its earlier copy. Sent to the cloud when there is a player. */
export function saveStory(a: StoryArticle): StoryArticle[] {
  const list = [a, ...loadStories().filter(s => s.id !== a.id)].slice(0, STORY_LIMIT);
  write(list);
  const player = loadPlayer();
  if (player) void pushStory(player, a).then(ok => { if (ok) markSynced(syncedIds().add(a.id)); });
  return list;
}

export function removeStory(id: string): StoryArticle[] {
  const list = loadStories().filter(s => s.id !== id);
  write(list);
  const player = loadPlayer();
  if (player) void deleteStory(player, id);
  return list;
}

/**
 * Brings this device and the cloud to the same list. Stories the cloud holds arrive here; stories
 * saved here before there was a player (or offline) are sent; a story the cloud once held and no
 * longer does was removed on another device, and goes here too. Null: no player, or offline.
 */
export async function syncStories(): Promise<StoryArticle[] | null> {
  const player = loadPlayer();
  if (!player) return null;
  const rows = await fetchStories(player);
  if (!rows) return null;
  const remote = rows.filter(valid);
  const known = syncedIds();
  const remoteIds = new Set(remote.map(s => s.id));
  const fresh = loadStories().filter(s => !remoteIds.has(s.id) && !known.has(s.id));
  const list = [...remote, ...fresh].sort((x, y) => y.at.localeCompare(x.at)).slice(0, STORY_LIMIT);
  write(list);
  const sent = await Promise.all(fresh.filter(s => list.includes(s)).map(async s => ((await pushStory(player, s)) ? s.id : null)));
  markSynced([...remoteIds, ...sent.filter((x): x is string => !!x)]);
  return list;
}

const name = (i: number) => ITEMS[i].l;

/** The one-line insight under the title, and the three lines that close the sheet. */
export function storyHeadline(a: StoryArticle) {
  const first = name(a.path[0]), last = name(a.path[a.path.length - 1]);
  const steps = a.levels.length;
  return {
    insight: `${steps} צעדים, מ${first} אל ${last}, עד **${LEVEL_NAMES[a.deepest]}**.`,
    lines: [
      `מ${first}`,
      a.motif ? `החוט שחזר: ${a.motif}` : `${steps} צעדים, עד ${LEVEL_NAMES[a.deepest]}`,
      `אל ${last}`,
    ] as [string, string, string],
    credit: a.by === 'game'
      ? 'נבנה מהקריאות של המשחק ומהמילים שלכם.'
      : `גרסה ספרותית, נכתבה במודל שפה (${a.by === 'claude' ? 'Claude' : 'Gemini'}) מתוך העובדות של השרשרת בלבד.`,
    date: new Date(a.at).toLocaleDateString('he-IL'),
  };
}
