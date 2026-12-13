import { useCallback, useState } from 'react';
import type { CardFilterOptions, CroppedIDPair } from '../types/card';
import { DEFAULT_CARD_FILTERS } from '../utils/imageFilters';

function makeId(): string {
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useCardQueue() {
  const [cards, setCards] = useState<CroppedIDPair[]>([]);

  const addCardPair = useCallback(
    (frontDataUrl: string, backDataUrl: string | null, label?: string) => {
      setCards((prev) => [
        ...prev,
        {
          id: makeId(),
          label: label?.trim() || `Card #${prev.length + 1}`,
          frontDataUrl,
          backDataUrl,
          rotation: 0,
          filters: { ...DEFAULT_CARD_FILTERS },
        },
      ]);
    },
    [],
  );

  const removeCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((card) => card.id !== id));
  }, []);

  const moveCard = useCallback((index: number, direction: -1 | 1) => {
    setCards((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }, []);

  const reorderCards = useCallback((fromIndex: number, toIndex: number) => {
    setCards((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length
      ) {
        return prev;
      }
      const copy = [...prev];
      const [item] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, item);
      return copy;
    });
  }, []);

  const duplicateCard = useCallback((id: string) => {
    setCards((prev) => {
      const index = prev.findIndex((c) => c.id === id);
      if (index === -1) return prev;
      const source = prev[index];
      const duplicate: CroppedIDPair = {
        ...source,
        id: makeId(),
        label: `${source.label} (Copy)`,
        filters: { ...source.filters },
      };
      const copy = [...prev];
      copy.splice(index + 1, 0, duplicate);
      return copy;
    });
  }, []);

  const updateCardFilters = useCallback((id: string, patch: Partial<CardFilterOptions>) => {
    setCards((prev) =>
      prev.map((card) =>
        card.id === id ? { ...card, filters: { ...card.filters, ...patch } } : card,
      ),
    );
  }, []);

  const renameCard = useCallback((id: string, label: string) => {
    setCards((prev) => prev.map((card) => (card.id === id ? { ...card, label } : card)));
  }, []);

  const clearAllCards = useCallback(() => {
    setCards([]);
  }, []);

  return {
    cards,
    addCardPair,
    removeCard,
    moveCard,
    reorderCards,
    duplicateCard,
    updateCardFilters,
    renameCard,
    clearAllCards,
  };
}
