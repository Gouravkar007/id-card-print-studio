import { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { PasswordHintType, PasswordPromptState, SourceDocumentState } from '../types/pdf';
import {
  loadPdfDocument,
  renderImageFileToCanvas,
  renderPdfPageToCanvas,
} from '../utils/pdfLoader';

const INITIAL_SOURCE: SourceDocumentState = {
  fileName: null,
  fileType: null,
  currentPage: 1,
  totalPages: 1,
  zoom: 1,
  isLoading: false,
  error: null,
};

const INITIAL_PASSWORD_MODAL: PasswordPromptState = {
  isOpen: false,
  hintType: 'aadhaar',
  errorMessage: null,
  isIncorrectRetry: false,
};

function guessHintType(fileName: string): PasswordHintType {
  const lower = fileName.toLowerCase();
  if (lower.includes('aadhaar') || lower.includes('eaadhaar') || lower.includes('uidai')) {
    return 'aadhaar';
  }
  if (lower.includes('pan') || lower.includes('nsdl') || lower.includes('uti')) {
    return 'pan';
  }
  return 'other';
}

export function usePdfDocument() {
  const [source, setSource] = useState<SourceDocumentState>(INITIAL_SOURCE);
  const [passwordModal, setPasswordModal] = useState<PasswordPromptState>(INITIAL_PASSWORD_MODAL);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [renderVersion, setRenderVersion] = useState(0);

  // Offscreen high-DPI source canvas holds full-resolution rendered pixels.
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null);
  const pendingBufferRef = useRef<ArrayBuffer | null>(null);
  const pendingFileNameRef = useRef<string | null>(null);

  const ensureCanvas = useCallback(() => {
    if (!sourceCanvasRef.current) {
      sourceCanvasRef.current = document.createElement('canvas');
    }
    return sourceCanvasRef.current;
  }, []);

  const renderPage = useCallback(
    async (doc: PDFDocumentProxy, pageNum: number) => {
      const canvas = ensureCanvas();
      const size = await renderPdfPageToCanvas(doc, pageNum, canvas);
      setCanvasSize(size);
      setRenderVersion((v) => v + 1);
    },
    [ensureCanvas],
  );

  const openPdfWithBuffer = useCallback(
    async (buffer: ArrayBuffer, fileName: string, password?: string) => {
      setSource((prev) => ({ ...prev, isLoading: true, error: null }));
      const result = await loadPdfDocument(buffer, password);

      if (result.errorKind === 'password-required' || result.errorKind === 'incorrect-password') {
        pendingBufferRef.current = buffer;
        pendingFileNameRef.current = fileName;
        setSource((prev) => ({ ...prev, isLoading: false }));
        setPasswordModal({
          isOpen: true,
          hintType: guessHintType(fileName),
          errorMessage: result.errorKind === 'incorrect-password' ? result.errorMessage : null,
          isIncorrectRetry: result.errorKind === 'incorrect-password',
        });
        return;
      }

      if (!result.document) {
        setSource({
          ...INITIAL_SOURCE,
          error: result.errorMessage || 'Unable to open PDF file.',
        });
        return;
      }

      // Clean up any previous PDF document.
      if (pdfDocRef.current) {
        void pdfDocRef.current.destroy();
      }
      pdfDocRef.current = result.document;
      pendingBufferRef.current = null;
      pendingFileNameRef.current = null;
      setPasswordModal(INITIAL_PASSWORD_MODAL);

      try {
        await renderPage(result.document, 1);
        setSource({
          fileName,
          fileType: 'pdf',
          currentPage: 1,
          totalPages: result.document.numPages,
          zoom: 1,
          isLoading: false,
          error: null,
        });
      } catch (err) {
        setSource({
          ...INITIAL_SOURCE,
          error: err instanceof Error ? err.message : 'Failed to render PDF page.',
        });
      }
    },
    [renderPage],
  );

  const loadFile = useCallback(
    async (file: File) => {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      const isImage = file.type.startsWith('image/');

      if (!isPdf && !isImage) {
        setSource((prev) => ({
          ...prev,
          error: 'Please upload a PDF, JPG, PNG, or WebP file.',
        }));
        return;
      }

      if (isPdf) {
        const buffer = await file.arrayBuffer();
        await openPdfWithBuffer(buffer, file.name);
        return;
      }

      // Image upload path
      setSource((prev) => ({ ...prev, isLoading: true, error: null }));
      if (pdfDocRef.current) {
        void pdfDocRef.current.destroy();
        pdfDocRef.current = null;
      }

      try {
        const canvas = ensureCanvas();
        const size = await renderImageFileToCanvas(file, canvas);
        setCanvasSize(size);
        setRenderVersion((v) => v + 1);
        setSource({
          fileName: file.name,
          fileType: 'image',
          currentPage: 1,
          totalPages: 1,
          zoom: 1,
          isLoading: false,
          error: null,
        });
      } catch (err) {
        setSource({
          ...INITIAL_SOURCE,
          error: err instanceof Error ? err.message : 'Failed to load image.',
        });
      }
    },
    [ensureCanvas, openPdfWithBuffer],
  );

  const submitPassword = useCallback(
    async (password: string) => {
      const buffer = pendingBufferRef.current;
      const fileName = pendingFileNameRef.current;
      if (!buffer || !fileName) return;
      await openPdfWithBuffer(buffer, fileName, password);
    },
    [openPdfWithBuffer],
  );

  const closePasswordModal = useCallback(() => {
    pendingBufferRef.current = null;
    pendingFileNameRef.current = null;
    setPasswordModal(INITIAL_PASSWORD_MODAL);
  }, []);

  const changePage = useCallback(
    async (nextPage: number) => {
      const doc = pdfDocRef.current;
      if (!doc) return;
      const clamped = Math.max(1, Math.min(nextPage, doc.numPages));
      if (clamped === source.currentPage) return;

      setSource((prev) => ({ ...prev, isLoading: true }));
      try {
        await renderPage(doc, clamped);
        setSource((prev) => ({ ...prev, currentPage: clamped, isLoading: false }));
      } catch (err) {
        setSource((prev) => ({
          ...prev,
          isLoading: false,
          error: err instanceof Error ? err.message : 'Failed to render page.',
        }));
      }
    },
    [renderPage, source.currentPage],
  );

  const setZoom = useCallback((zoom: number) => {
    const clamped = Math.max(0.5, Math.min(2.5, Number(zoom.toFixed(2))));
    setSource((prev) => ({ ...prev, zoom: clamped }));
  }, []);

  const setHintType = useCallback((hintType: PasswordHintType) => {
    setPasswordModal((prev) => ({ ...prev, hintType }));
  }, []);

  const resetSource = useCallback(() => {
    if (pdfDocRef.current) {
      void pdfDocRef.current.destroy();
      pdfDocRef.current = null;
    }
    pendingBufferRef.current = null;
    pendingFileNameRef.current = null;
    if (sourceCanvasRef.current) {
      sourceCanvasRef.current.width = 0;
      sourceCanvasRef.current.height = 0;
    }
    setCanvasSize({ width: 0, height: 0 });
    setRenderVersion((v) => v + 1);
    setPasswordModal(INITIAL_PASSWORD_MODAL);
    setSource(INITIAL_SOURCE);
  }, []);

  useEffect(() => {
    return () => {
      if (pdfDocRef.current) {
        void pdfDocRef.current.destroy();
      }
    };
  }, []);

  return {
    source,
    canvasSize,
    renderVersion,
    sourceCanvasRef,
    passwordModal,
    loadFile,
    submitPassword,
    closePasswordModal,
    setHintType,
    changePage,
    setZoom,
    resetSource,
  };
}
