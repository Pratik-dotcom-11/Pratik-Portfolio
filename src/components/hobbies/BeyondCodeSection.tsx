import {useEffect, useRef, useState} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {ChevronLeft, ChevronRight, RotateCcw} from 'lucide-react';
import {HOBBY_SCENES, type HobbyScene} from '../../data/hobbiesData';
import {WordReveal} from '../ui/AnimatedText';

function getKenBurnsTarget(direction: HobbyScene['motionDirection'], reduced: boolean | null) {
  if (reduced) {
    return {
      initial: {scale: 1, x: '0%', y: '0%'},
      animate: {scale: 1, x: '0%', y: '0%'},
    };
  }

  switch (direction) {
    case 'zoom-in':
      return {
        initial: {scale: 1.0, x: '0%', y: '0%'},
        animate: {scale: 1.085, x: '-1%', y: '-1%'},
      };
    case 'zoom-out':
      return {
        initial: {scale: 1.09, x: '1%', y: '0%'},
        animate: {scale: 1.01, x: '0%', y: '-0.5%'},
      };
    case 'pan-right':
      return {
        initial: {scale: 1.06, x: '-2%', y: '0%'},
        animate: {scale: 1.09, x: '2%', y: '-0.8%'},
      };
    case 'pan-left':
      return {
        initial: {scale: 1.06, x: '2%', y: '0%'},
        animate: {scale: 1.09, x: '-2%', y: '-0.8%'},
      };
  }
}

export function BeyondCodeSection() {
  const scrollZoneRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const lockScrollSyncUntilRef = useRef<number>(0);

  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    onResize();
    window.addEventListener('resize', onResize, {passive: true});
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const {scrollYProgress} = useScroll({
    target: scrollZoneRef,
    offset: ['start start', 'end end'],
  });

  const stageParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '-4%']);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isDesktop || shouldReduceMotion) return;
    if (Date.now() < lockScrollSyncUntilRef.current) return;

    const clamped = Math.max(0, Math.min(0.9999, latest));
    const nextIdx = Math.min(
      HOBBY_SCENES.length - 1,
      Math.floor(clamped * HOBBY_SCENES.length)
    );
    if (nextIdx !== activeIndex) {
      setActiveIndex(nextIdx);
    }
  });

  const selectScene = (nextIdx: number, syncScroll = true) => {
    const bounded = Math.max(0, Math.min(HOBBY_SCENES.length - 1, nextIdx));
    setActiveIndex(bounded);

    if (syncScroll && isDesktop && scrollZoneRef.current && !shouldReduceMotion) {
      lockScrollSyncUntilRef.current = Date.now() + 700;
      const rect = scrollZoneRef.current.getBoundingClientRect();
      const zoneTop = window.scrollY + rect.top;
      const scrollableSpan = Math.max(1, scrollZoneRef.current.offsetHeight - window.innerHeight);
      const ratio = HOBBY_SCENES.length > 1 ? (bounded + 0.12) / HOBBY_SCENES.length : 0;
      const targetY = zoneTop + scrollableSpan * Math.min(0.96, ratio);
      window.scrollTo({top: targetY, behavior: 'smooth'});
    }
  };

  const handleReplay = () => {
    setReplaySeed((s) => s + 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX > 0) selectScene((activeIndex - 1 + HOBBY_SCENES.length) % HOBBY_SCENES.length, false);
      else selectScene((activeIndex + 1) % HOBBY_SCENES.length, false);
    }
  };

  const activeScene = HOBBY_SCENES[activeIndex];
  const motionPreset = getKenBurnsTarget(activeScene.motionDirection, shouldReduceMotion);
  const progressRatio = (activeIndex + 1) / HOBBY_SCENES.length;

  return (
    <section
      id="beyond-the-code"
      aria-label="Beyond the Code: Hobbies and Personal Interests"
      className="relative border-t border-[#E8E5EE] bg-[#F8F7FA]/85"
    >
      {/* Desktop uses natural sticky scroll narrative without trapping page scroll; mobile sits in a clean single screen */}
      <div
        ref={scrollZoneRef}
        className="relative py-16 sm:py-24 lg:py-0 lg:min-h-[260vh]"
      >
        <div className="lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-center lg:py-20">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Section Editorial Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
              <div>
                <motion.p
                  initial={{opacity: 0, y: 10}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.2}}
                  transition={{duration: 0.4, ease: [0.16, 1, 0.3, 1]}}
                  className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-2.5"
                >
                  Personal Interests
                </motion.p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626] leading-[1.08]">
                  <WordReveal text="Beyond the" />{' '}
                  <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                    <WordReveal text="Code." delay={0.14} />
                  </em>
                </h2>
              </div>

              <motion.p
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1]}}
                className="text-sm sm:text-base text-[#5F5D73] max-w-md leading-[1.65]"
              >
                Technology is what I build. These are the things that inspire me outside it.
              </motion.p>
            </div>

            {/* Cinematic Full-Width Scene Stage */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="group relative mt-7 sm:mt-8 overflow-hidden rounded-3xl border border-[#E8E5EE] bg-[#171626] shadow-[0_28px_72px_-18px_rgba(23,22,38,0.34)] aspect-[10/11] sm:aspect-[16/9] lg:aspect-[16/7.6]"
            >
              <AnimatePresence mode="sync">
                <motion.div
                  key={`${activeScene.id}-${replaySeed}`}
                  initial={
                    shouldReduceMotion
                      ? {opacity: 0}
                      : {opacity: 0, clipPath: 'inset(0% 0% 100% 0%)'}
                  }
                  animate={
                    shouldReduceMotion
                      ? {opacity: 1}
                      : {opacity: 1, clipPath: 'inset(0% 0% 0% 0%)'}
                  }
                  exit={{opacity: 0}}
                  transition={{duration: 0.72, ease: [0.16, 1, 0.3, 1]}}
                  className="absolute inset-0"
                >
                  <motion.div
                    style={isDesktop && !shouldReduceMotion ? {y: stageParallaxY} : undefined}
                    className="h-[108%] w-full -top-[4%] relative"
                  >
                    <motion.img
                      src={activeScene.image}
                      alt={activeScene.imageAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      initial={motionPreset.initial}
                      animate={motionPreset.animate}
                      transition={{duration: 9, ease: 'easeOut'}}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Measured Cinematic Contrast Scrim + Studio Vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171626]/92 via-[#171626]/38 to-[#171626]/22"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 vignette-media"
              />

              {/* Top Stage Bar: Scene Counter + Replay Action */}
              <div className="relative z-10 flex items-center justify-between gap-4 p-4 sm:p-6 lg:p-8">
                <div className="flex items-center gap-3 text-xs font-medium text-white/90">
                  <span className="tabular-nums font-semibold text-[#B6A7FF]">
                    Scene {activeScene.indexLabel} / {String(HOBBY_SCENES.length).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-white/40">
                    ·
                  </span>
                  <span className="hidden xs:inline text-white/80">{activeScene.discipline}</span>
                </div>

                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay scene reveal animation"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-black/35 backdrop-blur-sm hover:bg-black/55 px-3 py-2 min-h-[38px] text-xs font-medium text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6A7FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#B6A7FF]" aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>

              {/* Bottom Stage Editorial Typography & Prev/Next Controls */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 lg:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`copy-${activeScene.id}-${replaySeed}`}
                    initial={{opacity: 0, y: 16}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -8}}
                    transition={{duration: 0.42, ease: [0.16, 1, 0.3, 1]}}
                    className="max-w-2xl"
                  >
                    <div
                      aria-hidden="true"
                      className={`mb-3 h-[3px] w-14 rounded-full bg-gradient-to-r ${activeScene.accentGradient}`}
                    />
                    <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-white">
                      {activeScene.title}
                    </h3>
                    <p className="mt-2 sm:mt-3 text-sm sm:text-base lg:text-lg text-white/88 leading-[1.6] max-w-xl">
                      {activeScene.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      selectScene((activeIndex - 1 + HOBBY_SCENES.length) % HOBBY_SCENES.length)
                    }
                    aria-label="Previous interest"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-black/40 backdrop-blur-sm text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6A7FF]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectScene((activeIndex + 1) % HOBBY_SCENES.length)}
                    aria-label="Next interest"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-black/40 backdrop-blur-sm text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6A7FF]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Hairline Stage Progress Bar */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/15"
              >
                <div
                  className="h-full w-full origin-left bg-gradient-to-r from-[#6455E8] via-[#D6336C] to-[#F59E0B] transition-transform duration-300 ease-out"
                  style={{transform: `scaleX(${progressRatio})`}}
                />
              </div>
            </div>

            {/* Numbered Scene Selector & Scroll Progress Strip */}
            <div
              role="tablist"
              aria-label="Select personal interest scene"
              className="mt-4 sm:mt-5 flex overflow-x-auto lg:grid lg:grid-cols-6 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 gap-2 sm:gap-3"
            >
              {HOBBY_SCENES.map((scene, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectScene(idx)}
                    className={`group flex flex-col items-start text-left rounded-2xl border px-3.5 py-3 min-h-[58px] min-w-[148px] lg:min-w-0 shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                      isActive
                        ? 'bg-[#171626] border-[#171626] text-white shadow-[0_12px_28px_-8px_rgba(23,22,38,0.28)]'
                        : 'bg-white border-[#E8E5EE] text-[#171626] hover:border-[#6455E8]/45 shadow-xs'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isActive ? 'text-[#B6A7FF]' : 'text-[#6455E8]'
                      }`}
                    >
                      {scene.indexLabel}
                    </span>
                    <span className="mt-0.5 text-xs sm:text-sm font-semibold whitespace-nowrap truncate w-full">
                      {scene.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
