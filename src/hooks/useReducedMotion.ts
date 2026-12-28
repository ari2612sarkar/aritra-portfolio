import { useMedia } from '@/hooks/useMedia';

/** True when the user has asked for reduced motion. */
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
