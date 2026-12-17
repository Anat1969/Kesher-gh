import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import Rich from './Rich';
import { TOPICS, type ArticleTopic } from '../lib/articleTopics';
import { fitSheet } from '../lib/sheetFit';

export interface ArticleProps {
  no: number;
  of: number;
  topic: ArticleTopic;
  title: string;
  /** One line, up to about eight words, with **highlight**. */
  insight: string;
  /** Only from a source whose wording is certain; a sheet may go without one. */
  quote?: { text: string; who: string; where: string };
  /** Paragraphs; each sentence is set on its own line. */
  body: string[];
  figure: ReactNode;
  figureCaption: string;
  /** Three short lines that close the sheet. */
  lines: [string, string, string];
  /** A small line under the body: who wrote the text and when. */
  credit?: string;
  fileName?: string;
  /** How small the content may be set to fit the frame (default 70%). */
  fitMin?: number;
  /** Off where the sheet sits inside another page (the results screen). */
  printable?: boolean;
  onRemove?: () => void;
}

const sentences = (p: string) => p.split(/(?<=[.?!])\s+(?=\S)/);
const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * One article as a sheet from a drawing set: A4 proportion, a hairline frame, a figure drawn
 * in the game's own glyphs, and a title block in the corner, as on an architect's sheet.
 */
export default function ArticleSheet(p: ArticleProps) {
  const topic = TOPICS.find(t => t.id === p.topic)!;
  const ref = useRef<HTMLElement>(null);
  const [saving, setSaving] = useState<'idle' | 'busy' | 'error'>('idle');

  // Fit the content inside the A4 frame: on first paint, when the window changes, and for print.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => fitSheet(el, p.fitMin);
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const media = window.matchMedia('print');
    media.addEventListener('change', fit);
    window.addEventListener('beforeprint', fit);
    window.addEventListener('afterprint', fit);
    return () => {
      ro.disconnect();
      media.removeEventListener('change', fit);
      window.removeEventListener('beforeprint', fit);
      window.removeEventListener('afterprint', fit);
    };
  }, [p.title, p.body, p.fitMin]);

  const download = async () => {
    if (!ref.current || saving === 'busy') return;
    setSaving('busy');
    try {
      const { downloadSheet } = await import('../lib/sheetPdf');
      await downloadSheet(ref.current, p.fileName ?? `kesher-${pad2(p.no)}.pdf`);
      setSaving('idle');
    } catch {
      setSaving('error');
    }
  };

  /** Prints this sheet only: every other sheet is hidden for the print. */
  const print = () => {
    const el = ref.current;
    if (!el) return;
    el.dataset.printing = '1';
    document.body.dataset.printSheet = '1';
    const done = () => {
      delete el.dataset.printing;
      delete document.body.dataset.printSheet;
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
  };

  return (
    <article ref={ref} className="article-sheet" data-sheet={p.no} data-fit-min={p.fitMin} aria-label={p.title}>
      <div className="sheet-frame flex h-full flex-col border border-foreground/70 p-5 sm:p-8">
        <header className="flex items-baseline justify-between gap-4 border-b border-foreground/70 pb-3">
          <p className="label-mono">{topic.label} · גיליון <span className="num-mono">{pad2(p.no)}</span></p>
          <p className="sheet-brand label-mono hidden sm:block">קֶשֶׁר · KESHER</p>
        </header>

        <h2 className="sheet-title mt-5 text-[2rem] font-thin leading-[1.1] sm:text-[2.6rem]">{p.title}</h2>
        <p className="mt-3 text-xl font-light"><Rich text={p.insight} /></p>

        <figure className="mt-6">
          <div className="well p-4 sm:p-5">{p.figure}</div>
          <figcaption className="label-mono mt-2">{p.figureCaption}</figcaption>
        </figure>

        {p.quote && (
          <blockquote className="mt-6 border-r-2 border-foreground/70 pr-4">
            <p className="text-xl font-extralight leading-snug">"{p.quote.text}"</p>
            <footer className="mt-1 text-xs text-muted-foreground">{p.quote.who} · {p.quote.where}</footer>
          </blockquote>
        )}

        <div className="sheet-body mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-4 text-[0.95rem] leading-relaxed md:grid-cols-2">
          {p.body.map((para, i) => (
            <p key={i}>
              {sentences(para).map((s, k) => <span key={k} className="block"><Rich text={s} /></span>)}
            </p>
          ))}
        </div>
        {p.credit && <p className="label-mono mt-4">{p.credit}</p>}

        <div className="mt-auto pt-6">
          <div className="sheet-foot grid grid-cols-[minmax(0,1fr)] items-end gap-5 sm:grid-cols-[minmax(0,1fr)_auto]">
            <p className="text-lg font-extralight leading-snug">
              {p.lines.map((l, i) => <span key={i} className="block">{l}</span>)}
            </p>
            {/* Title block, as in the corner of a drawing sheet */}
            <dl className="sheet-block grid w-full grid-cols-[auto_minmax(0,1fr)] border border-foreground/70 text-xs sm:w-[260px]">
              <dt className="label-mono border-b border-l border-foreground/30 px-2 py-1">כתבה</dt>
              <dd className="truncate border-b border-foreground/30 px-2 py-1">{p.title}</dd>
              <dt className="label-mono border-b border-l border-foreground/30 px-2 py-1">נושא</dt>
              <dd className="border-b border-foreground/30 px-2 py-1">{topic.label}</dd>
              <dt className="label-mono border-l border-foreground/30 px-2 py-1">גיליון</dt>
              <dd className="num-mono px-2 py-1" dir="ltr" style={{ textAlign: 'right' }}>{pad2(p.no)}/{pad2(p.of)}</dd>
            </dl>
          </div>
          <div className="no-print mt-4 flex flex-wrap items-center gap-2">
            <button type="button" onClick={download} disabled={saving === 'busy'} className="btn btn-primary h-10 px-5 text-sm disabled:opacity-60">
              {saving === 'busy' ? 'מכין קובץ…' : 'הורדה כ-PDF'}
            </button>
            {p.printable !== false && <button type="button" onClick={print} className="btn btn-ghost h-10 px-4 text-sm">הדפסה</button>}
            {p.onRemove && <button type="button" onClick={p.onRemove} className="btn btn-ghost h-10 px-4 text-sm">הסרה</button>}
            {saving === 'error' && <span className="label-mono">ההורדה נכשלה. אפשר להדפיס ולבחור "שמירה כ-PDF".</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
