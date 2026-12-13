import { useCallback, useEffect, useState } from 'react';
import type { SheetSettings } from '../types/sheet';
import { DEFAULT_SHEET_SETTINGS, loadSheetSettings, saveSheetSettings } from '../utils/storage';

export function useSheetSettings() {
  const [settings, setSettings] = useState<SheetSettings>(() => loadSheetSettings());

  useEffect(() => {
    saveSheetSettings(settings);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<SheetSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...patch,
      offset: patch.offset ? { ...prev.offset, ...patch.offset } : prev.offset,
    }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SHEET_SETTINGS);
  }, []);

  return {
    settings,
    updateSettings,
    resetSettings,
  };
}
