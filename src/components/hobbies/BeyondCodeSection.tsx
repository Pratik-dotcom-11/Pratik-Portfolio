import {memo, useCallback, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion, useInView} from 'motion/react';
import {ArrowRight, RotateCcw} from 'lucide-react';
import {HOBBY_SCENES, type HobbyId} from '../../data/hobbiesData';
import {HobbyIcon} from './HobbyIcon';
import {DefaultInterestScene} from './scenes/DefaultInterestScene';
import {FootballScene} from './scenes/FootballScene';
import {CricketScene} from './scenes/CricketScene';
import {TravellingScene} from './scenes/TravellingScene';
import {TechAiScene} from './scenes/TechAiScene';
import {MusicScene} from './scenes/MusicScene';
import {PoetryScene} from './scenes/PoetryScene';
import {MaskHeading} from '../ui/MotionPrimitives';
import {
  fadeUp,
  scaleReveal,
  slideLeft,
  staggerChildren,
  VIEWPORT_ONCE,
} from '../../lib/motion';
import {useAvatarGuideActions} from '../avatar/SectionContextManager';

function renderActiveScene(hobbyId: HobbyId, paused: boolean) {
  switch (hobbyId) {
    case 'football':
      return <FootballScene paused={paused} />;
    case 'cricket':
      return <CricketScene paused={paused} />;
    case 'travelling':
      return <TravellingScene paused={paused} />;
    case 'technology-ai':
      return <TechAiScene paused={paused} />;
    case 'music':
      return <MusicScene paused={paused} />;
    case 'poetry':
      return <PoetryScene paused={paused} />;
  }
}

export const BeyondCodeSection = memo(function BeyondCodeSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageInView = useInView(stageRef, {once: false, margin: '200px 0px'});
  const [selectedId, setSelectedId] = useState<HobbyId | null>(null);
  const [replaySeed, setReplaySeed] = useState(0);
  const {triggerReaction} = useAvatarGuideActions();

  const selectedHobby = useMemo(
    () => (selectedId ? HOBBY_SCENES.find((item) => item.id === selectedId) || null : null),
    [selectedId]
  );

  const handleSelectHobby = useCallback(
    (id: HobbyId) => {
      const picked = HOBBY_SCENES.find((item) => item.id === id);
      if (selectedId === id) {
        setReplaySeed((prev) => prev + 1);
      } else {
        setSelectedId(id);
        setReplaySeed(0);
      }
      if (picked) {
        triggerReaction({
          label: `Interest · ${picked.title}`,
          message: `${picked.title} is one of my favorite ways to unwind outside coding—hit Replay anytime to watch it again.`,
          animationState: 'celebrating',
        });
      }
    },
    [selectedId, triggerReaction]
  );

  const handleReplaySelected = useCallback(() => {
    if (selectedHobby) {
      handleSelectHobby(selectedHobby.id);
    }
  }, [handleSelectHobby, selectedHobby]);

  return (
    <section
      id="beyond-the-code"
      aria-label="Personal Interests and Hobbies"
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E8E5EE] bg-[#F8F7FA]/85 overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-2"
          >
            Personal Interests
          </motion.p>
          <MaskHeading delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626] leading-[1.08]">
              Beyond the{' '}
              <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                Code.
              </em>
            </h2>
          </MaskHeading>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mt-3 sm:mt-3.5 text-sm sm:text-base text-[#5F5D73] leading-[1.68]"
          >
            Technology is what I build. These are the interests that inspire me outside it.
          </motion.p>
        </div>

        {/* Two-Column Click-to-Reveal Interactive Grid (click-only, non-sticky) */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT COLUMN — Hobby Selection Bars */}
          <motion.div
            variants={staggerChildren(0.085, 0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            role="listbox"
            aria-label="Select a hobby to view its animation"
            className="lg:col-span-5 flex flex-col justify-between gap-3"
          >
            {HOBBY_SCENES.map((hobby) => {
              const isActive = selectedId === hobby.id;

              return (
                <motion.button
                  key={hobby.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  variants={slideLeft}
                  whileTap={{scale: 0.985}}
                  onClick={() => handleSelectHobby(hobby.id)}
                  className={`group flex w-full items-center justify-between gap-4 rounded-2xl border px-4 sm:px-5 py-3.5 min-h-[64px] text-left transition-[transform,border-color,background-color,box-shadow] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                    isActive
                      ? 'border-[#6455E8] bg-[#F1EEFF]/80 shadow-[0_14px_30px_-12px_rgba(100,85,232,0.3)]'
                      : 'border-[#E8E5EE] bg-white lg:hover:border-[#6455E8]/45 lg:hover:-translate-y-0.5 shadow-card-editorial'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-[transform,border-color,background-color] duration-200 ${
                        isActive
                          ? 'border-[#6455E8]/35 bg-white shadow-xs scale-105'
                          : 'border-[#E8E5EE] bg-[#F8F7FA] lg:group-hover:border-[#6455E8]/30 lg:group-hover:bg-[#F1EEFF]/50 lg:group-hover:scale-105'
                      }`}
                    >
                      <HobbyIcon id={hobby.id} active={isActive} />
                    </span>

                    <div className="min-w-0">
                      <span
                        className={`block font-display text-base sm:text-[17px] font-semibold truncate transition-colors ${
                          isActive ? 'text-[#6455E8]' : 'text-[#171626]'
                        }`}
                      >
                        {hobby.title}
                      </span>
                      <span className="block text-xs text-[#5F5D73] truncate">
                        {hobby.subtitle}
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-[transform,background-color,color] duration-200 ${
                      isActive
                        ? 'bg-[#6455E8] text-white translate-x-0.5'
                        : 'text-[#5F5D73] lg:group-hover:text-[#6455E8] lg:group-hover:translate-x-1'
                    }`}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* RIGHT COLUMN — Non-Sticky Animated Visual Display Panel */}
          <motion.div
            variants={scaleReveal}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-7 flex"
          >
            <div
              ref={stageRef}
              className={`flex w-full flex-col overflow-hidden rounded-3xl border border-[#E8E5EE] bg-white shadow-card-editorial ${
                stageInView ? '' : 'anim-paused'
              }`}
            >
              <div
                className={`relative flex-1 flex flex-col min-h-[320px] sm:min-h-[400px] overflow-hidden ${
                  selectedHobby ? 'bg-[#171626]' : 'bg-[#F8F7FA]'
                }`}
              >
                <AnimatePresence mode="wait">
                  {selectedHobby ? (
                    <motion.div
                      key={`${selectedHobby.id}-${replaySeed}`}
                      initial={{opacity: 0, scale: 0.985}}
                      animate={{opacity: 1, scale: 1}}
                      exit={{opacity: 0, scale: 0.985}}
                      transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
                      className="flex-1 flex flex-col w-full"
                    >
                      {renderActiveScene(selectedHobby.id, !stageInView)}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="default-invite"
                      initial={{opacity: 0}}
                      animate={{opacity: 1}}
                      exit={{opacity: 0}}
                      transition={{duration: 0.25}}
                      className="flex-1 flex flex-col w-full"
                    >
                      <DefaultInterestScene
                        onSelectHobby={handleSelectHobby}
                        paused={!stageInView}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Clean Info Bar Beneath Visual Display */}
              {selectedHobby && (
                <div className="border-t border-[#E8E5EE] bg-white px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="text-xs font-semibold tabular-nums"
                        style={{color: selectedHobby.accentColor}}
                      >
                        {selectedHobby.indexLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#E8E5EE]">
                        /
                      </span>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-[#171626]">
                        {selectedHobby.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-sm text-[#5F5D73] leading-relaxed">
                      {selectedHobby.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleReplaySelected}
                    aria-label={`Replay ${selectedHobby.title} animation`}
                    className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-white active:scale-[0.97] px-4 py-2 min-h-[44px] text-xs font-medium text-[#171626] transition-[transform,border-color,background-color] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
});
