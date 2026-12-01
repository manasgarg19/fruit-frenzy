import type { CSSProperties } from 'react';

/** Type-safe way to pass CSS custom properties through a `style` prop. */
export function cssVars(vars: Readonly<Record<`--${string}`, string | number>>): CSSProperties {
  return vars as CSSProperties;
}
