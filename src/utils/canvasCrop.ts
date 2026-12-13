import type { CropRect } from '../types/card';

/**
 * Clamps a crop rectangle inside [0, maxWidth] × [0, maxHeight].
 */
export function clampCropRect(
  rect: CropRect,
  maxWidth: number,
  maxHeight: number,
  minSize: number = 12,
): CropRect {
  const width = Math.max(minSize, Math.min(rect.width, maxWidth));
  const height = Math.max(minSize, Math.min(rect.height, maxHeight));
  const x = Math.max(0, Math.min(rect.x, maxWidth - width));
  const y = Math.max(0, Math.min(rect.y, maxHeight - height));
  return { x, y, width, height };
}

/**
 * Slices pixels directly from the full-resolution offscreen canvas,
 * applies optional 90-degree rotation, and exports an optimized JPEG data URL
 * (0.94 quality keeps print quality crisp while preventing 50MB PDF exports).
 */
export function extractCroppedDataUrl(
  sourceCanvas: HTMLCanvasElement,
  rect: CropRect,
  rotation: 0 | 90 | 180 | 270 = 0,
): string {
  const safeRect = clampCropRect(rect, sourceCanvas.width, sourceCanvas.height, 4);
  const sx = Math.round(safeRect.x);
  const sy = Math.round(safeRect.y);
  const sw = Math.max(1, Math.round(safeRect.width));
  const sh = Math.max(1, Math.round(safeRect.height));

  const outCanvas = document.createElement('canvas');
  const isSideways = rotation === 90 || rotation === 270;
  outCanvas.width = isSideways ? sh : sw;
  outCanvas.height = isSideways ? sw : sh;

  const ctx = outCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for crop.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

  ctx.save();
  ctx.translate(outCanvas.width / 2, outCanvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
  ctx.restore();

  return outCanvas.toDataURL('image/jpeg', 0.94);
}

/**
 * Rotates an existing data URL image by 90 degrees clockwise.
 */
export async function rotateDataUrl90(dataUrl: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load image for rotation.'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalHeight;
  canvas.height = img.naturalWidth;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for rotation.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  return canvas.toDataURL('image/jpeg', 0.94);
}
