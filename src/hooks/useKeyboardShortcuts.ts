import { useEffect } from 'react';

interface ShortcutHandlers {
  onSelectFront?: () => void;
  onSelectBack?: () => void;
  onCapture?: () => void;
  onPrint?: () => void;
}

/**
 * Binds fast keyboard shortcuts for cyber cafe operators.
 * Ignores keystrokes inside inputs, textareas, or selects.
 */
export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'p') {
        if (handlers.onPrint) {
          event.preventDefault();
          handlers.onPrint();
        }
        return;
      }

      if (isTyping) return;

      if (event.key === '1') {
        handlers.onSelectFront?.();
      } else if (event.key === '2') {
        handlers.onSelectBack?.();
      } else if (event.key === 'Enter' && !event.shiftKey) {
        handlers.onCapture?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers]);
}
