import { flushSync } from 'react-dom';

let settle: (() => void) | null = null;

/** App calls this once the new route has been committed and scrolled into place. */
export function routeSettled() {
  settle?.();
  settle = null;
}

/**
 * Runs a state change inside a native view transition, or directly where the
 * API is missing or the visitor prefers reduced motion.
 *
 * React Router commits navigations as React transitions, which flushSync cannot
 * force, so a route change waits for `routeSettled` instead. The timeout stops a
 * navigation that never commits from freezing the page.
 */
export function withViewTransition(kind: 'route' | 'theme', update: () => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof document.startViewTransition !== 'function') {
    update();
    return;
  }

  const root = document.documentElement;
  root.dataset.vt = kind;
  const transition = document.startViewTransition(() => {
    if (kind === 'theme') {
      flushSync(update);
      return undefined;
    }
    return new Promise<void>((resolve) => {
      const timeout = window.setTimeout(resolve, 600);
      settle = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      update();
    });
  });

  // A second navigation skips the first one, which rejects `ready`. That is expected.
  transition.ready.catch(() => undefined);
  transition.finished.catch(() => undefined).finally(() => {
    if (root.dataset.vt === kind) delete root.dataset.vt;
  });
}
