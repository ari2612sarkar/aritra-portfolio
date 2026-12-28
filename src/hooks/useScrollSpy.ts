import { useEffect, useState } from 'react';

/**
 * Id of the section crossing a line 35% down the viewport, or '' when none is.
 * An observer rather than a scroll listener, so scrolling does no layout reads.
 * `routeKey` re-attaches it when a route change replaces the sections.
 */
export function useScrollSpy(ids: readonly string[], routeKey: string): string {
  const [active, setActive] = useState('');

  useEffect(() => {
    setActive('');
    const crossing = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) crossing.add(e.target.id);
          else crossing.delete(e.target.id);
        }
        setActive(ids.filter((id) => crossing.has(id)).at(-1) ?? '');
      },
      { rootMargin: '-35% 0px -64% 0px' },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids, routeKey]);

  return active;
}
