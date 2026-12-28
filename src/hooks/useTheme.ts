import { useCallback, useState } from 'react';
import { withViewTransition } from '@/lib/viewTransition';

export type Theme = 'dark' | 'light';
const STORAGE_KEY = 'aritra-theme';

/** index.html applies the stored theme before first paint; this reads it back. */
function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const toggle = useCallback(() => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    withViewTransition('theme', () => {
      document.documentElement.dataset.theme = next;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', next === 'dark' ? '#07080a' : '#fbfbfa');
      setTheme(next);
    });
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice still applies for this visit.
    }
  }, []);

  return { theme, toggle };
}
