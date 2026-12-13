import { useCallback, useState } from 'react';
import type { CropRect, CropSide } from '../../types/card';
import type { PasswordHintType, PasswordPromptState, SourceDocumentState } from '../../types/pdf';
import { extractCroppedDataUrl, rotateDataUrl90 } from '../../utils/canvasCrop';
import { CropCanvas } from './CropCanvas';
import { FileDropzone } from './FileDropzone';
import { PasswordModal } from './PasswordModal';
import { StagingBar } from './StagingBar';
import { ViewerToolbar } from './ViewerToolbar';

interface SourcePanelProps {
  source: SourceDocumentState;
  canvasSize: { width: number; height: number };
  renderVersion: number;
  sourceCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  passwordModal: PasswordPromptState;
  activeSide: CropSide;
  onSelectSide: (side: CropSide) => void;
  onFileSelected: (file: File) => void;
  onSubmitPassword: (password: string) => void;
  onClosePasswordModal: () => void;
  onHintChange: (hint: PasswordHintType) => void;
  onChangePage: (page: number) => void;
  onChangeZoom: (zoom: number) => void;
  onAddCardPair: (frontDataUrl: string, backDataUrl: string | null, label?: string) => void;
  onCaptureReadyRef?: React.MutableRefObject<(() => void) | null>;
}

export function SourcePanel({
  source,
  canvasSize,
  renderVersion,
  sourceCanvasRef,
  passwordModal,
  activeSide,
  onSelectSide,
  onFileSelected,
  onSubmitPassword,
  onClosePasswordModal,
  onHintChange,
  onChangePage,
  onChangeZoom,
  onAddCardPair,
  onCaptureReadyRef,
}: SourcePanelProps) {
  const [lockAspectRatio, setLockAspectRatio] = useState(true);
  const [cropRect, setCropRect] = useState<CropRect | null>(null);
  const [frontPreview, setFrontPreview] = useState<string | null>(null);
  const [backPreview, setBackPreview] = useState<string | null>(null);
  const [cardLabel, setCardLabel] = useState('');

  const hasLoadedDoc = Boolean(source.fileName && canvasSize.width > 0);
  const canCapture = Boolean(hasLoadedDoc && cropRect && cropRect.width >= 10 && cropRect.height >= 10);

  const handleCapture = useCallback(() => {
    const src = sourceCanvasRef.current;
    if (!src || !cropRect || cropRect.width < 10 || cropRect.height < 10) return;

    const dataUrl = extractCroppedDataUrl(src, cropRect, 0);
    if (activeSide === 'front') {
      setFrontPreview(dataUrl);
      // Automatically switch to Back side so operator can crop in 2 clicks.
      onSelectSide('back');
    } else {
      setBackPreview(dataUrl);
    }
  }, [activeSide, cropRect, onSelectSide, sourceCanvasRef]);

  if (onCaptureReadyRef) {
    onCaptureReadyRef.current = canCapture ? handleCapture : null;
  }

  const handleRotateSide = async (side: CropSide) => {
    const target = side === 'front' ? frontPreview : backPreview;
    if (!target) return;
    const rotated = await rotateDataUrl90(target);
    if (side === 'front') setFrontPreview(rotated);
    else setBackPreview(rotated);
  };

  const handleAddPair = () => {
    if (!frontPreview) return;
    onAddCardPair(frontPreview, backPreview, cardLabel);
    setFrontPreview(null);
    setBackPreview(null);
    setCardLabel('');
    onSelectSide('front');
  };

  const handleFileChange = (file: File) => {
    setCropRect(null);
    onFileSelected(file);
  };

  return (
    <section className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-800">
          PDF Viewer &amp; Crop Studio
        </h2>
        {source.fileName && (
          <span className="max-w-[240px] truncate rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            {source.fileName}
          </span>
        )}
      </div>

      {hasLoadedDoc ? (
        <>
          <ViewerToolbar
            fileName={source.fileName}
            currentPage={source.currentPage}
            totalPages={source.totalPages}
            zoom={source.zoom}
            lockAspectRatio={lockAspectRatio}
            activeSide={activeSide}
            onSelectSide={onSelectSide}
            onChangePage={onChangePage}
            onChangeZoom={onChangeZoom}
            onToggleLock={() => setLockAspectRatio((prev) => !prev)}
            onUploadAnother={handleFileChange}
          />
          <CropCanvas
            sourceCanvasRef={sourceCanvasRef}
            canvasSize={canvasSize}
            renderVersion={renderVersion}
            zoom={source.zoom}
            activeSide={activeSide}
            lockAspectRatio={lockAspectRatio}
            cropRect={cropRect}
            onCropChange={setCropRect}
          />
          <p className="text-[11px] text-slate-500">
            Tip: Drag on the page to draw a crop box. Press{' '}
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[10px]">
              1
            </kbd>{' '}
            /{' '}
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[10px]">
              2
            </kbd>{' '}
            to switch sides and{' '}
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[10px]">
              Enter
            </kbd>{' '}
            to capture.
          </p>
        </>
      ) : (
        <FileDropzone
          onFileSelected={handleFileChange}
          isLoading={source.isLoading}
          error={source.error}
        />
      )}

      <StagingBar
        activeSide={activeSide}
        frontPreview={frontPreview}
        backPreview={backPreview}
        canCapture={canCapture}
        cardLabel={cardLabel}
        onCardLabelChange={setCardLabel}
        onCaptureActive={handleCapture}
        onRotateSide={handleRotateSide}
        onClearSide={(side) => (side === 'front' ? setFrontPreview(null) : setBackPreview(null))}
        onAddPair={handleAddPair}
      />

      <PasswordModal
        state={passwordModal}
        onSubmit={onSubmitPassword}
        onClose={onClosePasswordModal}
        onHintChange={onHintChange}
      />
    </section>
  );
}
