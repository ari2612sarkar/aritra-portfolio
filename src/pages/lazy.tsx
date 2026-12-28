import { lazy, useState, type ComponentType } from 'react';

/**
 * A page in its own file. Once `load` has finished it renders at once, like any other
 * component. React's `lazy` alone would first show the fallback, and hold it for a third of a
 * second, even when the code is already here.
 */
function onDemand(fetchPage: () => Promise<ComponentType>) {
  let ready: ComponentType | undefined;
  const load = () => fetchPage().then((page) => (ready = page));
  const Later = lazy(() => load().then((page) => ({ default: page })));
  function Page() {
    // Chosen once per visit, so a page never remounts because its code arrived.
    const [Content] = useState<ComponentType>(() => ready ?? Later);
    return <Content />;
  }
  return Object.assign(Page, { load });
}

export const ProjectPage = onDemand(() => import('@/pages/ProjectPage').then((file) => file.ProjectPage));
export const NotFoundPage = onDemand(() => import('@/pages/NotFoundPage').then((file) => file.NotFoundPage));
