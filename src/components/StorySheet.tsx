import { levelColor } from '../game/gameItems';
import { storyHeadline, type StoryArticle } from '../lib/storyArticles';
import ArticleSheet from './ArticleSheet';
import Glyph from './Glyph';

/** A saved chain story as a sheet from the drawing set: the chain is the figure, the story is the body. */
export default function StorySheet({ story, no, of, printable = true, onRemove }: {
  story: StoryArticle; no: number; of: number; printable?: boolean; onRemove?: () => void;
}) {
  const h = storyHeadline(story);
  const size = story.path.length > 12 ? 30 : 38;
  return (
    <ArticleSheet
      no={no} of={of} topic="story" title={story.title} insight={h.insight}
      body={[...story.paragraphs, story.closing]}
      figure={
        <ol className="flex flex-wrap items-center justify-center gap-x-1 gap-y-3" aria-label="המילים לפי סדר הבחירה">
          {story.path.map((card, i) => (
            <li key={`${card}-${i}`} className="flex items-center gap-1">
              {i > 0 && <span className="h-[2px] w-4" style={{ background: levelColor(story.levels[i - 1]) }} aria-hidden="true" />}
              <Glyph i={card} size={size} />
            </li>
          ))}
        </ol>
      }
      figureCaption="השרשרת, תמונה אחרי תמונה. צבע הקו הוא עומק הצעד."
      lines={h.lines}
      credit={`${h.credit} נשמר ב-${h.date}.`}
      fileName={`kesher-story-${story.at.slice(0, 10)}-${String(no).padStart(2, '0')}.pdf`}
      fitMin={0.5}
      printable={printable}
      onRemove={onRemove}
    />
  );
}
