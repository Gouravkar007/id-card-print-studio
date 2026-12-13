import type { CardFilterOptions } from '../types/card';

export const DEFAULT_CARD_FILTERS: CardFilterOptions = {
  brightness: 100,
  contrast: 100,
  grayscale: false,
  cleanBackground: false,
  sharpen: false,
};

/**
 * Returns an instant CSS filter string for zero-lag live preview.
 */
export function getCssFilterString(filters: CardFilterOptions): string {
  const parts = [
    `brightness(${filters.brightness}%)`,
    `contrast(${filters.contrast}%)`,
  ];
  if (filters.grayscale) {
    parts.push('grayscale(100%)');
  }
  return parts.join(' ');
}

/**
 * Bakes brightness, contrast, and grayscale directly into image pixels
 * so downloaded PDFs and browser prints match the preview identically.
 */
export async function applyCardFilters(
  dataUrl: string,
  filters: CardFilterOptions,
): Promise<string> {
  const isDefault =
    filters.brightness === 100 &&
    filters.contrast === 100 &&
    !filters.grayscale &&
    !filters.cleanBackground &&
    !filters.sharpen;

  if (isDefault) return dataUrl;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load image for filtering.'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for filter.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.filter = getCssFilterString(filters);
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/jpeg', 0.94);
}
