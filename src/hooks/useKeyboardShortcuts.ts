import { RefObject, useEffect } from 'react';

export function useKeyboardShortcuts(
  globalSearchRef: RefObject<HTMLInputElement>,
  onEscape: () => void
) {
  // Atajo "/" para búsqueda global
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName;
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag || '')) {
        e.preventDefault();
        globalSearchRef.current?.focus();
      } else if (e.key === 'Escape') {
        onEscape();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
