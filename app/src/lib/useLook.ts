import { look, type Look } from '../theme';

/** The Kroton look. A hook so a future second theme (e.g. light) can switch without touching screens. */
export function useLook(): Look {
  return look;
}
