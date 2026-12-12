export type DesignVariant = 1 | 2 | 3;

/**
 * Three design directions share one component tree and one API client.
 * The variant is chosen with ?design=2 / ?design=3 (direction 1 is the default).
 */
export function resolveDesignVariant(): DesignVariant {
  try {
    const value = new URLSearchParams(window.location.search).get('design');
    if (value === '2') return 2;
    if (value === '3') return 3;
  } catch {
    // no URL access: fall back to the default direction
  }
  return 1;
}

export const DESIGN_LABEL: Record<DesignVariant, string> = {
  1: 'editorial',
  2: 'compact',
  3: 'airy',
};
