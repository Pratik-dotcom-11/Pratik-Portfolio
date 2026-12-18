import {memo, useCallback, useEffect, useRef} from 'react';
import {motion, useMotionValue, useReducedMotion, useSpring} from 'motion/react';
import {ArrowDown, ArrowRight, Download, Mail} from 'lucide-react';
import {HeroPortrait} from './HeroPortrait';
import {CharReveal, MaskReveal, RotatingSubtitle, WordReveal} from '../ui/AnimatedText';
import {MagneticWrap} from '../ui/MotionPrimitives';
import {EASE_EDITORIAL} from '../../lib/motion';

interface HeroSectionProps {
  ready?: boolean;
  onOpenResume: () => void;
}

const ROTATING_TITLES = [
  'Aspiring Software Developer',
  'Creative Problem Solver',
  'Digital Product Builder',
  'Technology Enthusiast',
];

const HERO_IDENTITY_ITEMS = [
  {label: 'Academic Program', value: 'B.Tech CSE (CORE) · First Year', color: 'text-[#6455E8]'},
  {label: 'Institution', value: 'JIS University, Kolkata', color: 'text-[#D6336C]'},
  {label: 'Primary Focus', value: 'Web Products, SaaS Workflows & Applied AI', color: 'text-[#047857]'},
];

export const HeroSection = memo(function HeroSection({
  ready = true,
  onOpenResume,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{x: number; y: number}>({x: 0, y: 0});

  // GPU-composited pointer spotlight coordinates (cached rect to avoid per-frame reflows)
  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const smoothX = useSpring(rawX, {stiffness: 180, damping: 28});
  const smoothY = useSpring(rawY, {stiffness: 180, damping: 28});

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
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      rectRef.current = e.currentTarget.getBoundingClientRect();
    },
    [prefersReducedMotion]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      pointerPosRef.current = {x: e.clientX, y: e.clientY};
      if (rafRef.current !== null) return;

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const el = sectionRef.current;
        if (!el) return;
        const rect = rectRef.current || el.getBoundingClientRect();
        rectRef.current = rect;
        rawX.set(pointerPosRef.current.x - rect.left - 240);
        rawY.set(pointerPosRef.current.y - rect.top - 240);
      });
    },
    [prefersReducedMotion, rawX, rawY]
  );

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      className="relative min-h-[calc(100dvh-1rem)] pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16 flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle cursor-responsive studio ambient glow (desktop only) */}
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
                'radial-gradient(circle, rgba(214,51,108,0.09) 0%, rgba(100,85,232,0.07) 42%, rgba(245,158,11,0.04) 62%, transparent 74%)',
            }}
          />
        </motion.div>
      )}

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {/* Step 1: Editorial Eyebrow */}
            <motion.div
              initial={{opacity: 0, x: -16}}
              animate={ready ? {opacity: 1, x: 0} : {opacity: 0, x: -16}}
              transition={{duration: 0.62, delay: 0.06, ease: EASE_EDITORIAL}}
              className="flex flex-wrap items-center gap-x-3 gap-y-1"
            >
              <motion.span
                initial={{scaleX: 0}}
                animate={ready ? {scaleX: 1} : {scaleX: 0}}
                transition={{duration: 0.62, delay: 0.08, ease: EASE_EDITORIAL}}
                className="inline-block h-[2px] w-7 origin-left rounded-full bg-gradient-to-r from-[#6455E8] to-[#D6336C]"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#6455E8]">
                <CharReveal text="HELLO, I'M" delay={0.08} active={ready} />
              </span>
              <span className="text-xs text-[#5F5D73]">· Kolkata, India</span>
            </motion.div>

            {/* Step 2: Primary Identity Name */}
            <div className="mt-3 sm:mt-4">
              <MaskReveal delay={0.14} active={ready}>
                <p className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.02em] text-[#171626]">
                  PRATIK GHOSH
                </p>
              </MaskReveal>
            </div>

            {/* Step 3: Masked Word-by-Word Hero Statement Headline */}
            <h1 className="mt-2 sm:mt-3 font-display text-[#171626] leading-[1.12] sm:leading-[1.08] text-[clamp(2.2rem,4.9vw,4.25rem)] max-w-2xl">
              <MaskReveal delay={0.22} active={ready}>
                <span>Building</span>
              </MaskReveal>{' '}
              <MaskReveal delay={0.3} active={ready}>
                <em className="font-serif gradient-text-editorial pl-0.5 pr-1">
                  Digital
                </em>
              </MaskReveal>{' '}
              <MaskReveal delay={0.38} active={ready}>
                <span>Experiences.</span>
              </MaskReveal>
            </h1>

            {/* Step 4: Rotating Animated Cursive Subtitle */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={ready ? {opacity: 1, y: 0} : {opacity: 0, y: 14}}
              transition={{duration: 0.64, delay: 0.42, ease: EASE_EDITORIAL}}
              className="mt-5 sm:mt-6 flex items-center gap-3 text-xl sm:text-2xl text-[#171626]"
            >
              <motion.span
                aria-hidden="true"
                initial={{scaleY: 0}}
                animate={ready ? {scaleY: 1} : {scaleY: 0}}
                transition={{duration: 0.56, delay: 0.44, ease: EASE_EDITORIAL}}
                className="h-5 w-[2.5px] origin-top rounded-full bg-gradient-to-b from-[#6455E8] via-[#D6336C] to-[#F59E0B]"
              />
              <RotatingSubtitle
                phrases={ROTATING_TITLES}
                className="font-cursive text-[#D6336C]"
              />
            </motion.div>

            {/* Step 5: Staggered Word-by-word Bio Reveal */}
            <p className="mt-4 text-sm sm:text-base text-[#5F5D73] leading-[1.7] max-w-xl">
              <WordReveal
                text="I'm an aspiring software developer passionate about creating meaningful digital products through code, creativity, and continuous learning."
                delay={0.46}
                stagger={0.016}
                active={ready}
              />
            </p>

            {/* Step 6: Interactive CTA Row with Magnetic Primary CTA & Scale/Opacity Stagger */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={ready ? {opacity: 1, y: 0} : {opacity: 0, y: 14}}
              transition={{duration: 0.64, delay: 0.54, ease: EASE_EDITORIAL}}
              className="mt-7 sm:mt-9 grid grid-cols-2 sm:flex sm:flex-row sm:flex-wrap items-center gap-2.5 sm:gap-3.5"
            >
              <motion.div
                initial={{opacity: 0, y: 12, scale: 0.96}}
                animate={
                  ready ? {opacity: 1, y: 0, scale: 1} : {opacity: 0, y: 12, scale: 0.96}
                }
                transition={{duration: 0.62, delay: 0.56, ease: EASE_EDITORIAL}}
                className="w-full sm:w-auto"
              >
                <MagneticWrap className="flex sm:inline-flex w-full sm:w-auto">
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : {scale: 0.96}}
                    onClick={() => scrollToSection('projects')}
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 lg:hover:-translate-y-0.5 px-3 sm:px-6 py-3 sm:py-3.5 min-h-[46px] text-xs sm:text-sm font-semibold text-white transition-[transform,filter] duration-150 whitespace-nowrap shrink-0 shadow-[0_14px_30px_-6px_rgba(214,51,108,0.34),0_6px_16px_-4px_rgba(100,85,232,0.28)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F7FA]"
                  >
                    <span>Explore My Work</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </motion.button>
                </MagneticWrap>
              </motion.div>

              <motion.button
                type="button"
                initial={{opacity: 0, y: 12, scale: 0.96}}
                animate={
                  ready ? {opacity: 1, y: 0, scale: 1} : {opacity: 0, y: 12, scale: 0.96}
                }
                transition={{duration: 0.62, delay: 0.64, ease: EASE_EDITORIAL}}
                whileTap={prefersReducedMotion ? undefined : {scale: 0.96}}
                onClick={onOpenResume}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-[#E8E5EE] bg-white hover:border-[#6455E8]/50 hover:bg-[#F1EEFF]/60 lg:hover:-translate-y-0.5 px-3 sm:px-5 py-3 sm:py-3.5 min-h-[46px] text-xs sm:text-sm font-medium text-[#171626] transition-[transform,border-color,background-color] duration-150 whitespace-nowrap shrink-0 shadow-[0_8px_22px_-6px_rgba(23,22,38,0.12)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <Download
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#6455E8] transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
                <span>Download Resume</span>
              </motion.button>

              <motion.a
                href="#contact"
                initial={{opacity: 0, y: 10}}
                animate={ready ? {opacity: 1, y: 0} : {opacity: 0, y: 10}}
                transition={{duration: 0.6, delay: 0.7, ease: EASE_EDITORIAL}}
                whileTap={prefersReducedMotion ? undefined : {scale: 0.97}}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('contact');
                }}
                className="col-span-2 justify-self-center sm:justify-self-auto inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 sm:py-3 min-h-[44px] text-sm font-medium text-[#5F5D73] hover:text-[#D6336C] lg:hover:-translate-y-0.5 transition-[transform,color] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <Mail className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                <span>Let&apos;s Connect</span>
              </motion.a>
            </motion.div>
          </div>

          {/* Right Floating Framed Portrait (synced with ready entrance) */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <HeroPortrait ready={ready} />
          </div>
        </div>

        {/* Step 7: Full-width architectural identity strip staggered below split */}
        <motion.div
          initial={{opacity: 0, y: 18}}
          animate={ready ? {opacity: 1, y: 0} : {opacity: 0, y: 18}}
          transition={{duration: 0.68, delay: 0.68, ease: EASE_EDITORIAL}}
          className="mt-10 sm:mt-12 pt-6 border-t border-[#E8E5EE] grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-[#E8E5EE]"
        >
          {HERO_IDENTITY_ITEMS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{opacity: 0, y: 14}}
              animate={ready ? {opacity: 1, y: 0} : {opacity: 0, y: 14}}
              transition={{duration: 0.62, delay: 0.72 + idx * 0.1, ease: EASE_EDITORIAL}}
              className={idx === 0 ? 'sm:pr-6' : idx === 1 ? 'sm:px-6' : 'sm:pl-6'}
            >
              <p className={`text-xs font-semibold ${item.color}`}>{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-[#171626]">{item.value}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Subtle Animated Scroll Indicator */}
      <motion.div
        initial={{opacity: 0, y: 10}}
        animate={ready ? {opacity: 1, y: 0} : {opacity: 0, y: 10}}
        transition={{duration: 0.62, delay: 0.84, ease: EASE_EDITORIAL}}
        className="mx-auto mt-8 hidden sm:flex justify-center"
      >
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('about');
          }}
          className="group inline-flex items-center gap-2 text-xs font-medium text-[#5F5D73] hover:text-[#6455E8] transition-colors py-2.5 px-3.5 min-h-[44px] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
        >
          <span>Scroll to explore</span>
          <ArrowDown
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </motion.div>
    </section>
  );
});
