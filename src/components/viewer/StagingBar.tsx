import { Crop, Plus, RotateCw, Trash2 } from 'lucide-react';
import type { CropSide } from '../../types/card';

interface StagingBarProps {
  activeSide: CropSide;
  frontPreview: string | null;
  backPreview: string | null;
  canCapture: boolean;
  cardLabel: string;
  onCardLabelChange: (label: string) => void;
  onCaptureActive: () => void;
  onRotateSide: (side: CropSide) => void;
  onClearSide: (side: CropSide) => void;
  onAddPair: () => void;
}

export function StagingBar({
  activeSide,
  frontPreview,
  backPreview,
  canCapture,
  cardLabel,
  onCardLabelChange,
  onCaptureActive,
  onRotateSide,
  onClearSide,
  onAddPair,
}: StagingBarProps) {
  const renderSlot = (side: CropSide, preview: string | null) => {
    const isFront = side === 'front';
    const ringClass =
      activeSide === side
        ? isFront
          ? 'ring-2 ring-blue-500 border-blue-300'
          : 'ring-2 ring-emerald-500 border-emerald-300'
        : 'border-slate-200';

    return (
      <div className={`flex flex-col gap-1.5 rounded-lg border bg-white p-2 ${ringClass}`}>
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide">
          <span className={isFront ? 'text-blue-700' : 'text-emerald-700'}>
            {isFront ? 'Front Side' : 'Back Side'}
          </span>
          {preview && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onRotateSide(side)}
                className="rounded p-0.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                title="Rotate 90° clockwise"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onClearSide(side)}
                className="rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                title="Clear preview"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex aspect-[85.6/54] w-full items-center justify-center overflow-hidden rounded border border-dashed border-slate-300 bg-slate-50">
          {preview ? (
            <img
              src={preview}
              alt={`${side} preview`}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="px-2 text-center text-[11px] text-slate-400">
              Draw box &amp; capture {side}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="grid grid-cols-2 gap-3">
        {renderSlot('front', frontPreview)}
        {renderSlot('back', backPreview)}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onCaptureActive}
          disabled={!canCapture}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors disabled:opacity-40 ${
            activeSide === 'front'
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
          title="Shortcut: Enter"
        >
          <Crop className="h-3.5 w-3.5" />
          Capture {activeSide === 'front' ? 'Front' : 'Back'}
        </button>

        <input
          type="text"
          value={cardLabel}
          onChange={(e) => onCardLabelChange(e.target.value)}
          placeholder="Optional label (e.g. Rahul Aadhaar)"
          className="min-w-[140px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

        <button
          type="button"
          onClick={onAddPair}
          disabled={!frontPreview}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          Add to A4 Sheet
        </button>
      </div>
    </div>
  );
}
