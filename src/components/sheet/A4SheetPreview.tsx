import { PAPER_DIMENSIONS_MM } from '../../constants/dimensions';
import type { CroppedIDPair } from '../../types/card';
import type { SheetSettings } from '../../types/sheet';
import { computeSheetPages } from '../../utils/sheetLayout';
import { CardPairSlot } from './CardPairSlot';

interface A4SheetPreviewProps {
  cards: CroppedIDPair[];
  settings: SheetSettings;
}

/**
 * Renders both the scaled on-screen preview AND the exact 1:1 millimeter
 * print container used by `@media print`.
 */
export function A4SheetPreview({ cards, settings }: A4SheetPreviewProps) {
  const paper = PAPER_DIMENSIONS_MM[settings.paperSize];
  const pages = computeSheetPages(cards, settings);

  // Scale down on screen so a 210mm-wide sheet fits comfortably inside the right panel.
  // Roughly 1mm ≈ 3.7795px at 96dpi -> 210mm ≈ 794px. Preview scale ~0.62 -> ~492px wide.
  const PREVIEW_SCALE = 0.58;
  const scaledWidthPx = Math.round(paper.width * 3.7795 * PREVIEW_SCALE);
  const scaledHeightPx = Math.round(paper.height * 3.7795 * PREVIEW_SCALE);

  const renderPageContent = (page: (typeof pages)[number], isPrint: boolean) => (
    <div
      key={`${isPrint ? 'print' : 'screen'}-${page.pageIndex}`}
      className={
        isPrint
          ? 'print-sheet relative box-border bg-white'
          : 'relative box-border origin-top-left bg-white shadow-md ring-1 ring-slate-200'
      }
      style={{
        width: `${paper.width}mm`,
        height: `${paper.height}mm`,
        paddingTop: `${settings.marginTopMm + settings.offset.yMm}mm`,
        paddingLeft: `${settings.offset.xMm}mm`,
        transform: isPrint ? undefined : `scale(${PREVIEW_SCALE})`,
        pageBreakAfter: isPrint ? 'always' : undefined,
      }}
    >
      {page.cards.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
          <p className="text-[14pt] font-medium">Empty {paper.label} Sheet</p>
          <p className="mt-1 text-[10pt]">
            Crop Front &amp; Back on the left, then click &ldquo;Add to A4 Sheet&rdquo;
          </p>
        </div>
      ) : (
        <div
          className="flex flex-col items-center"
          style={{ gap: `${settings.gapYMm}mm` }}
        >
          {page.cards.map((card) => (
            <CardPairSlot
              key={card.id}
              card={card}
              settings={settings}
              sideMode={page.side}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Scaled on-screen preview */}
      <div className="no-print flex max-h-[500px] flex-col items-center gap-4 overflow-auto rounded-xl border border-slate-200 bg-slate-200/70 p-4">
        {pages.map((page) => (
          <div key={page.pageIndex} className="flex flex-col items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-600">
              Page {page.pageIndex + 1} of {pages.length}
              {page.side === 'front' && ' — Fronts'}
              {page.side === 'back' && ' — Backs'}
              {' · '}
              {paper.label}
            </span>
            <div
              className="overflow-hidden rounded-xs"
              style={{ width: `${scaledWidthPx}px`, height: `${scaledHeightPx}px` }}
            >
              {renderPageContent(page, false)}
            </div>
          </div>
        ))}
      </div>

      {/* Exact 1:1 millimeter print container (visible only during window.print()) */}
      <div className="print-only hidden">
        {pages.map((page) => renderPageContent(page, true))}
      </div>
    </>
  );
}
