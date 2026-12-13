/** Supported paper sheet presets. */
export type PaperSize = 'a4' | 'letter' | 'legal' | 'photo-4x6';

/** Layout modes tailored to cyber cafe & PVC printing workflows. */
export type PrintMode =
  | 'side-by-side' // Front on left, Back on right with gap (default)
  | 'fold-laminate' // 0mm gap between Front & Back with center fold mark
  | 'duplex'; // Page 1: all Fronts, Page 2: mirrored Backs

/** Printer-specific alignment compensation in millimeters. */
export interface PrinterOffset {
  xMm: number;
  yMm: number;
}

/** Global configuration for the live print sheet preview & PDF export. */
export interface SheetSettings {
  paperSize: PaperSize;
  printMode: PrintMode;
  cardWidthMm: number; // Default: 85.6 (CR80)
  cardHeightMm: number; // Default: 54.0 (CR80)
  gapXMm: number; // Horizontal gap between Front and Back
  gapYMm: number; // Vertical gap between rows
  marginTopMm: number;
  showCutLines: boolean; // Dashed scissor guides
  showBorder: boolean; // Thin solid border around each card
  mirrorPrint: boolean; // Horizontal flip for thermal/PVC transfer
  offset: PrinterOffset;
}
