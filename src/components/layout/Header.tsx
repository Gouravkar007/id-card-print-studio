import { Download, Printer, Trash2, Upload } from 'lucide-react';
import { useRef } from 'react';
import { PrivacyBadge } from '../common/PrivacyBadge';

interface HeaderProps {
  cardCount: number;
  isExporting: boolean;
  onUploadFile: (file: File) => void;
  onClearAll: () => void;
  onDownloadPdf: () => void;
  onOpenPrint: () => void;
}

export function Header({
  cardCount,
  isExporting,
  onUploadFile,
  onClearAll,
  onDownloadPdf,
  onOpenPrint,
}: HeaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
          ID
        </div>
        <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
          Multi-ID Card A4 Print Studio
        </h1>
        <PrivacyBadge />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadFile(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Upload className="h-3.5 w-3.5" />
          Upload PDF / Image
        </button>

        <button
          type="button"
          onClick={onClearAll}
          disabled={cardCount === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-40"
          title="Clears all cropped cards from browser RAM"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear &amp; Wipe
        </button>

        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={cardCount === 0 || isExporting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          {isExporting ? 'Exporting...' : 'Download PDF'}
        </button>

        <button
          type="button"
          onClick={onOpenPrint}
          disabled={cardCount === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-40"
        >
          <Printer className="h-3.5 w-3.5" />
          Print Sheet
        </button>
      </div>
    </header>
  );
}
