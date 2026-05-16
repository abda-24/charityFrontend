import { useEffect, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Reveals `text` character-by-character. Respects prefers-reduced-motion
 * (instantly reveals full text). When `enabled` is false, the full text is
 * returned immediately. Designed for streaming-style assistant replies.
 *
 * State is "adjusted on prop change" during render (the documented React
 * pattern for derived-from-props state) so the animation effect itself only
 * calls setState from inside the rAF callback, not synchronously.
 *
 * @param {string} text
 * @param {{ enabled?: boolean, speed?: number, startDelay?: number }} [opts]
 *   speed = ms between characters. startDelay = ms before first char appears.
 * @returns {{ displayed: string, done: boolean }}
 */
export const useTypewriter = (text, opts = {}) => {
  const { enabled = true, speed = 14, startDelay = 80 } = opts;
  const safeText = text ?? '';

  // Resolved once on first render (mount). Reduced-motion changes mid-session
  // are vanishingly rare and not worth subscribing to a MediaQueryList for.
  const [reduced] = useState(prefersReducedMotion);
  const shouldAnimate = enabled && !reduced && safeText.length > 0;

  const [displayed, setDisplayed] = useState(() => (shouldAnimate ? '' : safeText));
  const [done, setDone] = useState(() => !shouldAnimate);

  // Adjust state when the inputs change. Doing this during render (rather
  // than in an effect) avoids the cascading-render warning and matches
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const [prevSig, setPrevSig] = useState({ text: safeText, shouldAnimate });
  if (prevSig.text !== safeText || prevSig.shouldAnimate !== shouldAnimate) {
    setPrevSig({ text: safeText, shouldAnimate });
    setDisplayed(shouldAnimate ? '' : safeText);
    setDone(!shouldAnimate);
  }

  // Animation loop. setState is only called from rAF / timer callbacks, so
  // the lint rule against synchronous effect-body setState is satisfied.
  useEffect(() => {
    if (!shouldAnimate) return undefined;

    let rafId = null;
    let timeoutId = null;
    let i = 0;
    let last = 0;
    const total = safeText.length;

    const tick = (now) => {
      if (!last) last = now;
      const elapsed = now - last;
      const charsToAdd = Math.max(1, Math.floor(elapsed / speed));
      i = Math.min(total, i + charsToAdd);
      last = now;
      setDisplayed(safeText.slice(0, i));
      if (i < total) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDone(true);
      }
    };

    timeoutId = setTimeout(() => {
      rafId = requestAnimationFrame(tick);
    }, startDelay);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [safeText, shouldAnimate, speed, startDelay]);

  return { displayed, done };
};
