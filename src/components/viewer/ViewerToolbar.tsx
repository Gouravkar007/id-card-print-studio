import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Unlock,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useRef } from 'react';
import type { CropSide } from '../../types/card';

interface ViewerToolbarProps {
  fileName: string | null;
  currentPage: number;
  totalPages: number;
  zoom: number;
  lockAspectRatio: boolean;
  activeSide: CropSide;
  onSelectSide: (side: CropSide) => void;
  onChangePage: (page: number) => void;
  onChangeZoom: (zoom: number) => void;
  onToggleLock: () => void;
  onUploadAnother: (file: File) => void;
}

export function ViewerToolbar({
  fileName,
  currentPage,
  totalPages,
  zoom,
  lockAspectRatio,
  activeSide,
  onSelectSide,
  onChangePage,
  onChangeZoom,
  onToggleLock,
  onUploadAnother,
}: ViewerToolbarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs">
      {/* Side Toggle */}
      <div className="inline-flex overflow-hidden rounded-md border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => onSelectSide('front')}
          className={`px-2.5 py-1.5 font-medium transition-colors ${
            activeSide === 'front'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
          title="Shortcut: 1"
        >
          1. Front
        </button>
        <button
          type="button"
          onClick={() => onSelectSide('back')}
          className={`border-l border-slate-200 px-2.5 py-1.5 font-medium transition-colors ${
            activeSide === 'back'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
          title="Shortcut: 2"
        >
          2. Back
        </button>
      </div>

      {/* Pagination (when multi-page PDF) */}
      {totalPages > 1 && (
        <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1 py-0.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onChangePage(currentPage - 1)}
            className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[46px] text-center font-medium text-slate-700">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onChangePage(currentPage + 1)}
            className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
            aria-label="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Zoom + Aspect Lock */}
      <div className="flex items-center gap-1.5">
        <div className="inline-flex items-center rounded-md border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => onChangeZoom(zoom - 0.25)}
            className="p-1.5 text-slate-600 hover:bg-slate-100"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[40px] text-center font-medium text-slate-700">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onChangeZoom(zoom + 0.25)}
            className="p-1.5 text-slate-600 hover:bg-slate-100"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLock}
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 font-medium transition-colors ${
            lockAspectRatio
              ? 'border-amber-300 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
          }`}
          title="Lock crop box to standard CR80 ID card ratio (85.6 × 54 mm)"
        >
          {lockAspectRatio ? (
            <Lock className="h-3.5 w-3.5" />
          ) : (
            <Unlock className="h-3.5 w-3.5" />
          )}
          85.6:54
        </button>

        {fileName && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadAnother(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
              title={`Current file: ${fileName}`}
            >
              <Upload className="h-3.5 w-3.5" />
              New
            </button>
          </>
        )}
      </div>
    </div>
  );
}
