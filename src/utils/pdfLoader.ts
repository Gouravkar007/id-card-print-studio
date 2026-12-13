import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDF_RENDER_SCALE } from '../constants/dimensions';

// Configure PDF.js worker cleanly for Vite bundling & zero-CORS deployment.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type PdfLoadErrorKind = 'password-required' | 'incorrect-password' | 'other';

export interface PdfLoadResult {
  document: pdfjsLib.PDFDocumentProxy | null;
  errorKind: PdfLoadErrorKind | null;
  errorMessage: string | null;
}

/**
 * Loads a PDF from a local ArrayBuffer entirely in the browser.
 * Detects encrypted PDFs (e-Aadhaar, e-PAN, etc.) via PDF.js password codes.
 */
export async function loadPdfDocument(
  data: ArrayBuffer,
  password?: string,
): Promise<PdfLoadResult> {
  try {
    // Always pass a fresh Uint8Array copy because PDF.js transfers the buffer to its worker.
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(data.slice(0)),
      password,
    });

    const document = await loadingTask.promise;
    return { document, errorKind: null, errorMessage: null };
  } catch (err: unknown) {
    const error = err as { name?: string; code?: number; message?: string };

    if (error?.name === 'PasswordException') {
      const isIncorrect = error.code === pdfjsLib.PasswordResponses.INCORRECT_PASSWORD;
      return {
        document: null,
        errorKind: isIncorrect ? 'incorrect-password' : 'password-required',
        errorMessage: isIncorrect
          ? 'Incorrect password. Please check and try again.'
          : 'This PDF is password-protected.',
      };
    }

    return {
      document: null,
      errorKind: 'other',
      errorMessage: error?.message || 'Failed to read PDF file.',
    };
  }
}

/**
 * Renders a PDF page onto a full-resolution HTML5 canvas.
 * Default scale is 3.0x so printed text, photos, and QR codes remain razor-sharp.
 */
export async function renderPdfPageToCanvas(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number = PDF_RENDER_SCALE,
): Promise<{ width: number; height: number }> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: ctx,
    viewport,
  }).promise;

  return { width: canvas.width, height: canvas.height };
}

/**
 * Loads a JPG/PNG/WebP image file into a full-resolution HTML5 canvas.
 */
export async function renderImageFileToCanvas(
  file: File,
  canvas: HTMLCanvasElement,
): Promise<{ width: number; height: number }> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image file.'));
      el.src = objectUrl;
    });

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    return { width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
