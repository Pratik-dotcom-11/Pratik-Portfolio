import {useRef} from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

const PORTRAIT_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-12_at_12.48.31_PM_f7fc8430.jpeg';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function HeroPortrait() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const {scrollYProgress} = useScroll({
    target: stageRef,
    offset: ['start 12%', 'end start'],
  });

  const scrollOpacity = useTransform(scrollYProgress, [0, 0.28, 0.78, 1], [1, 1, 0.4, 0]);
  const scrollScale = useTransform(scrollYProgress, [0, 0.25, 0.85, 1], [1, 1.03, 0.92, 0.85]);
  const scrollY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  // Subtle GPU-composited cursor tilt on desktop pointer hover (zero React state updates)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const tiltX = useSpring(rawRotateX, {stiffness: 140, damping: 24});
  const tiltY = useSpring(rawRotateY, {stiffness: 140, damping: 24});

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(px * 5);
    rawRotateX.set(-py * 5);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full flex items-center justify-center py-4 lg:py-2 select-none"
      style={{perspective: 1100}}
    >
      {/* Layer 1: Rich multi-color breathing studio glow (lavender, coral rose, golden amber — zero blue) */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? {opacity: 1} : {opacity: 0, scale: 0.9}}
        animate={
          prefersReducedMotion
            ? {opacity: 1}
            : {opacity: [0.85, 1, 0.85], scale: [1, 1.035, 1]}
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                opacity: {duration: 7, repeat: Infinity, ease: 'easeInOut'},
                scale: {duration: 7, repeat: Infinity, ease: 'easeInOut'},
              }
        }
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 48% 46%, rgba(182,167,255,0.42), rgba(214,51,108,0.16) 40%, rgba(254,235,200,0.42) 60%, transparent 78%)',
            'radial-gradient(circle at 68% 26%, rgba(253,224,152,0.52), transparent 54%)',
            'radial-gradient(circle at 26% 74%, rgba(182,167,255,0.38), rgba(253,215,229,0.28) 38%, transparent 66%)',
          ].join(', '),
        }}
      />

      {/* Layer 2: Soft counter-rotating dual orbital rings */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 480 480"
        fill="none"
        initial={prefersReducedMotion ? {opacity: 0.78} : {opacity: 0, scale: 0.92}}
        animate={
          prefersReducedMotion
            ? {opacity: 0.78}
            : {opacity: 0.82, scale: 1, rotate: 360}
        }
        transition={
          prefersReducedMotion
            ? {duration: 0.6}
            : {
                opacity: {duration: 0.8, delay: 0.06, ease: EASE_EDITORIAL},
                scale: {duration: 0.9, delay: 0.06, ease: EASE_EDITORIAL},
                rotate: {duration: 46, repeat: Infinity, ease: 'linear'},
              }
        }
        className="pointer-events-none absolute w-[360px] sm:w-[440px] lg:w-[500px] aspect-square will-change-transform"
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
          strokeWidth="0.9"
          strokeDasharray="2 12"
        />
        <circle cx="464" cy="240" r="4.5" fill="#6455E8" fillOpacity="0.72" />
        <circle cx="16" cy="240" r="3.5" fill="#D6336C" fillOpacity="0.72" />
        <circle cx="240" cy="16" r="3.2" fill="#D97706" fillOpacity="0.68" />
        <circle cx="240" cy="464" r="3" fill="#059669" fillOpacity="0.62" />
        <defs>
          <linearGradient id="portraitOrbitOuter" x1="0" y1="0" x2="480" y2="480" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6455E8" stopOpacity="0.42" />
            <stop offset="0.5" stopColor="#D6336C" stopOpacity="0.44" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0.38" />
          </linearGradient>
          <linearGradient id="portraitOrbitInner" x1="480" y1="0" x2="0" y2="480" gradientUnits="userSpaceOnUse">
            <stop stopColor="#D6336C" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#059669" stopOpacity="0.25" />
            <stop offset="1" stopColor="#6455E8" stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </motion.svg>

      {/* Scroll-driven pop-up & fade-out layer */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                opacity: scrollOpacity,
                scale: scrollScale,
                y: scrollY,
              }
        }
        className="relative w-full max-w-[330px] sm:max-w-[380px] lg:max-w-[420px] will-change-transform"
      >
        {/* Smooth entrance pop-up transition + interactive desktop tilt */}
        <motion.div
          initial={prefersReducedMotion ? {opacity: 1} : {opacity: 0, scale: 0.9, y: 26}}
          animate={{opacity: 1, scale: 1, y: 0}}
          transition={{duration: 0.78, delay: 0.12, ease: EASE_EDITORIAL}}
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: 'preserve-3d',
                }
          }
          className="will-change-transform"
        >
          {/* Gentle continuous float */}
          <motion.div
            animate={prefersReducedMotion ? undefined : {y: [0, -9, 0]}}
            transition={
              prefersReducedMotion
                ? undefined
                : {duration: 6.2, repeat: Infinity, ease: 'easeInOut'}
            }
            className="relative group"
          >
            {/* Staggered fan-out backing plates with ambient shadows */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? undefined : {opacity: 0, rotate: 0, scale: 0.94}}
              animate={prefersReducedMotion ? undefined : {opacity: 1, rotate: 2.6, scale: 1}}
              transition={{duration: 0.72, delay: 0.2, ease: EASE_EDITORIAL}}
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#B6A7FF]/60 bg-[#F1EEFF]/88 shadow-[0_18px_42px_-12px_rgba(100,85,232,0.22)] transition-transform duration-500 group-hover:rotate-[1deg]"
            />
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? undefined : {opacity: 0, rotate: 0, scale: 0.94}}
              animate={prefersReducedMotion ? undefined : {opacity: 1, rotate: -2.1, scale: 1}}
              transition={{duration: 0.72, delay: 0.25, ease: EASE_EDITORIAL}}
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#D6336C]/28 bg-[#FDF0F5]/88 shadow-[0_18px_42px_-12px_rgba(214,51,108,0.20)] transition-transform duration-500 group-hover:-rotate-[0.8deg]"
            />

            {/* Precision corner brackets */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? undefined : {opacity: 0, scale: 0.96}}
              animate={prefersReducedMotion ? undefined : {opacity: 1, scale: 1}}
              transition={{duration: 0.55, delay: 0.34, ease: EASE_EDITORIAL}}
              className="pointer-events-none"
            >
              <span className="absolute -top-2 -left-2 h-5 w-5 border-t-2 border-l-2 border-[#6455E8]/85 rounded-tl-lg" />
              <span className="absolute -top-2 -right-2 h-5 w-5 border-t-2 border-r-2 border-[#D6336C]/85 rounded-tr-lg" />
              <span className="absolute -bottom-2 -left-2 h-5 w-5 border-b-2 border-l-2 border-[#D97706]/85 rounded-bl-lg" />
              <span className="absolute -bottom-2 -right-2 h-5 w-5 border-b-2 border-r-2 border-[#059669]/85 rounded-br-lg" />
            </motion.div>

            {/* Main Pure White gallery frame with luminous multi-color bezel & 3-layer studio shadow */}
            <div className="relative rounded-[26px] p-[2.5px] bg-gradient-to-br from-[#6455E8]/70 via-[#D6336C]/60 to-[#F59E0B]/65 shadow-[0_2px_6px_rgba(23,22,38,0.08),0_22px_48px_-12px_rgba(23,22,38,0.24),0_42px_90px_-20px_rgba(214,51,108,0.22)]">
              <div className="rounded-[24px] bg-white p-2.5 sm:p-3 shadow-stage-inset">
                <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#171626] shadow-[0_8px_24px_rgba(23,22,38,0.22)]">
                  {/* Smooth scale-settle portrait entrance */}
                  <motion.img
                    src={PORTRAIT_SRC}
                    alt="Pratik Ghosh portrait"
                    loading="eager"
                    decoding="async"
                    initial={prefersReducedMotion ? undefined : {scale: 1.08, opacity: 0}}
                    animate={prefersReducedMotion ? undefined : {scale: 1, opacity: 1}}
                    transition={{duration: 0.92, delay: 0.18, ease: EASE_EDITORIAL}}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035] will-change-transform"
                  />

                  {/* Vignette Layer 1: Primary elliptical photographic corner darkening */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        'radial-gradient(ellipse 76% 74% at 52% 38%, transparent 36%, rgba(23,22,38,0.16) 64%, rgba(23,22,38,0.40) 84%, rgba(23,22,38,0.68) 100%)',
                    }}
                  />

                  {/* Vignette Layer 2: Warm golden rim glow + recessed inner vignette frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 18% 18%, rgba(253,230,138,0.18), transparent 46%), radial-gradient(circle at 84% 78%, rgba(214,51,108,0.14), transparent 52%)',
                      boxShadow:
                        'inset 0 0 38px rgba(23,22,38,0.34), inset 0 1px 0 rgba(255,255,255,0.22)',
                    }}
                  />

                  {/* Vignette Layer 3: Measured bottom contrast scrim for caption legibility */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171626]/90 via-[#171626]/28 to-transparent"
                  />

                  {/* Clean frame caption overlay */}
                  <motion.div
                    initial={prefersReducedMotion ? undefined : {opacity: 0, y: 8}}
                    animate={prefersReducedMotion ? undefined : {opacity: 1, y: 0}}
                    transition={{duration: 0.52, delay: 0.36, ease: EASE_EDITORIAL}}
                    className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-3"
                  >
                    <div>
                      <p className="font-display text-sm sm:text-base font-semibold text-white leading-tight">
                        Pratik Ghosh
                      </p>
                      <p className="mt-0.5 text-[11px] sm:text-xs text-[#F1EEFF]">
                        CSE (AI &amp; ML) · JIS University
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[#FDE68A] shrink-0">
                      Kolkata
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
