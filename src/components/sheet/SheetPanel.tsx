import type { CardFilterOptions, CroppedIDPair } from '../../types/card';
import type { SheetSettings } from '../../types/sheet';
import { getCardsPerPage } from '../../utils/sheetLayout';
import { A4SheetPreview } from './A4SheetPreview';
import { CardQueueList } from './CardQueueList';
import { SheetControls } from './SheetControls';

interface SheetPanelProps {
  cards: CroppedIDPair[];
  settings: SheetSettings;
  onMoveCard: (index: number, direction: -1 | 1) => void;
  onDuplicateCard: (id: string) => void;
  onRemoveCard: (id: string) => void;
  onUpdateFilters: (id: string, patch: Partial<CardFilterOptions>) => void;
  onUpdateSettings: (patch: Partial<SheetSettings>) => void;
}

export function SheetPanel({
  cards,
  settings,
  onMoveCard,
  onDuplicateCard,
  onRemoveCard,
  onUpdateFilters,
  onUpdateSettings,
}: SheetPanelProps) {
  const perPage = getCardsPerPage(settings);

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="no-print flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-800">
          Live Print Sheet Preview
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          Fits {perPage} {perPage === 1 ? 'pair' : 'pairs'} / page · {settings.cardWidthMm}×
          {settings.cardHeightMm} mm
        </span>
      </div>

      <A4SheetPreview cards={cards} settings={settings} />
      <CardQueueList
        cards={cards}
        onMove={onMoveCard}
        onDuplicate={onDuplicateCard}
        onRemove={onRemoveCard}
        onUpdateFilters={onUpdateFilters}
      />
      <SheetControls settings={settings} onUpdate={onUpdateSettings} />
    </section>
  );
}
