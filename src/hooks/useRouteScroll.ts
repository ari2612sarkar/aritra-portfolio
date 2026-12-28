import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { routeSettled } from '@/lib/viewTransition';

const STORE = 'aritra-scroll';
const positions: Record<string, number> = (() => {
  // Only a reload or a return from another site should restore a position.
  // Typing the address again is a fresh visit and starts at the top.
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (entry?.type !== 'reload' && entry?.type !== 'back_forward') return {};
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
})();

/**
 * One owner for scroll position across routes.
 *  - Back and forward return to where the visitor was, so leaving a case study
 *    lands on the card they opened it from.
 *  - #section links scroll smoothly on the same page and jump on a new one.
 *  - Anything else starts at the top.
 */
export function useRouteScroll() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const current = useRef(key);
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        positions[current.current] = window.scrollY;
      });
    };
    const persist = () => {
      try {
        sessionStorage.setItem(STORE, JSON.stringify(positions));
      } catch {
        // Private browsing: positions simply last for this page load only.
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', persist);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', persist);
    };
  }, []);

  useLayoutEffect(() => {
    const firstLoad = previousPath.current === null;
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    current.current = key;

    const saved = positions[key];
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (navigationType === 'POP' && saved !== undefined) {
      window.scrollTo({ top: saved, behavior: 'instant' });
    } else if (target) {
      // 'auto' defers to the CSS, which is smooth unless reduced motion is on.
      target.scrollIntoView({ block: 'start', behavior: samePage ? 'auto' : 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: samePage ? 'auto' : 'instant' });
    }

    if (!samePage && !firstLoad) document.getElementById('main')?.focus({ preventScroll: true });
    routeSettled();
  }, [pathname, hash, key, navigationType]);
}
