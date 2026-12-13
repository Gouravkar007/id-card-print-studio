import { PAPER_DIMENSIONS_MM } from '../../constants/dimensions';
import type { PaperSize, PrintMode, SheetSettings } from '../../types/sheet';

interface SheetControlsProps {
  settings: SheetSettings;
  onUpdate: (patch: Partial<SheetSettings>) => void;
}

const PRINT_MODES: { id: PrintMode; label: string; title: string }[] = [
  { id: 'side-by-side', label: 'Side-by-Side', title: 'Front left, Back right with gap' },
  {
    id: 'fold-laminate',
    label: 'Fold & Laminate',
    title: '0mm gap with center fold mark',
  },
  { id: 'duplex', label: 'Duplex', title: 'Page 1: Fronts, Page 2: Backs' },
];

export function SheetControls({ settings, onUpdate }: SheetControlsProps) {
  return (
    <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
      {/* Mode & Paper row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white">
          {PRINT_MODES.map((mode, idx) => (
            <button
              key={mode.id}
              type="button"
              title={mode.title}
              onClick={() => onUpdate({ printMode: mode.id })}
              className={`px-2.5 py-1.5 font-medium transition-colors ${
                idx > 0 ? 'border-l border-slate-200' : ''
              } ${
                settings.printMode === mode.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <select
          value={settings.paperSize}
          onChange={(e) => onUpdate({ paperSize: e.target.value as PaperSize })}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
        >
          {(Object.keys(PAPER_DIMENSIONS_MM) as PaperSize[]).map((size) => (
            <option key={size} value={size}>
              {PAPER_DIMENSIONS_MM[size].label}
            </option>
          ))}
        </select>
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
          <input
            type="checkbox"
            checked={settings.showCutLines}
            onChange={(e) => onUpdate({ showCutLines: e.target.checked })}
          />
          Cut Lines
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
          <input
            type="checkbox"
            checked={settings.showBorder}
            onChange={(e) => onUpdate({ showBorder: e.target.checked })}
          />
          Card Border
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
          <input
            type="checkbox"
            checked={settings.mirrorPrint}
            onChange={(e) => onUpdate({ mirrorPrint: e.target.checked })}
          />
          Swap Front/Back
        </label>
      </div>

      {/* Spacing & Printer Offset */}
      <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-2.5 sm:grid-cols-4">
        <label className="flex flex-col gap-1 text-slate-600">
          <span>Gap X (mm)</span>
          <input
            type="number"
            min={0}
            max={25}
            step={1}
            disabled={settings.printMode === 'fold-laminate'}
            value={settings.printMode === 'fold-laminate' ? 0 : settings.gapXMm}
            onChange={(e) => onUpdate({ gapXMm: Number(e.target.value) })}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-50"
          />
        </label>
        <label className="flex flex-col gap-1 text-slate-600">
          <span>Gap Y (mm)</span>
          <input
            type="number"
            min={0}
            max={25}
            step={1}
            value={settings.gapYMm}
            onChange={(e) => onUpdate({ gapYMm: Number(e.target.value) })}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
        </label>
        <label className="flex flex-col gap-1 text-slate-600">
          <span>Top Margin (mm)</span>
          <input
            type="number"
            min={0}
            max={40}
            step={1}
            value={settings.marginTopMm}
            onChange={(e) => onUpdate({ marginTopMm: Number(e.target.value) })}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
        </label>
        <label className="flex flex-col gap-1 text-slate-600">
          <span>Offset X/Y (mm)</span>
          <div className="flex gap-1">
            <input
              type="number"
              min={-15}
              max={15}
              step={0.5}
              value={settings.offset.xMm}
              onChange={(e) =>
                onUpdate({ offset: { ...settings.offset, xMm: Number(e.target.value) } })
              }
              className="w-1/2 rounded border border-slate-300 bg-white px-1.5 py-1 text-xs"
              title="Printer horizontal calibration (mm)"
            />
            <input
              type="number"
              min={-15}
              max={15}
              step={0.5}
              value={settings.offset.yMm}
              onChange={(e) =>
                onUpdate({ offset: { ...settings.offset, yMm: Number(e.target.value) } })
              }
              className="w-1/2 rounded border border-slate-300 bg-white px-1.5 py-1 text-xs"
              title="Printer vertical calibration (mm)"
            />
          </div>
        </label>
      </div>
    </div>
  );
}
