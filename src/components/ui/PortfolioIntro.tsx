import {memo, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';

const INTRO_SESSION_KEY = 'pratik_portfolio_intro_seen_v2';
const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

const SUBTLE_PARTICLES = [
  {id: 'p1', left: '24%', top: '30%', size: 4, color: '#6455E8', dx: 14, dy: -20, delay: 0.16},
  {id: 'p2', left: '74%', top: '28%', size: 3.5, color: '#3478F6', dx: -16, dy: -16, delay: 0.28},
  {id: 'p3', left: '32%', top: '70%', size: 3, color: '#B6A7FF', dx: 12, dy: -22, delay: 0.36},
  {id: 'p4', left: '68%', top: '68%', size: 4, color: '#6455E8', dx: -14, dy: -18, delay: 0.24},
  {id: 'p5', left: '48%', top: '20%', size: 3, color: '#3478F6', dx: 10, dy: -14, delay: 0.44},
  {id: 'p6', left: '56%', top: '78%', size: 3.5, color: '#B6A7FF', dx: -12, dy: -20, delay: 0.4},
];

const NAME_CHARS = Array.from('PRATIK GHOSH');

interface PortfolioIntroProps {
  /** Override session persistence when testing or manually replaying */
  forceShow?: boolean;
  /** Fired right as the intro begins its smooth fade-out so homepage elements cascade in */
  onExitStart?: () => void;
  /** Optional callback fired when the intro finishes fading out */
  onComplete?: () => void;
}

export function willPlayIntro(forceShow = false): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  if (forceShow) return true;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

export const PortfolioIntro = memo(function PortfolioIntro({
  forceShow = false,
  onExitStart,
  onComplete,
}: PortfolioIntroProps) {
  const [visible, setVisible] = useState<boolean>(() => willPlayIntro(forceShow));
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;

    let rafId = 0;
    // 3.45s cinematic sequence + hold, then 0.80s smooth exit -> ~4.25s total
    const exitTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      } catch {
        // Ignore storage restrictions in private browsing / iframes
      }
      setExiting(true);
      onExitStart?.();
      rafId = window.requestAnimationFrame(() => {
        setVisible(false);
      });
    }, 3450);

    return () => {
      window.clearTimeout(exitTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [visible, onExitStart]);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="portfolio-cinematic-intro"
          role="presentation"
          aria-label="Pratik Ghosh — Aspiring Software Developer"
          initial={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.8, ease: EASE_CINEMATIC}}
          className={`fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[#F7F8FC] select-none ${
            exiting ? 'pointer-events-none touch-auto' : 'touch-none overscroll-none'
          }`}
        >
          {/* 0.0–0.8s: Pearl-white canvas + subtle electric-indigo radial glow */}
          <motion.div
            aria-hidden="true"
            initial={{opacity: 0, scale: 0.88}}
            animate={{opacity: 1, scale: 1}}
            exit={{opacity: 0, scale: 1.06}}
            transition={{duration: 0.9, ease: EASE_CINEMATIC}}
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: [
                'radial-gradient(ellipse 52% 44% at 50% 48%, rgba(100, 85, 232, 0.14) 0%, rgba(182, 167, 255, 0.11) 36%, transparent 72%)',
                'radial-gradient(ellipse 38% 34% at 56% 44%, rgba(52, 120, 246, 0.09) 0%, transparent 66%)',
              ].join(', '),
            }}
          />

          {/* Subtle architectural framing hairline */}
          <motion.div
            aria-hidden="true"
            initial={{opacity: 0}}
            animate={{opacity: 0.55}}
            exit={{opacity: 0}}
            transition={{duration: 0.75, ease: 'easeOut'}}
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(100, 85, 232, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(52, 120, 246, 0.028) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />

          {/* Extremely subtle drifting light particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {SUBTLE_PARTICLES.map((particle) => (
              <motion.span
                key={particle.id}
                initial={{opacity: 0, x: 0, y: 0, scale: 0.6}}
                animate={{
                  opacity: [0, 0.42, 0.24],
                  x: particle.dx,
                  y: particle.dy,
                  scale: [0.6, 1, 0.88],
                }}
                exit={{opacity: 0}}
                transition={{
                  duration: 3.3,
                  delay: particle.delay,
                  ease: EASE_CINEMATIC,
                }}
                className="absolute rounded-full will-change-transform"
                style={{
                  left: particle.left,
                  top: particle.top,
                  width: particle.size,
                  height: particle.size,
                  backgroundColor: particle.color,
                  boxShadow: `0 0 12px ${particle.color}`,
                }}
              />
            ))}
          </div>

          {/* Centered Branded Composition (scales gently on 3.45–4.25s exit) */}
          <motion.div
            initial={{opacity: 1, scale: 1}}
            exit={{opacity: 0, scale: 1.045, y: -8}}
            transition={{duration: 0.78, ease: EASE_CINEMATIC}}
            className="relative z-10 flex flex-col items-center px-6 text-center will-change-transform"
          >
            {/* 0.65–1.75s: Minimal developer-inspired brand mark with animated indigo outline & light sweep */}
            <motion.div
              initial={{opacity: 0, scale: 0.82}}
              animate={{opacity: 1, scale: 1}}
              transition={{duration: 0.85, delay: 0.65, ease: EASE_CINEMATIC}}
              className="relative flex h-[72px] w-[72px] sm:h-[82px] sm:w-[82px] items-center justify-center rounded-2xl border border-[#E7E9F1] bg-[#FFFFFF] shadow-[0_18px_40px_-14px_rgba(100,85,232,0.22),0_2px_6px_rgba(21,23,44,0.05)] overflow-hidden"
            >
              {/* Soft internal lavender tint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-65"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 28% 24%, rgba(182, 167, 255, 0.26), transparent 65%)',
                }}
              />

              {/* Thin animated electric-indigo to vivid-blue perimeter outline */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 80"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="introMarkStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6455E8" />
                    <stop offset="55%" stopColor="#3478F6" />
                    <stop offset="100%" stopColor="#B6A7FF" />
                  </linearGradient>
                </defs>
                <motion.rect
                  x="1.5"
                  y="1.5"
                  width="77"
                  height="77"
                  rx="15"
                  stroke="url(#introMarkStroke)"
                  strokeWidth="1.5"
                  initial={{pathLength: 0, opacity: 0.2}}
                  animate={{pathLength: 1, opacity: 1}}
                  transition={{duration: 0.95, delay: 0.75, ease: EASE_CINEMATIC}}
                />
              </svg>

              {/* Minimal code-chevron geometric developer mark */}
              <svg
                aria-hidden="true"
                viewBox="0 0 44 44"
                fill="none"
                className="relative z-10 h-9 w-9 sm:h-10 sm:w-10"
              >
                <defs>
                  <linearGradient
                    id="introCodeGlyph"
                    x1="6"
                    y1="8"
                    x2="38"
                    y2="36"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#6455E8" />
                    <stop offset="100%" stopColor="#3478F6" />
                  </linearGradient>
                </defs>
                {/* Left bracket < */}
                <motion.path
                  d="M17.5 14L9.5 22L17.5 30"
                  stroke="#15172C"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{pathLength: 0, opacity: 0}}
                  animate={{pathLength: 1, opacity: 1}}
                  transition={{duration: 0.65, delay: 0.85, ease: EASE_CINEMATIC}}
                />
                {/* Center slash / */}
                <motion.path
                  d="M24.5 11.5L19.5 32.5"
                  stroke="url(#introCodeGlyph)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{pathLength: 0, opacity: 0}}
                  animate={{pathLength: 1, opacity: 1}}
                  transition={{duration: 0.62, delay: 1.02, ease: EASE_CINEMATIC}}
                />
                {/* Right bracket > */}
                <motion.path
                  d="M26.5 14L34.5 22L26.5 30"
                  stroke="#15172C"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{pathLength: 0, opacity: 0}}
                  animate={{pathLength: 1, opacity: 1}}
                  transition={{duration: 0.65, delay: 1.16, ease: EASE_CINEMATIC}}
                />
              </svg>

              {/* Subtle diagonal light sweep across symbol */}
              <motion.div
                aria-hidden="true"
                initial={{x: '-140%', opacity: 0}}
                animate={{x: '160%', opacity: [0, 0.85, 0]}}
                transition={{duration: 0.95, delay: 1.15, ease: EASE_CINEMATIC}}
                className="pointer-events-none absolute inset-y-0 w-10 -skew-x-18"
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, transparent 0%, rgba(182, 167, 255, 0.45) 50%, transparent 100%)',
                }}
              />
            </motion.div>

            {/* 1.65–2.85s: Staggered masked reveal of PRATIK GHOSH in Space Grotesk */}
            <div className="mt-6 sm:mt-7 overflow-hidden">
              <div
                aria-label="PRATIK GHOSH"
                className="flex flex-wrap items-center justify-center text-[26px] sm:text-[38px] md:text-[44px] leading-none tracking-[0.14em] text-[#15172C]"
                style={{
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  fontWeight: 600,
                }}
              >
                {NAME_CHARS.map((char, idx) => (
                  <motion.span
                    key={`${idx}-${char}`}
                    aria-hidden="true"
                    initial={{y: '105%', opacity: 0}}
                    animate={{y: '0%', opacity: 1}}
                    transition={{
                      duration: 0.65,
                      delay: 1.65 + idx * 0.045,
                      ease: EASE_CINEMATIC,
                    }}
                    className="inline-block will-change-transform"
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Subtle Electric Indigo to Vivid Blue accent hairline */}
            <motion.div
              aria-hidden="true"
              initial={{scaleX: 0, opacity: 0}}
              animate={{scaleX: 1, opacity: 1}}
              transition={{duration: 0.75, delay: 2.15, ease: EASE_CINEMATIC}}
              className="mt-4 h-[2px] w-24 sm:w-32 origin-center rounded-full bg-gradient-to-r from-[#6455E8] via-[#3478F6] to-[#B6A7FF] will-change-transform"
            />

            {/* Subtitle reveal in Inter */}
            <div className="mt-3.5 overflow-hidden">
              <motion.p
                initial={{y: '100%', opacity: 0}}
                animate={{y: '0%', opacity: 1}}
                transition={{duration: 0.7, delay: 2.35, ease: EASE_CINEMATIC}}
                className="text-[10px] sm:text-[12px] tracking-[0.26em] uppercase text-[#15172C]/72 will-change-transform"
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontWeight: 500,
                }}
              >
                ASPIRING SOFTWARE DEVELOPER
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
