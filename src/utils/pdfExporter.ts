import { jsPDF } from 'jspdf';
import { PAPER_DIMENSIONS_MM } from '../constants/dimensions';
import type { CroppedIDPair } from '../types/card';
import type { SheetSettings } from '../types/sheet';
import { applyCardFilters } from './imageFilters';
import { computeSheetPages, getEffectiveGapX } from './sheetLayout';

/**
 * Generates and downloads a print-accurate multi-page PDF via jsPDF
 * using real-world millimeter (`mm`) dimensions.
 */
export async function exportSheetToPdf(
  cards: CroppedIDPair[],
  settings: SheetSettings,
): Promise<void> {
  if (cards.length === 0) return;

  const paper = PAPER_DIMENSIONS_MM[settings.paperSize];
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [paper.width, paper.height],
    compress: true,
  });

  const pages = computeSheetPages(cards, settings);
  const gapX = getEffectiveGapX(settings);
  const isFold = settings.printMode === 'fold-laminate';
  const cardW = settings.cardWidthMm;
  const cardH = settings.cardHeightMm;
  const pairTotalW = cardW * 2 + gapX;

  // Center the pair horizontally on the sheet (plus printer offset calibration).
  const startXSingle = (paper.width - cardW) / 2 + settings.offset.xMm;
  const startXPair = (paper.width - pairTotalW) / 2 + settings.offset.xMm;

  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    const page = pages[pIdx];
    if (pIdx > 0) {
      pdf.addPage([paper.width, paper.height], 'portrait');
    }

    for (let row = 0; row < page.cards.length; row++) {
      const card = page.cards[row];
      const y = settings.marginTopMm + row * (cardH + settings.gapYMm) + settings.offset.yMm;

      const frontFiltered = await applyCardFilters(card.frontDataUrl, card.filters);
      const backFiltered = card.backDataUrl
        ? await applyCardFilters(card.backDataUrl, card.filters)
        : null;

      const drawCard = (dataUrl: string | null, x: number, yPos: number, label: string) => {
        if (dataUrl) {
          pdf.addImage(dataUrl, 'JPEG', x, yPos, cardW, cardH, undefined, 'FAST');
        } else {
          pdf.setFontSize(7);
          pdf.setTextColor(150);
          pdf.text(`${label} (Empty)`, x + cardW / 2, yPos + cardH / 2, { align: 'center' });
        }

        if (settings.showBorder) {
          pdf.setDrawColor(148, 163, 184);
          pdf.setLineWidth(0.25);
          pdf.setLineDashPattern([], 0);
          pdf.rect(x, yPos, cardW, cardH);
        }

        if (settings.showCutLines) {
          const pad = 1.5;
          pdf.setDrawColor(100, 116, 139);
          pdf.setLineWidth(0.2);
          pdf.setLineDashPattern([2, 1.5], 0);
          pdf.rect(x - pad, yPos - pad, cardW + pad * 2, cardH + pad * 2);
          pdf.setLineDashPattern([], 0);
        }
      };

      if (page.side === 'front') {
        drawCard(frontFiltered, startXSingle, y, `${card.label} Front`);
      } else if (page.side === 'back') {
        drawCard(backFiltered, startXSingle, y, `${card.label} Back`);
      } else {
        // Side-by-side or Fold-and-Laminate
        const leftData = settings.mirrorPrint ? backFiltered : frontFiltered;
        const rightData = settings.mirrorPrint ? frontFiltered : backFiltered;
        const leftLabel = settings.mirrorPrint ? 'Back' : 'Front';
        const rightLabel = settings.mirrorPrint ? 'Front' : 'Back';

        drawCard(leftData, startXPair, y, `${card.label} ${leftLabel}`);
        drawCard(rightData, startXPair + cardW + gapX, y, `${card.label} ${rightLabel}`);

        if (isFold) {
          const foldX = startXPair + cardW;
          pdf.setDrawColor(71, 85, 105);
          pdf.setLineWidth(0.25);
          pdf.setLineDashPattern([1.2, 1.2], 0);
          pdf.line(foldX, y - 2, foldX, y + cardH + 2);
          pdf.setLineDashPattern([], 0);
        }
      }
    }
  }

  const stamp = new Date().toISOString().slice(0, 10);
  pdf.save(`id-cards-${settings.paperSize}-${stamp}.pdf`);
}
