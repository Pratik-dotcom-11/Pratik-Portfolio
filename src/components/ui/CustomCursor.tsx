import {memo, useEffect, useRef, useState} from 'react';
import {motion, useMotionValue, useReducedMotion, useSpring} from 'motion/react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], [role="option"], input, textarea, [data-cursor="interactive"]';

/**
 * Refined desktop-only cursor follower ring.
 * Never replaces the native system cursor and automatically disables on touch devices
 * and when prefers-reduced-motion is enabled.
 */
export const CustomCursor = memo(function CustomCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  const visibleRef = useRef(false);
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ringX = useSpring(rawX, {stiffness: 360, damping: 30, mass: 0.45});
  const ringY = useSpring(rawY, {stiffness: 360, damping: 30, mass: 0.45});

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    let rafId: number | null = null;
    let latestX = -100;
    let latestY = -100;
    let latestTarget: Element | null = null;
    let latestIsMouse = false;

    const flushMove = () => {
      rafId = null;
      if (!latestIsMouse) {
        if (visibleRef.current) {
          visibleRef.current = false;
          setVisible(false);
        }
        return;
      }

      rawX.set(latestX);
      rawY.set(latestY);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      const isInteractive = Boolean(latestTarget?.closest(INTERACTIVE_SELECTOR));
      setInteractive((prev) => (prev === isInteractive ? prev : isInteractive));
    };

    const handleMove = (e: PointerEvent) => {
      latestIsMouse = e.pointerType === 'mouse';
      latestX = e.clientX;
      latestY = e.clientY;
      latestTarget = e.target as Element | null;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushMove);
      }
    };

    const handleDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        setPressed(true);
      } else {
        visibleRef.current = false;
        setVisible(false);
        setPressed(false);
      }
    };

    const handleUp = () => setPressed(false);

    const handleLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      visibleRef.current = false;
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener('pointermove', handleMove, {passive: true});
    window.addEventListener('pointerdown', handleDown, {passive: true});
    window.addEventListener('pointerup', handleUp, {passive: true});
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const scale = pressed ? 0.82 : interactive ? 1.55 : 1;

  return (
    <motion.div
      aria-hidden="true"
      style={{x: ringX, y: ringY}}
      className="pointer-events-none fixed top-0 left-0 z-[110] hidden lg:block will-change-transform"
    >
      <motion.div
        animate={{
          opacity: visible ? (interactive ? 0.85 : 0.45) : 0,
          scale,
        }}
        transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
        className={`-ml-4 -mt-4 h-8 w-8 rounded-full border transition-colors duration-200 ${
          interactive
            ? 'border-[#6455E8]/75 bg-[#6455E8]/8'
            : 'border-[#6455E8]/45 bg-transparent'
        }`}
      />
    </motion.div>
  );
});
