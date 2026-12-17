# CLAUDE.md — Working agreement for this project

## כללי עבודה עם Claude, בכל שיחה (הנחיית הבעלים, 2026-10-28)

1. **כל התקשורת בעברית**: תשובות, עדכוני ביניים, שאלות, סיכומים ותיאורי PR. רק קוד, שמות קבצים
   ופקודות נשארים באנגלית.
2. **לפני פעולה: הנדסת הבקשה.** לזקק את הבקשה למטרה במשפט אחד, לחלץ ממנה כל דרישה (גם את
   המשתמעות), לזהות מה עלול להיכשל, ולכתוב תוכנית קצרה ממוספרת: "מה אני הולך לעשות", הנחות,
   ומה רלוונטי מהניסיון הקודם. רק אחר כך לבצע.
3. **תוך כדי עבודה**: שורת עדכון קצרה בעברית בכל שלב משמעותי (מה עכשיו ולמה).
4. **הבעלים חייבת לראות את השינוי**: כל פיצ'ר נבדק כפי שהיא תראה אותו, בטלפון (גם באפליקציה
   המותקנת באייפון) ובמחשב. לא מסתירים פיצ'ר כשהדפדפן לא תומך: נותנים דרך חלופית. בסוף בודקים
   שהגרסה החיה באמת מכילה את השינוי (הגרסה מוצגת בתפריט A&I, "גרסה").
5. **בסיום, תמיד שלושה חלקים**: "מה עשיתי" (מה נבדק ועבד, מה לא נבדק ולמה), "מה לא נעשה",
   "מה אפשר לייעל" (תובנה לפעם הבאה וצעד הבא).
6. כל תיקון של הבעלים נכנס מיד לקובץ הזה ומיושם מאותו רגע.

## Workflow (standing instruction from the owner)

- The owner builds the base version of each project in **Lovable**, which syncs it to GitHub.
- Claude's job in every session: **take the project from "level 1" to "level 999"** — the most
  advanced, polished version possible — using the owner's available skills and the newest
  features and best practices. Do this proactively in every session, without being asked again.
- The owner has many projects following this same workflow.

## Owner corrections (apply every session)

- "Level 999" is the default for every request, including "just give me a link": every delivery
  carries a full UI/UX and graphics upgrade, never the level-1 state as-is. (2026-10-26)
- Design must be sophisticated, never childish (2026-10-26, "הגרפיקה על הפנים"): editorial and
  architectural, like a museum catalogue or a drawing set. No emoji anywhere in the UI (the cards are
  words set in type, each with its hairline glyph from `src/components/Glyph.tsx`: imagery matters,
  2026-10-26 "חשוב תמונה"; content glyphs are drawn in the drafting language, never emoji or stock icons), no toy 3D, no glow, no bouncy springs, no saturated colours. Hairline rules,
  restrained depth (one soft shadow), muted level colours, IBM Plex Sans Hebrew light/thin, IBM Plex
  Mono numerals and labels, slow precise motion.
- Fixed top bar on every page: app name links home, content nav, and the A&I logo button
  (`<ai-menu>` from https://appofapp-gh.vercel.app/ai-menu.js, wrapper in `src/components/AIMenu.tsx`).
  Preferences (appearance, sound, haptics) live inside the A&I menu, never as loose buttons.
- Content (2026-10-26): every explanation is pair-specific, built from `src/game/lexicon.ts`
  (essence, process, paradox and a line per tag for each card). A level is awarded only when its
  definition in `src/game/levelInfo.ts` is met, and each reading states why ("למה דרש?").
  Sod only for a documented secret or a shared paradox, never as a fallback. Show the alternative
  readings and let the player say what they meant or write their own; that shapes the thinking
  profile, never the score. Facts in hand-crafted readings must be checked (names, dates, numbers).
- Readable in a second (2026-10-27, repeated owner instruction for every app): text is read with
  the eyes, not the head. Mark the insight and the key words of every text with the yellow
  highlighter (`**phrase**` in content strings, rendered by `src/components/Rich.tsx`; `.hl` in JSX).
  Lead with the insight, keep rationales to one short sentence, cut anything that needs re-reading.
- Imagery (2026-10-27): card drawings are soft, free, hand-drawn gold lines with a light gold wash
  (`Glyph` tone="gold", `--gold`). The board shows images only; names are an option in the A&I
  menu and appear on the selected card. App icon and share image use the same gold-on-ink language.
- Game controls (2026-10-27): the controls a player reaches for most are large and always in the
  same place: a two-button strip at the bottom of the instrument panel, "עצירה / המשך" (with the
  time) and "הצגת שמות / הסתרת שמות" (names small and grey under each drawing). While stopped a
  veil hides the board (no free thinking time). Design primary actions as primary, never as small text.
- Updates (2026-10-27): the installed app must never show an old version. The service worker is
  registered by `src/components/UpdateNotice.tsx` (auto-update, checks on every return to the app);
  `vercel.json` serves `sw.js` uncached.
- Daily challenge (2026-10-27): same start, target and 5-link length for everyone each day
  (`src/game/daily.ts`, seeded by date), no clock, last link must land on the target, score shown
  against the day's computed maximum and its best chain; results kept per day in localStorage, with a streak and a 14-day journal strip on the home card.
- Results for every player (2026-10-27): a personal learning graph (`src/components/LearningChart.tsx`,
  dots per game + 5-game rolling mean + depth strip, trend headline from `src/lib/learning.ts`) on the
  results screen and on `/scores` ("תוצאות" in the top bar), and a shared leaderboard of each player's best
  (all-time classic, and today's daily). Backend: Supabase hub cultura-GH, tables `kesher_players` /
  `kesher_scores` closed to the public key; the client calls only the RPCs `kesher_submit`,
  `kesher_leaderboard`, `kesher_history` (`src/lib/remote.ts`, fails soft offline). Joining is opt-in with a
  nickname only; identity is a random id + private key in localStorage.
- Devices and board (2026-10-27): `/scores` ("למידה") holds the learning graph and the player code
  (`src/components/PlayerCode.tsx`): a link `/scores#player=CODE` or pasted code continues as the same
  player on another device (checked by RPC `kesher_whoami`) and pulls the server history into the graph.
  `/board` ("טבלה") is the leaderboard. The all-time board always holds the four sons of the Haggadah
  (`src/game/sons.ts`) as standing rows: each plays the real engine limited to the levels he can see
  (חכם all four up to sod, רשע up to drash, "לכם ולא לו", תם pshat and remez, שאינו יודע לשאול pshat only)
  and his pace of asking; scores are computed, never typed, and must stay in Haggadah order (tested).
- Voice (2026-10-28, "לא תמיד מה שחשב השחקן זה מה שאתה פרשת"): the player explains each connection out
  loud; live Hebrew transcription (Web Speech API, `src/hooks/useSpeech.ts`) appears beside the reading
  (`src/components/VoiceNote.tsx`, full in the reading panel, compact in the phone strip), is saved as the
  connection's note and compared with the readings at once (`src/lib/compare.ts`: shared content words,
  shown to the player, labelled an estimate). The results screen opens with "מה אמרתם, מול מה שפירשתי".
  Typing is always the fallback. The clock keeps running while recording. The "הסבירו בקול" button is
  always shown (2026-10-28, "לא רואה שינוי"): where the browser has no speech recognition (e.g. the
  installed iPhone app) it opens a text field for the keyboard's own dictation microphone. The home page,
  the empty reading panel and the phone strip announce the feature.
- Score in play (2026-10-28): each connection's points rise from the card in its level's colour, larger
  the deeper the level, with chain bonus beneath; the HUD score flashes the level colour with "+N".
- Navigation (2026-10-28): the current page is always visibly marked (weight, 2px bar, grey fill on
  desktop; separate layoutIds per nav). The gold-on-ink logo (`src/components/Logo.tsx`) sits by the name.
- Card pool (23.11.2026, "תאפשר עוד ציורים, מושגים, כדי לגוון"): 50 cards; a board is 25 (`BOARD_SIZE`).
  Cards 25–49 add concepts (חלום, אינסוף, זיכרון, שתיקה, חופש, מילה, אפס), the body (עין, לב) and the built
  world (מבוך, גשר, מגדלור, בית), each with a full lexicon entry, a gold drawing (`src/components/glyphPaths.ts`)
  and checked secrets. `src/game/deck.ts` deals the board; the home page chooses "מתחלף" (default, 25 of 50),
  "קלאסי" or "חדש". Daily boards are dealt from the pool from 2026-11-24 (`MIXED_FROM`); earlier days keep the
  classic board. The four sons always play the classic board. A new card needs: ITEMS entry, LEXICON entry with a
  note for every tag, a drawing, and passes `src/game/__tests__/pool.test.ts`.
- Story of the chain (23.11.2026, "לספר את הסיפור של הקשר בין תמונה לתמונה"): the results screen tells the
  player's chain as one story, picture to picture (`src/lib/story.ts`, `src/components/StoryCard.tsx`): opening
  on the first card's essence, a sentence per link from the reading the player meant (or the game's own) with
  their own words woven in, a turning point when one link stands deepest, and a closing with the recurring
  thread. Built only from the lexicon and readings, never invented. Verbs agree with feminine card names.
  "כתיבה ספרותית" asks the Edge Function `kesher-story` (Gemini first, Claude fallback) to retell it from the
  same facts only, labelled as model-written; "הקראת הסיפור" reads it aloud (speechSynthesis he-IL).
- Leaderboard per board (23.11.2026): `kesher_scores.board` ('classic' | 'mix' | 'new'); the client calls
  `kesher_submit_v2` / `kesher_leaderboard_v2` (v1 kept for installed old versions). `/board` has tabs
  מתחלף / קלאסי / חדש / היום. The sons' standing scores per board live in `STANDING` (sons.ts) for speed,
  and `sons.test` recomputes all three and fails on any difference ("computed, never typed").
- Articles (23.11.2026, "נסח כתבות ... בהתאם לתובנה על כוחו של משחק זה"): `/articles` ("כתבות" in the top bar),
  six A4 sheets in the drawing-set format (`src/components/ArticleSheet.tsx`: hairline frame, figure in the game's
  glyphs, quote with source, sentence-per-line body, three closing lines, a title block as on an architect's sheet),
  filtered by הסבר / סוגי קשרים / קשרים יצירתיים. Figures are live from the game data (the four floors of שמש ואש,
  the relation families, the sons' standing scores, a random bridge pair to guess, documented secrets). "יצירת
  כתבה" builds a new sheet from a random pair's readings. Each sheet prints alone (A4, `data-print-sheet`).
  Quotes only from sources whose wording is certain.
- Design language file (24.11.2026, "קובץ אפיון של השפה העיצובית כדי שאוכל לצרף אותו לאפליקציה אחרת"):
  `docs/design-language.md` is the portable spec of this app's design language (two layers, tokens, type,
  components, glyphs, motion, adoption checklist, ready CSS/Tailwind/Rich/Glyph). When the language changes
  here (tokens in `src/index.css`, `.btn`, Glyph), update that file in the same commit.
- Never a stale screen (24.11.2026, "אני עדיין לא רואה את הכתבות" while the live site had them): every build
  emits `version.json` (uncached); `UpdateNotice` compares it with `__BUILD__` on open and on every return to
  the app, and when the page is older it unregisters the service worker, clears caches and reloads once.
  New pages also get an entry on the home page (the articles card), not only a nav item.
  Root cause found the same day on a desktop browser: the service worker answered navigations from the
  precached index.html. Navigations are now NetworkFirst (cache only offline, precached index.html as the
  last fallback; `vite.config.ts`), so a plain reload always shows the live build.
  Second root cause (24.11.2026, "לא ייתכן שאני צריכה ללחוץ Ctrl Shift R"): the new service worker stayed *waiting* while
  any Kesher tab was open, so the old one kept serving the old page. Now `skipWaiting` + `clientsClaim`: the new version takes
  over at once and the open page reloads into it (reproduced with an old build and a switched server: about 5 seconds, no hard reload).
- Articles are A4, inside the frame, never cut (24.11.2026, "כל מאמר נכנס לדף A4 בתוך המסגרת ולא נחתך. ומוכן עם כפתור להורדה"):
  `src/lib/sheetFit.ts` shrinks the content (zoom, 3% steps, down to 70%) until it fits the frame, on paint and for print;
  "הורדה כ-PDF" (`src/lib/sheetPdf.ts`, html-to-image + jsPDF, loaded only on click, kept out of the precache) saves the sheet
  as one A4 page drawn by the browser itself, so Hebrew stays right. "הדפסה" stays as the second button.
- Story as an article (17.12.2026, "תאפשר גם שמירה שלה ככתבה להורדה בA4 דף אחד"): "שמירה ככתבה" in the story of the chain
  (`StoryCard`) keeps the story on screen (the game's own or the literary one) as one A4 sheet (`src/components/StorySheet.tsx`
  on `ArticleSheet`: the chain is the figure, the credit line says who wrote it), shown at once with "הורדה כ-PDF", and stored
  in localStorage (`src/lib/storyArticles.ts`, up to 12) under "הסיפורים שלי" on `/articles` (`/articles#story`). A long story may
  shrink to 50% to stay on one page. PDF file names stay ASCII (a Hebrew name was dropped by the browser). Each sheet prints itself
  (`data-printing`), so sheets need no numbered print rules.
- Stories follow the player (17.12.2026, "בהתאם להמלצה"): saved stories sync with the player code. Table `kesher_stories`
  (closed, max 12 per player) through RPCs `kesher_story_save` / `kesher_story_list` / `kesher_story_remove` (`src/lib/remote.ts`);
  `syncStories` (`src/lib/storyArticles.ts`) runs when `/articles` opens: the cloud's list arrives, stories saved before there was a
  player are sent, and a story removed on another device goes here too (ids the cloud held are kept in `kesher:stories:synced:v1`).
  Fails soft; without a player the stories stay on the device and the page says so.
- The PDF is always the wide layout (17.12.2026): the off-screen copy carries `.is-a4`, and `.article-sheet.is-a4 .sheet-*` rules
  in `src/index.css` force two columns and the title block beside the lines, so a file saved from a phone equals one from a desktop.
- Numbered outputs, download all, new outputs (17.12.2026, owner: "הצורך בהורדה של הקבצים, וכפתור שמוריד גם את הכל ... למספר את
  התוצרים ... ליצור תוצרים חדשים מחומר חדש"): every sheet on `/articles` has one number, its position in one list: the six fixed
  articles, then what the player made in the order it was made (`src/lib/outputs.ts`: `FIXED_COUNT`, `sheetNo`, `mineList`; a test
  renders the page and fails if `FIXED_COUNT` drifts). The number shows in the sheet header, the title block (`07/09`) and the file name,
  on every tab and on the results screen. "הורדת הכול" (top of the page, `downloadSheets` in `src/lib/sheetPdf.ts`) saves one PDF, one
  A4 page per sheet in that order; all sheets always stay in the page (a tab only hides them), so it holds everything whatever tab is
  open; progress "גיליון 3 מתוך 9", and on failure the text points to the per-sheet download. "יצירת כתבה" now adds a new numbered
  sheet (a new pair, stored as `kesher:made:v1`, up to 12, rebuilt from the game's readings, removable); "כתבה חדשה" adds another.
  A sheet's `data-fit-min` (stories 0.5) is read by the PDF code, so single and all-in-one downloads fit the same way.
- Grids that hold long text need `grid-cols-[minmax(0,1fr)]`, or mobile scrolls sideways.

## תעודת DNA (03.11.2026)

- **בעלות ולוגו:** של ענת, הלוגו "אד' ענת שטיבלמן A&I" (`<ai-menu>`).
- **מטאפורה:** גיליון שרטוט שעליו נמתחים קשרים בין מילים, מפשט עד סוד.
- **חומר:** נייר ודיו, קווי שיער, צל רך אחד; ציורי כרטיסים בקו זהב חופשי.
- **צבע:** הכלי אפור בלבד; צבע רק לארבע דרגות הקשר ולשרשרת, והזהב שמור לסוד.
- **תנועה:** שקטה ומהירה בכל קשר (עד 200ms); רק "רגע הסוד" מקבל חשיפה מתוזמרת אחת (עד 400ms).

## Motion gate (03.11.2026, Emil Kowalski's gate, owner-approved idea "רגע הסוד")

- Only the first discovery of a hand-crafted secret is choreographed (`src/components/SecretReveal.tsx`:
  gold wash, seal settles, gold hairline draws right to left, all within 400ms, transform/opacity only).
- Everything seen on every connection stays under 200ms with the strong ease-out `[0.23, 1, 0.32, 1]`
  (reading crossfade, hint, +N, new line 280ms). Tracks animate `scaleX`, never `width`.
- Chains enter in order, 60ms apart (new chain lines in play, the results map and the daily chain row), never all at once.
- Action buttons (`.btn`) are square with no visible frame: soft ground, shadow, lift on hover, `scale(0.97)` on press.

## What "upgrade" means here

Work through these areas, highest impact first, and verify each change (lint, typecheck, tests, build):

1. **Correctness & quality** — fix bugs, add tests (Vitest), tighten TypeScript, clean lint.
2. **UX & design** — polished, responsive, mobile-first, RTL-correct Hebrew UI, dark mode,
   smooth animations, accessibility (keyboard, ARIA, contrast).
3. **Features** — modern capabilities that fit the product (e.g. PWA/offline, sharing,
   persistence, stats, sound/haptics, i18n) — chosen to suit the app, not bolted on.
4. **Performance** — code splitting, small bundles, fast first load.
5. **Engineering** — up-to-date dependencies, CI, clear README.

Relevant skills to use: `engineering:code-review`, `engineering:testing-strategy`,
`engineering:tech-debt`, `simplify`, `security-review`, `run` (to see the app working),
`artifact-design` / `dataviz` for visual work.

## Design language 2 (owner's choice for this project)

- **Light and dark themes**, switchable (light / dark / system), both first-class.
- **The tool is black, white and neutral greys only** (saturation 0): backgrounds, surfaces,
  text, buttons, borders, icons, timers, progress bars, dialogs.
- **Colour belongs only to the content** — here: card emoji, the four connection levels
  (pshat/remez/drash/sod), connection lines and chain links. This contrast is the point:
  it makes the content stand out from the tool.
- Tokens live in `src/index.css` (`:root` = light, `.dark` = dark); never hard-code chrome colours.

## Lovable compatibility rules

- Lovable syncs the default branch; do the upgrade work on a feature branch, open a PR and merge it
  after green checks (the owner gave standing approval). Vercel deploys main to https://kesher-gh.vercel.app
- Keep the Lovable stack intact (Vite + React + TypeScript + Tailwind + shadcn/ui) so the
  project can keep being edited in Lovable after the upgrade.
- Don't rename/move core entry files (`index.html`, `src/main.tsx`, `src/App.tsx`).

## Verification

- Before pushing: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` must all pass
  (CI in `.github/workflows/ci.yml` runs the same).
- Check the UI in a real browser (Playwright, phone and desktop sizes) — Lovable exports often have
  visual bugs (RTL/bidi, colours built from CSS variables) that only show when rendered.
- `bun.lock` can't be refreshed from the cloud sandbox; `package-lock.json` is the source of truth there.

## Communication

- The owner writes in Hebrew. Every reply, update and summary is in Hebrew (see the rules at the top).
