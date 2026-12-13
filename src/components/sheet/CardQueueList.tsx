import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type { CardFilterOptions, CroppedIDPair } from '../../types/card';

interface CardQueueListProps {
  cards: CroppedIDPair[];
  onMove: (index: number, direction: -1 | 1) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onUpdateFilters: (id: string, patch: Partial<CardFilterOptions>) => void;
}

export function CardQueueList({
  cards,
  onMove,
  onDuplicate,
  onRemove,
  onUpdateFilters,
}: CardQueueListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (cards.length === 0) {
    return (
      <div className="no-print rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
        No cards added yet. Your added ID pairs will appear here for reordering &amp; tuning.
      </div>
    );
  }

  return (
    <div className="no-print flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">
          Card Queue ({cards.length})
        </span>
        <span className="text-[11px] text-slate-500">
          Order controls sheet position (1st, 2nd, 3rd...)
        </span>
      </div>

      <div className="flex max-h-[210px] flex-col gap-1.5 overflow-auto pr-1">
        {cards.map((card, index) => {
          const isOpen = expandedId === card.id;
          return (
            <div
              key={card.id}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-900 text-[10px] font-bold text-white">
                    {index + 1}
                  </span>
                  <img
                    src={card.frontDataUrl}
                    alt=""
                    className="h-6 w-9 shrink-0 rounded border border-slate-300 object-cover"
                  />
                  <span className="truncate text-xs font-medium text-slate-800">
                    {card.label}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMove(index, -1)}
                    className="rounded p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === cards.length - 1}
                    onClick={() => onMove(index, 1)}
                    className="rounded p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(card.id)}
                    className="rounded p-1 text-slate-600 hover:bg-slate-200"
                    title="Duplicate card (×2 copy)"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : card.id)}
                    className={`rounded p-1 ${
                      isOpen
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-200'
                    }`}
                    title="Adjust brightness, contrast & B&W"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(card.id)}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete card"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="mt-2.5 grid grid-cols-1 gap-2 border-t border-slate-200 pt-2 text-[11px] sm:grid-cols-3">
                  <label className="flex flex-col gap-1 text-slate-600">
                    <span>Brightness: {card.filters.brightness}%</span>
                    <input
                      type="range"
                      min={60}
                      max={160}
                      value={card.filters.brightness}
                      onChange={(e) =>
                        onUpdateFilters(card.id, { brightness: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-slate-600">
                    <span>Contrast: {card.filters.contrast}%</span>
                    <input
                      type="range"
                      min={60}
                      max={180}
                      value={card.filters.contrast}
                      onChange={(e) =>
                        onUpdateFilters(card.id, { contrast: Number(e.target.value) })
                      }
                    />
                  </label>
                  <div className="flex items-end justify-between gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        checked={card.filters.grayscale}
                        onChange={(e) =>
                          onUpdateFilters(card.id, { grayscale: e.target.checked })
                        }
                      />
                      B&amp;W Copy
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateFilters(card.id, {
                          brightness: 100,
                          contrast: 100,
                          grayscale: false,
                        })
                      }
                      className="text-[11px] font-medium text-blue-600 hover:underline"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
