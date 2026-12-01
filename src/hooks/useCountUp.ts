import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

/** Animates a number from 0 up to `target` (ease-out). Shows it instantly with reduced motion. */
export function useCountUp(target: number, durationMs: number): number {
  const [reduced] = useState(prefersReducedMotion);
  const [value, setValue] = useState(reduced ? target : 0);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const startedAt = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startedAt) / durationMs);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, reduced]);

  return reduced ? target : value;
}
