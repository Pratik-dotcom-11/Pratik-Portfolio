import {useRef} from 'react';
import {motion, useReducedMotion, useScroll, useTransform} from 'motion/react';

const PORTRAIT_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-12_at_12.48.31_PM_f7fc8430.jpeg';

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

  return (
    <div
      ref={stageRef}
      className="relative w-full flex items-center justify-center py-4 lg:py-2 select-none"
    >
      {/* Soft lavender & sky studio radial wash behind floating frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 48%, rgba(182,167,255,0.34), rgba(238,244,255,0.75) 48%, transparent 74%)',
        }}
      />

      {/* Lightweight geometric orbit rings (GPU-only, crisp light-theme sculpture accent) */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 460 460"
        fill="none"
        animate={prefersReducedMotion ? undefined : {rotate: 360}}
        transition={
          prefersReducedMotion
            ? undefined
            : {duration: 42, repeat: Infinity, ease: 'linear'}
        }
        className="pointer-events-none absolute w-[360px] sm:w-[430px] lg:w-[490px] aspect-square opacity-70 will-change-transform"
      >
        <circle
          cx="230"
          cy="230"
          r="214"
          stroke="url(#portraitOrbitGrad)"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle cx="444" cy="230" r="4" fill="#6455E8" fillOpacity="0.65" />
        <circle cx="16" cy="230" r="3" fill="#3478F6" fillOpacity="0.55" />
        <defs>
          <linearGradient id="portraitOrbitGrad" x1="0" y1="0" x2="460" y2="460" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6455E8" stopOpacity="0.32" />
            <stop offset="0.5" stopColor="#B6A7FF" stopOpacity="0.45" />
            <stop offset="1" stopColor="#3478F6" stopOpacity="0.28" />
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
        {/* Initial entrance pop-up transition */}
        <motion.div
          initial={prefersReducedMotion ? {opacity: 1} : {opacity: 0, scale: 0.88, y: 24}}
          animate={{opacity: 1, scale: 1, y: 0}}
          transition={{duration: 0.68, delay: 0.14, ease: [0.16, 1, 0.3, 1]}}
        >
          {/* Gentle continuous float */}
          <motion.div
            animate={prefersReducedMotion ? undefined : {y: [0, -9, 0]}}
            transition={
              prefersReducedMotion
                ? undefined
                : {duration: 6, repeat: Infinity, ease: 'easeInOut'}
            }
            className="relative group"
          >
            {/* Offset light editorial backing frames for layered gallery depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#B6A7FF]/45 bg-[#F0EEFF]/80 rotate-[2.5deg] transition-transform duration-500 group-hover:rotate-[1deg]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#3478F6]/20 bg-[#EEF4FF]/70 -rotate-[2deg] transition-transform duration-500 group-hover:-rotate-[0.8deg]"
            />

            {/* Precision editorial corner brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -left-2 h-5 w-5 border-t-2 border-l-2 border-[#6455E8]/75 rounded-tl-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -right-2 h-5 w-5 border-t-2 border-r-2 border-[#3478F6]/75 rounded-tr-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -left-2 h-5 w-5 border-b-2 border-l-2 border-[#3478F6]/75 rounded-bl-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 h-5 w-5 border-b-2 border-r-2 border-[#6455E8]/75 rounded-br-lg"
            />

            {/* Main Pure White gallery frame */}
            <div className="relative rounded-[26px] p-[2px] bg-gradient-to-br from-[#6455E8]/55 via-[#B6A7FF]/55 to-[#3478F6]/55 shadow-[0_28px_65px_-18px_rgba(21,23,44,0.16),0_12px_30px_-10px_rgba(100,85,232,0.18)]">
              <div className="rounded-[24px] bg-white p-2.5 sm:p-3">
                <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#EEF4FF]">
                  <img
                    src={PORTRAIT_SRC}
                    alt="Pratik Ghosh portrait"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Measured contrast scrim at bottom edge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15172C]/85 via-[#15172C]/15 to-transparent"
                  />

                  {/* Clean frame caption overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-sm sm:text-base font-semibold text-white leading-tight">
                        Pratik Ghosh
                      </p>
                      <p className="mt-0.5 text-[11px] sm:text-xs text-[#E7E9F1]">
                        CSE (AI &amp; ML) · JIS University
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[#EEF4FF] shrink-0">
                      Kolkata
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
