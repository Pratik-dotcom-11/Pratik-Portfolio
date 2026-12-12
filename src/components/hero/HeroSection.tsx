import {motion, useMotionValue, useReducedMotion, useSpring} from 'motion/react';
import {ArrowDown, ArrowRight, Download, Mail} from 'lucide-react';
import {HeroPortrait} from './HeroPortrait';
import {CharReveal, MaskReveal, RotatingSubtitle, WordReveal} from '../ui/AnimatedText';

interface HeroSectionProps {
  onOpenResume: () => void;
}

const ROTATING_TITLES = [
  'Aspiring Software Developer',
  'Creative Problem Solver',
  'Digital Product Builder',
  'Technology Enthusiast',
];

export function HeroSection({onOpenResume}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  // GPU-composited pointer spotlight coordinates (zero React state updates on move)
  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const smoothX = useSpring(rawX, {stiffness: 180, damping: 28});
  const smoothY = useSpring(rawY, {stiffness: 180, damping: 28});

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set(e.clientX - rect.left - 240);
    rawY.set(e.clientY - rect.top - 240);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <section
      id="home"
      onPointerMove={handlePointerMove}
      className="relative min-h-[calc(100dvh-1rem)] pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16 flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle cursor-responsive studio ambient glow (GPU transform only) */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{x: smoothX, y: smoothY}}
          className="pointer-events-none hidden lg:block absolute top-0 left-0 h-[480px] w-[480px] rounded-full will-change-transform"
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(100,85,232,0.09) 0%, rgba(52,120,246,0.05) 45%, transparent 70%)',
            }}
          />
        </motion.div>
      )}

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {/* Editorial Eyebrow */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-block h-[1.5px] w-7 bg-[#6455E8]" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#6455E8]">
                <CharReveal text="HELLO, I'M" delay={0.04} />
              </span>
              <span className="text-xs text-[#64748B]">· Kolkata, India</span>
            </div>

            {/* Primary Identity Name */}
            <div className="mt-3 sm:mt-4">
              <MaskReveal delay={0.08}>
                <p className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.02em] text-[#15172C]">
                  PRATIK GHOSH
                </p>
              </MaskReveal>
            </div>

            {/* Hero Statement Headline */}
            <h1 className="mt-2 sm:mt-3 font-display font-semibold tracking-[-0.03em] text-[#15172C] leading-[1.06] sm:leading-[1.03] text-[clamp(2.25rem,5vw,4.35rem)] max-w-2xl">
              <MaskReveal delay={0.14}>
                <span>Building </span>
              </MaskReveal>
              <MaskReveal delay={0.19}>
                <em className="font-serif italic font-medium gradient-text-indigo pr-1.5">
                  Digital
                </em>
              </MaskReveal>{' '}
              <MaskReveal delay={0.24}>
                <span>Experiences.</span>
              </MaskReveal>
            </h1>

            {/* Rotating Animated Subtitle */}
            <motion.div
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.44, delay: 0.28, ease: [0.16, 1, 0.3, 1]}}
              className="mt-5 sm:mt-6 flex items-center gap-3 text-base sm:text-lg font-medium text-[#15172C]"
            >
              <span
                aria-hidden="true"
                className="h-5 w-[2px] rounded-full bg-gradient-to-b from-[#6455E8] to-[#3478F6]"
              />
              <RotatingSubtitle
                phrases={ROTATING_TITLES}
                className="font-display font-medium text-[#6455E8]"
              />
            </motion.div>

            {/* Word-by-word Bio Reveal */}
            <p className="mt-4 text-sm sm:text-base text-[#64748B] leading-[1.7] max-w-xl">
              <WordReveal
                text="I'm an aspiring software developer passionate about creating meaningful digital products through code, creativity, and continuous learning."
                delay={0.32}
                stagger={0.018}
              />
            </p>

            {/* Interactive CTA Row */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.44, delay: 0.38, ease: [0.16, 1, 0.3, 1]}}
              className="mt-7 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5"
            >
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : {y: -2}}
                whileTap={prefersReducedMotion ? undefined : {scale: 0.98}}
                onClick={() => scrollToSection('projects')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 px-6 py-3.5 min-h-[46px] text-sm font-semibold text-white transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_12px_28px_-6px_rgba(100,85,232,0.38)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8FC]"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : {y: -2}}
                whileTap={prefersReducedMotion ? undefined : {scale: 0.98}}
                onClick={onOpenResume}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E9F1] bg-white hover:border-[#6455E8]/50 hover:bg-[#F0EEFF]/55 px-5 py-3.5 min-h-[46px] text-sm font-medium text-[#15172C] transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_4px_14px_rgba(21,23,44,0.04)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <Download className="h-4 w-4 text-[#6455E8]" aria-hidden="true" />
                <span>Download Resume</span>
              </motion.button>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('contact');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 min-h-[44px] text-sm font-medium text-[#64748B] hover:text-[#6455E8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <Mail className="h-4 w-4 text-[#3478F6]" aria-hidden="true" />
                <span>Let&apos;s Connect</span>
              </a>
            </motion.div>
          </div>

          {/* Right Floating Framed Portrait */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <HeroPortrait />
          </div>
        </div>

        {/* Full-width architectural identity strip below split */}
        <motion.div
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.44, delay: 0.44, ease: [0.16, 1, 0.3, 1]}}
          className="mt-10 sm:mt-12 pt-6 border-t border-[#E7E9F1] grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-[#E7E9F1]"
        >
          <div className="sm:pr-6">
            <p className="text-xs font-medium text-[#64748B]">Academic Program</p>
            <p className="mt-1 text-sm font-semibold text-[#15172C]">
              B.Tech CSE (AI &amp; ML) · First Year
            </p>
          </div>
          <div className="sm:px-6">
            <p className="text-xs font-medium text-[#64748B]">Institution</p>
            <p className="mt-1 text-sm font-semibold text-[#15172C]">
              JIS University, Kolkata
            </p>
          </div>
          <div className="sm:pl-6">
            <p className="text-xs font-medium text-[#64748B]">Primary Focus</p>
            <p className="mt-1 text-sm font-semibold text-[#15172C]">
              Web Products, SaaS Workflows &amp; Applied AI
            </p>
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="mx-auto mt-8 hidden sm:flex justify-center">
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('about');
          }}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#64748B] hover:text-[#6455E8] transition-colors py-2 px-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
