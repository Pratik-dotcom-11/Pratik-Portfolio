import {useRef, useState} from 'react';
import {AnimatePresence, motion, useInView} from 'motion/react';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {SKILL_GROUPS} from '../../data/portfolioData';
import {InteractiveMarqueeLane} from './InteractiveMarqueeLane';
import {MaskHeading} from '../ui/MotionPrimitives';
import {
  cardReveal,
  EASE_EDITORIAL,
  fadeUp,
  SPRING_TACTILE,
  staggerChildren,
  VIEWPORT_ONCE,
} from '../../lib/motion';

const GROUP_THEMES: Record<
  string,
  {accentText: string; dotBg: string; hoverBorder: string; hoverShadow: string; durationSec: number}
> = {
  programming: {
    accentText: 'text-[#6455E8]',
    dotBg: 'bg-[#6455E8]',
    hoverBorder: 'hover:border-[#6455E8]/55',
    hoverShadow: 'hover:shadow-[0_20px_40px_-14px_rgba(100,85,232,0.24)]',
    durationSec: 28,
  },
  frontend: {
    accentText: 'text-[#D6336C]',
    dotBg: 'bg-[#D6336C]',
    hoverBorder: 'hover:border-[#D6336C]/55',
    hoverShadow: 'hover:shadow-[0_20px_40px_-14px_rgba(214,51,108,0.22)]',
    durationSec: 34,
  },
  backend: {
    accentText: 'text-[#047857]',
    dotBg: 'bg-[#059669]',
    hoverBorder: 'hover:border-[#059669]/55',
    hoverShadow: 'hover:shadow-[0_20px_40px_-14px_rgba(5,150,105,0.22)]',
    durationSec: 26,
  },
  tools: {
    accentText: 'text-[#B45309]',
    dotBg: 'bg-[#D97706]',
    hoverBorder: 'hover:border-[#D97706]/55',
    hoverShadow: 'hover:shadow-[0_20px_40px_-14px_rgba(217,119,6,0.22)]',
    durationSec: 38,
  },
  interests: {
    accentText: 'text-[#6455E8]',
    dotBg: 'bg-[#D6336C]',
    hoverBorder: 'hover:border-[#6455E8]/55',
    hoverShadow: 'hover:shadow-[0_20px_40px_-14px_rgba(100,85,232,0.24)]',
    durationSec: 32,
  },
};

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, {once: true, amount: 0.15});
  const isMarqueeVisible = useInView(sectionRef, {once: false, margin: '200px 0px'});
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'Core & Practiced' | 'Currently Exploring'>(
    'all'
  );

  const visibleGroups = SKILL_GROUPS.filter(
    (g) => selectedCategory === 'all' || g.id === selectedCategory
  )
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => tierFilter === 'all' || item.tier === tierFilter),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E8E5EE] bg-white/30 overflow-hidden"
    >
      {/* Subtle one-shot animated SVG connecting lattice (indigo, coral rose, amber, emerald) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        fill="none"
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-full max-w-7xl opacity-45"
      >
        <motion.path
          d="M 40 120 C 260 40, 420 220, 620 130 C 820 40, 980 200, 1160 110"
          stroke="url(#skillLineGrad1Warm)"
          strokeWidth="1.3"
          strokeDasharray="6 6"
          initial={{pathLength: 0, opacity: 0}}
          animate={isInView ? {pathLength: 1, opacity: 1} : {pathLength: 0, opacity: 0}}
          transition={{duration: 1.1, ease: 'easeOut'}}
        />
        <motion.path
          d="M 80 420 C 320 310, 520 490, 740 360 C 920 260, 1040 420, 1150 340"
          stroke="url(#skillLineGrad2Warm)"
          strokeWidth="1.3"
          strokeDasharray="4 8"
          initial={{pathLength: 0, opacity: 0}}
          animate={isInView ? {pathLength: 1, opacity: 1} : {pathLength: 0, opacity: 0}}
          transition={{duration: 1.25, delay: 0.15, ease: 'easeOut'}}
        />
        <defs>
          <linearGradient
            id="skillLineGrad1Warm"
            x1="0"
            y1="0"
            x2="1200"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#B6A7FF" stopOpacity="0.2" />
            <stop offset="0.5" stopColor="#6455E8" stopOpacity="0.48" />
            <stop offset="1" stopColor="#D6336C" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient
            id="skillLineGrad2Warm"
            x1="0"
            y1="0"
            x2="1200"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#D97706" stopOpacity="0.22" />
            <stop offset="0.5" stopColor="#059669" stopOpacity="0.4" />
            <stop offset="1" stopColor="#D6336C" stopOpacity="0.25" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#047857] mb-3"
            >
              Skills &amp; Technologies
            </motion.p>
            <MaskHeading delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626] max-w-2xl">
                Tools Used in Real Builds{' '}
                <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                  &amp; Active Exploration.
                </em>
              </h2>
            </MaskHeading>
          </div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            role="group"
            aria-label="Filter by familiarity level"
            className="flex sm:inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[#E8E5EE] bg-[#F1EEFF]/80 shadow-[0_6px_18px_-6px_rgba(23,22,38,0.1)] w-full sm:w-auto self-start lg:self-auto"
          >
            {(['all', 'Core & Practiced', 'Currently Exploring'] as const).map((tier) => {
              const active = tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`relative flex-1 sm:flex-initial text-center px-3 sm:px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-medium active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-white' : 'text-[#5F5D73] hover:text-[#171626]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="skills-tier-active"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#6455E8] to-[#D6336C] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tier === 'all' ? 'All Levels' : tier}</span>
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Category Filter Bar with Spring Active Indicator */}
        <motion.div
          variants={staggerChildren(0.06, 0.12)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          role="tablist"
          aria-label="Skill categories"
          className="mt-7 sm:mt-8 flex overflow-x-auto sm:flex-wrap no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 items-center gap-2 border-b border-[#E8E5EE] pb-4 sm:pb-5"
        >
          {[{id: 'all', label: 'All Categories'}, ...SKILL_GROUPS].map((group) => {
            const active = selectedCategory === group.id;
            return (
              <motion.button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={active}
                variants={fadeUp}
                onClick={() => setSelectedCategory(group.id)}
                className={`relative px-3.5 sm:px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'bg-white text-[#5F5D73] border border-[#E8E5EE] hover:text-[#171626] hover:border-[#6455E8]/45 shadow-xs'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skills-category-active"
                    transition={SPRING_TACTILE}
                    className="absolute inset-0 rounded-xl bg-[#171626] shadow-[0_8px_18px_-4px_rgba(23,22,38,0.28)]"
                  />
                )}
                <span className="relative z-10">{group.label}</span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Alternating-Direction Animated Marquee Lanes */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${selectedCategory}-${tierFilter}`}
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          exit={{opacity: 0, y: -6}}
          transition={{duration: 0.24, ease: EASE_EDITORIAL}}
          className="relative mt-10 space-y-12"
        >
          {visibleGroups.map((group, groupIndex) => {
            const theme = GROUP_THEMES[group.id] || GROUP_THEMES.programming;
            // Alternate direction per visible lane so adjacent marquees always flow opposite ways
            const direction = groupIndex % 2 === 0 ? 'left' : 'right';

            return (
              <motion.div
                key={group.id}
                variants={cardReveal}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-4">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#E8E5EE]/80">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold tabular-nums ${theme.accentText}`}>
                        {String(groupIndex + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-[#171626]">
                        {group.label}
                      </h3>
                      <span className="text-xs font-medium tabular-nums text-[#5F5D73]">
                        ({String(group.items.length).padStart(2, '0')})
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${theme.accentText} opacity-80`}
                      >
                        {direction === 'left' ? (
                          <ArrowLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#5F5D73]">{group.description}</p>
                  </div>
                </div>

                <InteractiveMarqueeLane
                  groupId={group.id}
                  items={group.items}
                  direction={direction}
                  durationSec={theme.durationSec}
                  isVisible={isMarqueeVisible}
                  theme={{
                    accentText: theme.accentText,
                    dotBg: theme.dotBg,
                    hoverBorder: theme.hoverBorder,
                  }}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
