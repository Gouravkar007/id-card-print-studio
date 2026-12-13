import { PAPER_DIMENSIONS_MM } from '../constants/dimensions';
import type { CroppedIDPair } from '../types/card';
import type { SheetSettings } from '../types/sheet';

export interface SheetPage {
  pageIndex: number;
  side: 'mixed' | 'front' | 'back';
  cards: CroppedIDPair[];
}

/**
 * Returns the effective horizontal gap between Front and Back cards in mm.
 * In `fold-laminate` mode, cards touch edge-to-edge (0mm gap) with a crease mark.
 */
export function getEffectiveGapX(settings: SheetSettings): number {
  return settings.printMode === 'fold-laminate' ? 0 : settings.gapXMm;
}

/**
 * Calculates how many ID card rows fit vertically on one physical sheet.
 */
export function getCardsPerPage(settings: SheetSettings): number {
  const paper = PAPER_DIMENSIONS_MM[settings.paperSize];
  const usableHeight = paper.height - settings.marginTopMm * 2;
  const rowHeight = settings.cardHeightMm;
  const count = Math.floor((usableHeight + settings.gapYMm) / (rowHeight + settings.gapYMm));
  return Math.max(1, count);
}

/**
 * Splits cards into physical printable pages.
 * In `duplex` mode, each batch yields a Fronts page followed by a mirrored Backs page.
 */
export function computeSheetPages(
  cards: CroppedIDPair[],
  settings: SheetSettings,
): SheetPage[] {
  if (cards.length === 0) {
    return [{ pageIndex: 0, side: settings.printMode === 'duplex' ? 'front' : 'mixed', cards: [] }];
  }

  const perPage = getCardsPerPage(settings);
  const pages: SheetPage[] = [];

  for (let i = 0; i < cards.length; i += perPage) {
    const chunk = cards.slice(i, i + perPage);
    if (settings.printMode === 'duplex') {
      pages.push({ pageIndex: pages.length, side: 'front', cards: chunk });
      pages.push({ pageIndex: pages.length, side: 'back', cards: chunk });
    } else {
      pages.push({ pageIndex: pages.length, side: 'mixed', cards: chunk });
    }
  }

  return pages;
}
