import {useEffect, useRef, useState, type ReactNode} from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {EASE_EDITORIAL, VIEWPORT_ONCE} from '../../lib/motion';

interface MaskHeadingProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** When false, animates immediately based on `active` instead of viewport scroll */
  inView?: boolean;
  active?: boolean;
}

/**
 * Reveals headlines cleanly from behind an invisible mask boundary
 * with vertical breathing room so cursive ascenders/descenders never clip.
 * Observes the static outer wrapper so transformed text never misses intersection.
 */
export function MaskHeading({
  children,
  className = '',
  delay = 0,
  inView = true,
  active = true,
}: MaskHeadingProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isInViewport = useInView(containerRef, {once: true, amount: 'some'});

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const shouldReveal = inView ? isInViewport : active;

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden py-2 -my-2 pr-1 -mr-1 ${className}`}
    >
      <motion.div
        initial={{y: '100%', opacity: 0}}
        animate={shouldReveal ? {y: '0%', opacity: 1} : {y: '100%', opacity: 0}}
        transition={{duration: 0.72, delay, ease: EASE_EDITORIAL}}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ClipRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  inView?: boolean;
  active?: boolean;
}

/**
 * Smooth clip-path curtain reveal for photography and framed visual stages.
 */
export function ClipReveal({
  children,
  className = '',
  delay = 0,
  inView = true,
  active = true,
}: ClipRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{clipPath: 'inset(10% 0% 0% 0% round 22px)', opacity: 0, scale: 0.97}}
      {...(inView
        ? {
            whileInView: {clipPath: 'inset(0% 0% 0% 0% round 22px)', opacity: 1, scale: 1},
            viewport: VIEWPORT_ONCE,
          }
        : {
            animate: active
              ? {clipPath: 'inset(0% 0% 0% 0% round 22px)', opacity: 1, scale: 1}
              : {clipPath: 'inset(10% 0% 0% 0% round 22px)', opacity: 0, scale: 0.97},
          })}
      transition={{duration: 0.78, delay, ease: EASE_EDITORIAL}}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface MagneticWrapProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle desktop-only magnetic attraction on primary CTAs (fine mouse pointers only).
 * Automatically renders a plain wrapper on coarse/touch viewports so touch taps never shift.
 */
export function MagneticWrap({
  children,
  className = 'inline-flex',
  strength = 0.22,
}: MagneticWrapProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, {stiffness: 260, damping: 20, mass: 0.5});
  const y = useSpring(rawY, {stiffness: 260, damping: 20, mass: 0.5});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (prefersReducedMotion || !finePointer) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-10, Math.min(10, offsetX * strength)));
    rawY.set(Math.max(-8, Math.min(8, offsetY * strength)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{x, y}}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
