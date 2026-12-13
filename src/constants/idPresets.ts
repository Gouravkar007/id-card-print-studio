import type { CropRect, IdPresetType } from '../types/card';

export interface IdPresetDefinition {
  id: IdPresetType;
  label: string;
  description: string;
  /** Normalized (0..1) default crop boxes relative to page width & height. */
  front?: CropRect;
  back?: CropRect;
}

/**
 * Starter auto-crop templates for common Indian government IDs.
 * Exact normalized coordinates will be calibrated and tested in Phase 2.
 */
export const ID_PRESETS: IdPresetDefinition[] = [
  {
    id: 'custom',
    label: 'Custom Crop',
    description: 'Manually draw Front and Back crop boxes.',
  },
  {
    id: 'e-aadhaar',
    label: 'e-Aadhaar (UIDAI)',
    description: 'Bottom cut-out section (front & back side-by-side).',
  },
  {
    id: 'e-pan-nsdl',
    label: 'e-PAN (NSDL)',
    description: 'Standard NSDL e-PAN card layout.',
  },
  {
    id: 'e-pan-uti',
    label: 'e-PAN (UTIITSL)',
    description: 'Standard UTIITSL e-PAN card layout.',
  },
  {
    id: 'e-epic-voter',
    label: 'e-EPIC (Voter ID)',
    description: 'Digital voter ID front & back layout.',
  },
];
