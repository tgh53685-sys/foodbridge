import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export function useCountUp(target: number, durationMs = 700, enabled = true): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(reduced ? target : 0);
  const prevTargetRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    if (reduced) {
      setValue(target);
      prevTargetRef.current = target;
      return;
    }

    const startValue = Math.max(0, prevTargetRef.current);
    const safeTarget = Math.max(0, target);
    const diff = safeTarget - startValue;
    if (diff === 0) {
      setValue(safeTarget);
      return;
    }

    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.max(0, Math.round(startValue + diff * eased)));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevTargetRef.current = safeTarget;
        setValue(safeTarget);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs, reduced, enabled]);

  return reduced ? target : value;
}
