import type { RefObject } from 'react';
import { useScroll } from 'framer-motion';

type Offset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

/**
 * How far an element has scrolled between two points, from 0 to 1.
 *
 * Motion can hand such values to a native scroll timeline, but it keeps every
 * element it has done that for in a permanent cache. Each return to the home page
 * then held on to the whole previous copy of it, so that route is switched off.
 */
export function useSectionProgress(target: RefObject<HTMLElement | null>, offset: Offset) {
  const { scrollYProgress } = useScroll({ target, offset });
  scrollYProgress.accelerate = undefined;
  return scrollYProgress;
}
