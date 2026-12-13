import { useRef, useState } from 'react';
import { PrintChecklistModal } from './components/common/PrintChecklistModal';
import { Header } from './components/layout/Header';
import { SheetPanel } from './components/sheet/SheetPanel';
import { SourcePanel } from './components/viewer/SourcePanel';
import { PAPER_DIMENSIONS_MM } from './constants/dimensions';
import { useCardQueue } from './hooks/useCardQueue';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { usePdfDocument } from './hooks/usePdfDocument';
import { useSheetSettings } from './hooks/useSheetSettings';
import type { CropSide } from './types/card';
import { exportSheetToPdf } from './utils/pdfExporter';

export default function App() {
  const pdf = usePdfDocument();
  const queue = useCardQueue();
  const sheet = useSheetSettings();

  const [activeSide, setActiveSide] = useState<CropSide>('front');
  const [isExporting, setIsExporting] = useState(false);
  const [printChecklistOpen, setPrintChecklistOpen] = useState(false);
  const captureActionRef = useRef<(() => void) | null>(null);

  useKeyboardShortcuts({
    onSelectFront: () => setActiveSide('front'),
    onSelectBack: () => setActiveSide('back'),
    onCapture: () => captureActionRef.current?.(),
    onPrint: () => {
      if (queue.cards.length > 0) {
        setPrintChecklistOpen(true);
      }
    },
  });

  const handleClearAll = () => {
    if (queue.cards.length === 0) return;
    queue.clearAllCards();
    pdf.resetSource();
    setActiveSide('front');
  };

  const handleDownloadPdf = async () => {
    if (queue.cards.length === 0) return;
    setIsExporting(true);
    try {
      await exportSheetToPdf(queue.cards, sheet.settings);
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmPrint = () => {
    setPrintChecklistOpen(false);
    // Allow React to unmount the modal before opening the browser print dialog.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => window.print());
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900">
      <Header
        cardCount={queue.cards.length}
        isExporting={isExporting}
        onUploadFile={(file) => void pdf.loadFile(file)}
        onClearAll={handleClearAll}
        onDownloadPdf={() => void handleDownloadPdf()}
        onOpenPrint={() => setPrintChecklistOpen(true)}
      />

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-2 print:block print:p-0">
        <SourcePanel
          source={pdf.source}
          canvasSize={pdf.canvasSize}
          renderVersion={pdf.renderVersion}
          sourceCanvasRef={pdf.sourceCanvasRef}
          passwordModal={pdf.passwordModal}
          activeSide={activeSide}
          onSelectSide={setActiveSide}
          onFileSelected={(file) => void pdf.loadFile(file)}
          onSubmitPassword={(pw) => void pdf.submitPassword(pw)}
          onClosePasswordModal={pdf.closePasswordModal}
          onHintChange={pdf.setHintType}
          onChangePage={(page) => void pdf.changePage(page)}
          onChangeZoom={pdf.setZoom}
          onAddCardPair={queue.addCardPair}
          onCaptureReadyRef={captureActionRef}
        />

        <SheetPanel
          cards={queue.cards}
          settings={sheet.settings}
          onMoveCard={queue.moveCard}
          onDuplicateCard={queue.duplicateCard}
          onRemoveCard={queue.removeCard}
          onUpdateFilters={queue.updateCardFilters}
          onUpdateSettings={sheet.updateSettings}
        />
      </main>

      <PrintChecklistModal
        isOpen={printChecklistOpen}
        paperLabel={PAPER_DIMENSIONS_MM[sheet.settings.paperSize].label}
        onClose={() => setPrintChecklistOpen(false)}
        onConfirmPrint={handleConfirmPrint}
      />
    </div>
  );
}
