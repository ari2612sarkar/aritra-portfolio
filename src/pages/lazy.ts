/** Pages the home page does not need, each in its own file. */
export const loadProjectPage = () => import('@/pages/ProjectPage').then((page) => ({ default: page.ProjectPage }));
export const loadNotFoundPage = () => import('@/pages/NotFoundPage').then((page) => ({ default: page.NotFoundPage }));
