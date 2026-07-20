import { useEffect, useRef, useState } from 'react';

/**
 * Animates a numeric value counting up from its previous value to `target`
 * over `duration` ms, using requestAnimationFrame for smooth easing.
 */
export default function useCountUp(target = 0, duration = 800) {
  const [value, setValue] = useState(0);
  const prevTarget = useRef(0);
  const frame = useRef(null);

  useEffect(() => {
    const start = prevTarget.current;
    const change = target - start;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(start + change * eased));

      if (progress < 1) {
        frame.current = requestAnimationFrame(animate);
      } else {
        prevTarget.current = target;
      }
    };

    frame.current = requestAnimationFrame(animate);
    return () => frame.current && cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return value;
}
