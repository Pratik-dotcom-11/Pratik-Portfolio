import {memo, useCallback, useEffect, useRef} from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

const PORTRAIT_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-12_at_12.48.31_PM_f7fc8430.jpeg';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

interface HeroPortraitProps {
  ready?: boolean;
}

export const HeroPortrait = memo(function HeroPortrait({
  ready = true,
}: HeroPortraitProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(stageRef, {once: false, margin: '150px 0px'});

  // GPU-composited pointer physics (desktop hover only, zero React re-renders)
  const rawHover = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlowX = useMotionValue(0);
  const rawGlowY = useMotionValue(0);

  const hoverSpring = useSpring(rawHover, {stiffness: 190, damping: 24});
  const tiltX = useSpring(rawRotateX, {stiffness: 150, damping: 24});
  const tiltY = useSpring(rawRotateY, {stiffness: 150, damping: 24});
  const glowX = useSpring(rawGlowX, {stiffness: 130, damping: 22});
  const glowY = useSpring(rawGlowY, {stiffness: 130, damping: 22});

  const hoverScaleGlow = useTransform(hoverSpring, [0, 1], [0.92, 1.08]);
  const hoverVignetteBoost = useTransform(hoverSpring, [0, 1], [0, 0.48]);
  const hoverSheenOpacity = useTransform(hoverSpring, [0, 1], [0, 0.85]);
  const sheenTranslateX = useTransform(rawGlowX, [-80, 80], ['-18%', '18%']);

  useEffect(() => {
    const invalidateRect = () => {
      rectRef.current = null;
    };
    window.addEventListener('scroll', invalidateRect, {passive: true});
    window.addEventListener('resize', invalidateRect, {passive: true});
    return () => {
      window.removeEventListener('scroll', invalidateRect);
      window.removeEventListener('resize', invalidateRect);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      rectRef.current = e.currentTarget.getBoundingClientRect();
      rawHover.set(1);
    },
    [prefersReducedMotion, rawHover]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      pointerPosRef.current = {x: e.clientX, y: e.clientY};
      if (rafRef.current !== null) return;

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const el = stageRef.current;
        if (!el) return;
        const rect = rectRef.current || el.getBoundingClientRect();
        rectRef.current = rect;
        const px = (pointerPosRef.current.x - rect.left) / rect.width - 0.5;
        const py = (pointerPosRef.current.y - rect.top) / rect.height - 0.5;
        rawHover.set(1);
        rawRotateY.set(px * 6);
        rawRotateX.set(-py * 6);
        rawGlowX.set(px * 72);
        rawGlowY.set(py * 72);
      });
    },
    [prefersReducedMotion, rawGlowX, rawGlowY, rawHover, rawRotateX, rawRotateY]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') return;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      rectRef.current = null;
      rawHover.set(0);
      rawRotateX.set(0);
      rawRotateY.set(0);
      rawGlowX.set(0);
      rawGlowY.set(0);
    },
    [rawGlowX, rawGlowY, rawHover, rawRotateX, rawRotateY]
  );

  const pauseClass = !isInView || !ready || prefersReducedMotion ? 'anim-paused' : '';

  return (
    <div
      ref={stageRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full flex items-center justify-center py-8 sm:py-12 lg:py-2 select-none ${pauseClass}`}
      style={{perspective: 1100}}
    >
      {/* Layer 1: Base breathing studio ambient glow (desktop only, pure CSS GPU loop) */}
      <div
        aria-hidden="true"
        className="hero-glow-breathe pointer-events-none hidden lg:block absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 48% 46%, rgba(182,167,255,0.44), rgba(214,51,108,0.18) 40%, rgba(254,235,200,0.44) 60%, transparent 78%)',
            'radial-gradient(circle at 68% 26%, rgba(253,224,152,0.54), transparent 54%)',
            'radial-gradient(circle at 26% 74%, rgba(182,167,255,0.40), rgba(253,215,229,0.30) 38%, transparent 66%)',
          ].join(', '),
        }}
      />

      {/* Layer 1B: Hover-reactive cursor-tracking radiant bloom (desktop only) */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            opacity: hoverSpring,
            scale: hoverScaleGlow,
            x: glowX,
            y: glowY,
          }}
          className="pointer-events-none hidden lg:block absolute w-[390px] sm:w-[460px] lg:w-[520px] aspect-square"
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              backgroundImage: [
                'radial-gradient(circle at 50% 48%, rgba(214,51,108,0.28) 0%, rgba(100,85,232,0.22) 34%, rgba(253,224,152,0.34) 56%, transparent 74%)',
                'radial-gradient(circle at 38% 36%, rgba(255,245,220,0.55), transparent 46%)',
              ].join(', '),
            }}
          />
        </motion.div>
      )}

      {/* Layer 2: Soft rotating dual orbital rings (pure CSS GPU transform) */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 480 480"
        fill="none"
        initial={prefersReducedMotion ? {opacity: 0.8} : {opacity: 0, scale: 0.9}}
        animate={ready ? {opacity: 0.8, scale: 1} : {opacity: 0, scale: 0.9}}
        transition={{duration: 0.82, delay: 0.24, ease: EASE_EDITORIAL}}
        className="hero-orbit-spin pointer-events-none absolute w-[min(340px,calc(100vw-1rem))] sm:w-[465px] lg:w-[500px] aspect-square"
      >
        <circle
          cx="240"
          cy="240"
          r="224"
          stroke="url(#portraitOrbitOuter)"
          strokeWidth="1.25"
          strokeDasharray="6 10"
        />
        <circle
          cx="240"
          cy="240"
          r="198"
          stroke="url(#portraitOrbitInner)"
          strokeWidth="0.95"
          strokeDasharray="2 12"
        />
        <circle cx="464" cy="240" r="4.5" fill="#6455E8" fillOpacity="0.75" />
        <circle cx="16" cy="240" r="3.5" fill="#D6336C" fillOpacity="0.75" />
        <circle cx="240" cy="16" r="3.2" fill="#D97706" fillOpacity="0.7" />
        <circle cx="240" cy="464" r="3" fill="#059669" fillOpacity="0.65" />
        <defs>
          <linearGradient
            id="portraitOrbitOuter"
            x1="0"
            y1="0"
            x2="480"
            y2="480"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#6455E8" stopOpacity="0.44" />
            <stop offset="0.5" stopColor="#D6336C" stopOpacity="0.46" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0.40" />
          </linearGradient>
          <linearGradient
            id="portraitOrbitInner"
            x1="480"
            y1="0"
            x2="0"
            y2="480"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#D6336C" stopOpacity="0.30" />
            <stop offset="0.5" stopColor="#059669" stopOpacity="0.28" />
            <stop offset="1" stopColor="#6455E8" stopOpacity="0.32" />
          </linearGradient>
        </defs>
      </motion.svg>

      {/* Portrait container */}
      <div className="relative w-full max-w-[330px] sm:max-w-[385px] lg:max-w-[420px]">
        {/* Smooth entrance mask-reveal + interactive desktop tilt */}
        <motion.div
          initial={
            prefersReducedMotion
              ? {opacity: 1}
              : {opacity: 0, scale: 0.92, y: 24, clipPath: 'inset(10% 0% 0% 0% round 28px)'}
          }
          animate={
            ready
              ? {opacity: 1, scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 28px)'}
              : {opacity: 0, scale: 0.92, y: 24, clipPath: 'inset(10% 0% 0% 0% round 28px)'}
          }
          transition={{duration: 0.78, delay: 0.24, ease: EASE_EDITORIAL}}
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: 'preserve-3d',
                }
          }
        >
          {/* Gentle continuous float (pure CSS GPU transform) */}
          <div className="hero-portrait-float relative group">
            {/* Outer frame shadow halo for atmospheric perimeter depth (desktop only) */}
            <div
              aria-hidden="true"
              className="hero-glow-breathe pointer-events-none hidden lg:block absolute -inset-5 sm:-inset-6 rounded-[40px]"
              style={{
                animationDelay: '-2.2s',
                backgroundImage:
                  'radial-gradient(ellipse at 50% 50%, rgba(214,51,108,0.16) 28%, rgba(100,85,232,0.18) 54%, rgba(23,22,38,0.08) 76%, transparent 92%)',
              }}
            />

            {/* Hover-intensified luminous ring behind the gallery bezel (desktop) */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                style={{opacity: hoverSpring}}
                className="pointer-events-none hidden lg:block absolute -inset-2 rounded-[32px]"
              >
                <div
                  className="h-full w-full rounded-[32px]"
                  style={{
                    boxShadow:
                      '0 0 42px 4px rgba(214,51,108,0.24), 0 0 68px 8px rgba(100,85,232,0.22), 0 0 28px 2px rgba(245,158,11,0.18)',
                  }}
                />
              </motion.div>
            )}

            {/* Staggered fan-out backing plates */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#B6A7FF]/60 bg-[#F1EEFF]/88 shadow-[0_14px_30px_-12px_rgba(100,85,232,0.20)] rotate-[2.6deg] transition-transform duration-500 group-hover:rotate-[1deg]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#D6336C]/28 bg-[#FDF0F5]/88 shadow-[0_14px_30px_-12px_rgba(214,51,108,0.18)] -rotate-[2.1deg] transition-transform duration-500 group-hover:-rotate-[0.8deg]"
            />

            {/* Precision corner brackets */}
            <div aria-hidden="true" className="pointer-events-none">
              <span className="absolute -top-2 -left-2 h-5 w-5 border-t-2 border-l-2 border-[#6455E8]/85 rounded-tl-lg" />
              <span className="absolute -top-2 -right-2 h-5 w-5 border-t-2 border-r-2 border-[#D6336C]/85 rounded-tr-lg" />
              <span className="absolute -bottom-2 -left-2 h-5 w-5 border-b-2 border-l-2 border-[#D97706]/85 rounded-bl-lg" />
              <span className="absolute -bottom-2 -right-2 h-5 w-5 border-b-2 border-r-2 border-[#059669]/85 rounded-br-lg" />
            </div>

            {/* Main Pure White gallery frame with luminous multi-color bezel */}
            <div className="relative rounded-[26px] p-[2.5px] bg-gradient-to-br from-[#6455E8]/70 via-[#D6336C]/60 to-[#F59E0B]/65 shadow-[0_2px_6px_rgba(23,22,38,0.08),0_22px_48px_-12px_rgba(23,22,38,0.22)]">
              <div className="rounded-[24px] bg-white p-2.5 sm:p-3 shadow-stage-inset">
                <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#171626] shadow-[0_8px_24px_rgba(23,22,38,0.20)]">
                  {/* Smooth scale-settle portrait entrance */}
                  <img
                    src={PORTRAIT_SRC}
                    alt="Pratik Ghosh portrait"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />

                  {/* Static multi-layer photographic vignette & warm studio rim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage: [
                        'radial-gradient(ellipse 76% 74% at 52% 38%, transparent 34%, rgba(23,22,38,0.20) 62%, rgba(23,22,38,0.46) 84%, rgba(23,22,38,0.74) 100%)',
                        'radial-gradient(circle at 18% 18%, rgba(253,230,138,0.20), transparent 46%)',
                        'radial-gradient(circle at 84% 78%, rgba(214,51,108,0.16), transparent 52%)',
                      ].join(', '),
                    }}
                  />

                  {/* Hover-reactive aperture vignette tightening (desktop) */}
                  {!prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      style={{opacity: hoverVignetteBoost}}
                      className="pointer-events-none hidden lg:block absolute inset-0"
                    >
                      <div
                        className="h-full w-full"
                        style={{
                          backgroundImage:
                            'radial-gradient(ellipse 68% 66% at 52% 36%, transparent 38%, rgba(23,22,38,0.32) 76%, rgba(23,22,38,0.68) 100%)',
                        }}
                      />
                    </motion.div>
                  )}

                  {/* Interactive Hover Specular Light Sweep across the portrait glass (desktop) */}
                  {!prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      style={{
                        opacity: hoverSheenOpacity,
                        x: sheenTranslateX,
                      }}
                      className="pointer-events-none hidden lg:block absolute -inset-8"
                    >
                      <div
                        className="h-full w-full"
                        style={{
                          backgroundImage:
                            'linear-gradient(125deg, transparent 32%, rgba(255,248,235,0.24) 49%, rgba(182,167,255,0.14) 55%, transparent 70%)',
                        }}
                      />
                    </motion.div>
                  )}

                  {/* Measured bottom contrast scrim for caption legibility */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171626]/90 via-[#171626]/28 to-transparent"
                  />

                  {/* Clean frame caption overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-sm sm:text-base font-semibold text-white leading-tight">
                        Pratik Ghosh
                      </p>
                      <p className="mt-0.5 text-[11px] sm:text-xs text-[#F1EEFF]">
                        CSE (CORE) · JIS University
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[#FDE68A] shrink-0">
                      Kolkata
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
});
