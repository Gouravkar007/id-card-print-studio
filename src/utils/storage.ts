import { CR80_CARD_MM } from '../constants/dimensions';
import type { SheetSettings } from '../types/sheet';

const STORAGE_KEY = 'id-print-studio:sheet-settings:v1';

export const DEFAULT_SHEET_SETTINGS: SheetSettings = {
  paperSize: 'a4',
  printMode: 'side-by-side',
  cardWidthMm: CR80_CARD_MM.width,
  cardHeightMm: CR80_CARD_MM.height,
  gapXMm: 8,
  gapYMm: 6,
  marginTopMm: 10,
  showCutLines: true,
  showBorder: true,
  mirrorPrint: false,
  offset: { xMm: 0, yMm: 0 },
};

/**
 * Loads non-sensitive shop preferences (gaps, borders, printer offsets) from localStorage.
 * Customer ID images and PDF passwords are NEVER stored here.
 */
export function loadSheetSettings(): SheetSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SHEET_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SheetSettings>;
    return {
      ...DEFAULT_SHEET_SETTINGS,
      ...parsed,
      offset: {
        ...DEFAULT_SHEET_SETTINGS.offset,
        ...(parsed.offset ?? {}),
      },
    };
  } catch {
    return DEFAULT_SHEET_SETTINGS;
  }
}

export function saveSheetSettings(settings: SheetSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota/privacy mode errors silently.
  }
}
