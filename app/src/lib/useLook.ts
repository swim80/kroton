import { useStore } from '../store/useStore';
import { looks, type Look } from '../theme';

/** The current design look (A subtle / B bolder). */
export function useLook(): Look {
  return looks[useStore((s) => s.look)];
}
