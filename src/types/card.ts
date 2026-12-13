/** Normalized or pixel-space rectangle for cropping on the source canvas. */
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Per-card visual enhancement settings applied before display & export. */
export interface CardFilterOptions {
  brightness: number; // Default: 100 (%)
  contrast: number; // Default: 100 (%)
  grayscale: boolean; // High-contrast B&W photocopy mode
  cleanBackground: boolean; // Shadow removal / auto-white cleanup (Phase 2)
  sharpen: boolean; // Unsharp mask for crisp QR & text (Phase 2)
}

/** Supported ID document preset identifiers for one-click auto-cropping. */
export type IdPresetType =
  | 'custom'
  | 'e-aadhaar'
  | 'e-pan-nsdl'
  | 'e-pan-uti'
  | 'e-epic-voter';

/** Which side of the ID card is currently being cropped. */
export type CropSide = 'front' | 'back';

/** A single cropped ID card pair placed on the A4 sheet. */
export interface CroppedIDPair {
  id: string;
  label: string; // e.g., "Card #1"
  frontDataUrl: string; // High-DPI cropped image data URL
  backDataUrl: string | null; // Optional for single-sided cards
  rotation: 0 | 90 | 180 | 270;
  filters: CardFilterOptions;
  footerNote?: string; // Optional tiny stamp below card (e.g., "Self-Attested")
  masked?: boolean; // Whether Aadhaar masking was applied
}
