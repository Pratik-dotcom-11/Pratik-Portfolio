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
      {/* Warm multi-color studio aura (lavender, blush rose, amber peach — zero blue) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 46% 45%, rgba(182,167,255,0.34), rgba(253,215,229,0.52) 44%, rgba(254,235,200,0.36) 62%, transparent 76%)',
        }}
      />

      {/* Lightweight geometric orbit ring with Indigo, Coral Rose, and Emerald accents */}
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
        className="pointer-events-none absolute w-[360px] sm:w-[430px] lg:w-[490px] aspect-square opacity-75 will-change-transform"
      >
        <circle
          cx="230"
          cy="230"
          r="214"
          stroke="url(#portraitOrbitWarmGrad)"
          strokeWidth="1.2"
          strokeDasharray="6 10"
        />
        <circle cx="444" cy="230" r="4.5" fill="#6455E8" fillOpacity="0.7" />
        <circle cx="16" cy="230" r="3.5" fill="#D6336C" fillOpacity="0.68" />
        <circle cx="230" cy="16" r="3" fill="#D97706" fillOpacity="0.65" />
        <defs>
          <linearGradient id="portraitOrbitWarmGrad" x1="0" y1="0" x2="460" y2="460" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6455E8" stopOpacity="0.38" />
            <stop offset="0.5" stopColor="#D6336C" stopOpacity="0.42" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0.34" />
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
            {/* Offset multi-color backing frames with soft studio drop shadows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#B6A7FF]/55 bg-[#F1EEFF]/85 rotate-[2.5deg] shadow-[0_18px_40px_-14px_rgba(100,85,232,0.18)] transition-transform duration-500 group-hover:rotate-[1deg]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#D6336C]/25 bg-[#FDF0F5]/85 -rotate-[2deg] shadow-[0_18px_40px_-14px_rgba(214,51,108,0.16)] transition-transform duration-500 group-hover:-rotate-[0.8deg]"
            />

            {/* Precision corner brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -left-2 h-5 w-5 border-t-2 border-l-2 border-[#6455E8]/80 rounded-tl-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -right-2 h-5 w-5 border-t-2 border-r-2 border-[#D6336C]/80 rounded-tr-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -left-2 h-5 w-5 border-b-2 border-l-2 border-[#D97706]/80 rounded-bl-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 h-5 w-5 border-b-2 border-r-2 border-[#059669]/80 rounded-br-lg"
            />

            {/* Main Pure White gallery frame with refined multi-layer studio shadow */}
            <div className="relative rounded-[26px] p-[2.5px] bg-gradient-to-br from-[#6455E8]/65 via-[#D6336C]/55 to-[#F59E0B]/60 shadow-[0_2px_6px_rgba(23,22,38,0.08),0_20px_42px_-12px_rgba(23,22,38,0.22),0_36px_80px_-18px_rgba(214,51,108,0.20)]">
              <div className="rounded-[24px] bg-white p-2.5 sm:p-3 shadow-stage-inset">
                <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#FDF0F5] shadow-[0_6px_18px_rgba(23,22,38,0.16)]">
                  <img
                    src={PORTRAIT_SRC}
                    alt="Pratik Ghosh portrait"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Deep photographic vignette + edge contrast scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 vignette-media"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171626]/88 via-[#171626]/20 to-transparent"
                  />

                  {/* Clean frame caption overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-3">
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
