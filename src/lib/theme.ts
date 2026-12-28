import { useSyncExternalStore } from 'react';
import { withViewTransition } from '@/lib/viewTransition';

export type Theme = 'dark' | 'light';
const STORAGE_KEY = 'aritra-theme';

/** The browser's own bar matches the page ground. index.html repeats the light value. */
const BAR: Record<Theme, string> = { dark: '#000000', light: '#faf6ec' };

const listeners = new Set<() => void>();

/** index.html applies the stored theme before first paint; the attribute is the one source of truth. */
export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

/** Runs inside the theme change itself, so the 3D scenes are relit in the same frame as the page. */
export function onTheme(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function toggleTheme() {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
  withViewTransition('theme', () => {
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[next]);
    listeners.forEach((notify) => notify());
  });
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage can be blocked; the choice still applies for this visit.
  }
}

export const useTheme = () => useSyncExternalStore(onTheme, getTheme);
