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
      {/* Subtle radial ambient glow behind floating frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 48%, rgba(120,87,255,0.22), rgba(0,217,255,0.10) 44%, transparent 72%)',
        }}
      />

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
        className="relative w-full max-w-[330px] sm:max-w-[380px] lg:max-w-[430px] will-change-transform"
      >
        {/* Initial entrance pop-up transition */}
        <motion.div
          initial={prefersReducedMotion ? {opacity: 1} : {opacity: 0, scale: 0.86, y: 26}}
          animate={{opacity: 1, scale: 1, y: 0}}
          transition={{duration: 0.68, delay: 0.14, ease: [0.16, 1, 0.3, 1]}}
        >
          {/* Gentle continuous float */}
          <motion.div
            animate={prefersReducedMotion ? undefined : {y: [0, -10, 0]}}
            transition={
              prefersReducedMotion
                ? undefined
                : {duration: 6, repeat: Infinity, ease: 'easeInOut'}
            }
            className="relative group"
          >
            {/* Offset architectural backing frame for depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#A78BFA]/20 bg-[#151326]/40 rotate-[2.5deg] transition-transform duration-500 group-hover:rotate-[1deg]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-[#00D9FF]/15 -rotate-[2deg] transition-transform duration-500 group-hover:-rotate-[0.8deg]"
            />

            {/* Precision corner brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -left-2 h-5 w-5 border-t-2 border-l-2 border-[#00D9FF]/80 rounded-tl-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -right-2 h-5 w-5 border-t-2 border-r-2 border-[#A78BFA]/80 rounded-tr-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -left-2 h-5 w-5 border-b-2 border-l-2 border-[#A78BFA]/80 rounded-bl-lg"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 h-5 w-5 border-b-2 border-r-2 border-[#00D9FF]/80 rounded-br-lg"
            />

            {/* Main gradient bezel frame */}
            <div className="relative rounded-[26px] p-[2px] bg-gradient-to-br from-[#7857FF]/80 via-[#A78BFA]/35 to-[#00D9FF]/75 shadow-[0_26px_70px_rgba(8,9,13,0.85),0_0_45px_rgba(120,87,255,0.22)]">
              <div className="rounded-[24px] bg-[#0C0B16] p-2.5 sm:p-3">
                <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#151326]">
                  <img
                    src={PORTRAIT_SRC}
                    alt="Pratik Ghosh portrait"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Subtle obsidian edge vignette for seamless dark integration */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090D]/75 via-transparent to-[#7857FF]/10"
                  />

                  {/* Clean frame caption overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-sm sm:text-base font-semibold text-[#F5F3FF] leading-tight">
                        Pratik Ghosh
                      </p>
                      <p className="mt-0.5 text-[11px] sm:text-xs font-mono text-[#C4BFE0]">
                        CSE (AI &amp; ML) · JIS University
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-[#00D9FF] shrink-0">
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
