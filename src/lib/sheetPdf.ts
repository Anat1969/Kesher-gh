import { fitSheet } from './sheetFit';

/** A4 at 96 dpi: the sheet is laid out at this width for the file, whatever the screen. */
const A4_PX = 794;

type Libs = [typeof import('html-to-image'), typeof import('jspdf')];
const loadLibs = (): Promise<Libs> => Promise.all([import('html-to-image'), import('jspdf')]);

/**
 * Draws one sheet as a JPEG, exactly as it is drawn: the sheet is copied off-screen at A4 width,
 * fitted into its frame (as far down as the sheet allows, `data-fit-min`), and drawn by the
 * browser itself, so Hebrew and the fonts stay right.
 */
async function drawSheet(sheet: HTMLElement, { toJpeg }: Libs[0]): Promise<string> {
  const stage = document.createElement('div');
  stage.setAttribute('aria-hidden', 'true');
  Object.assign(stage.style, { position: 'fixed', top: '0', left: '-20000px', width: `${A4_PX}px`, pointerEvents: 'none' });
  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.classList.add('is-a4');
  copy.style.boxShadow = 'none';
  stage.appendChild(copy);
  document.body.appendChild(stage);
  try {
    await document.fonts?.ready;
    fitSheet(copy, Number(copy.dataset.fitMin) || undefined);
    const bg = getComputedStyle(document.body).backgroundColor || '#ffffff';
    return await toJpeg(copy, {
      quality: 0.92,
      pixelRatio: 2.5,
      backgroundColor: bg,
      filter: node => !(node instanceof HTMLElement && node.classList.contains('no-print')),
    });
  } finally {
    stage.remove();
  }
}

/** Saves one sheet as an A4 PDF: one page. The libraries load only when someone downloads. */
export async function downloadSheet(sheet: HTMLElement, fileName: string) {
  const [images, { jsPDF }] = await loadLibs();
  const image = await drawSheet(sheet, images);
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  pdf.addImage(image, 'JPEG', 0, 0, 210, 297);
  pdf.save(fileName);
}

/**
 * Saves every sheet in one PDF: one A4 page per sheet, in the order given (the numbering).
 * `onProgress(done, total)` is called as each page is drawn.
 */
export async function downloadSheets(sheets: HTMLElement[], fileName: string, onProgress?: (done: number, total: number) => void) {
  if (sheets.length === 0) return;
  const [images, { jsPDF }] = await loadLibs();
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  for (let i = 0; i < sheets.length; i++) {
    const image = await drawSheet(sheets[i], images);
    if (i > 0) pdf.addPage('a4', 'portrait');
    pdf.addImage(image, 'JPEG', 0, 0, 210, 297);
    onProgress?.(i + 1, sheets.length);
  }
  pdf.save(fileName);
}
