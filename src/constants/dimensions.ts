import type { PaperSize } from '../types/sheet';

/** Standard ISO/IEC 7810 ID-1 (CR80) physical card size in millimeters. */
export const CR80_CARD_MM = {
  width: 85.6,
  height: 54.0,
} as const;

export const CR80_ASPECT_RATIO = CR80_CARD_MM.width / CR80_CARD_MM.height;

/** Physical paper dimensions in millimeters. */
export const PAPER_DIMENSIONS_MM: Record<
  PaperSize,
  { label: string; width: number; height: number }
> = {
  a4: { label: 'A4 (210 × 297 mm)', width: 210, height: 297 },
  letter: { label: 'Letter (215.9 × 279.4 mm)', width: 215.9, height: 279.4 },
  legal: { label: 'Legal (215.9 × 355.6 mm)', width: 215.9, height: 355.6 },
  'photo-4x6': { label: '4×6" Photo (101.6 × 152.4 mm)', width: 101.6, height: 152.4 },
};

/** Default PDF rendering scale for razor-sharp 300 DPI-equivalent text & QR codes. */
export const PDF_RENDER_SCALE = 3.0;
