import {useRef, useState} from 'react';
import {AnimatePresence, motion, useInView} from 'motion/react';
import {
  Blocks,
  BrainCircuit,
  Cloud,
  Code2,
  Cpu,
  Database,
  Flame,
  GitBranch,
  Layers,
  Layout,
  Rocket,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import {SKILL_GROUPS} from '../../data/portfolioData';

function getSkillIcon(name: string) {
  const iconClass = 'h-4 w-4 shrink-0';
  switch (name) {
    case 'TypeScript':
    case 'JavaScript':
    case 'C':
    case 'Python':
      return <Code2 className={iconClass} />;
    case 'React':
    case 'Next.js':
      return <Blocks className={iconClass} />;
    case 'HTML':
    case 'CSS':
    case 'Tailwind CSS':
      return <Layout className={iconClass} />;
    case 'Supabase':
    case 'PostgreSQL':
      return <Database className={iconClass} />;
    case 'Firebase':
      return <Flame className={iconClass} />;
    case 'Git':
    case 'GitHub':
      return <GitBranch className={iconClass} />;
    case 'VS Code':
      return <Terminal className={iconClass} />;
    case 'Vercel':
    case 'Netlify':
      return <Cloud className={iconClass} />;
    case 'Google Antigravity':
      return <Sparkles className={iconClass} />;
    case 'Artificial Intelligence':
    case 'Machine Learning':
    case 'AI-Powered Applications':
      return <BrainCircuit className={iconClass} />;
    case 'SaaS Development':
      return <Layers className={iconClass} />;
    case 'Product Development':
      return <Rocket className={iconClass} />;
    default:
      return <Cpu className={iconClass} />;
  }
}

const GROUP_THEMES: Record<
  string,
  {headerBg: string; iconBg: string; iconBorder: string; iconText: string; hoverBorder: string; hoverShadow: string}
> = {
  programming: {
    headerBg: 'bg-[#F1EEFF]/80',
    iconBg: 'bg-[#F1EEFF]',
    iconBorder: 'border-[#B6A7FF]/50',
    iconText: 'text-[#6455E8]',
    hoverBorder: 'hover:border-[#6455E8]/55',
    hoverShadow: 'hover:shadow-[0_18px_36px_-14px_rgba(100,85,232,0.24)]',
  },
  frontend: {
    headerBg: 'bg-[#FDF0F5]/85',
    iconBg: 'bg-[#FDF0F5]',
    iconBorder: 'border-[#D6336C]/30',
    iconText: 'text-[#D6336C]',
    hoverBorder: 'hover:border-[#D6336C]/55',
    hoverShadow: 'hover:shadow-[0_18px_36px_-14px_rgba(214,51,108,0.22)]',
  },
  backend: {
    headerBg: 'bg-[#ECFDF5]/85',
    iconBg: 'bg-[#ECFDF5]',
    iconBorder: 'border-[#059669]/30',
    iconText: 'text-[#047857]',
    hoverBorder: 'hover:border-[#059669]/55',
    hoverShadow: 'hover:shadow-[0_18px_36px_-14px_rgba(5,150,105,0.22)]',
  },
  tools: {
    headerBg: 'bg-[#FFF7ED]/90',
    iconBg: 'bg-[#FFF7ED]',
    iconBorder: 'border-[#D97706]/30',
    iconText: 'text-[#B45309]',
    hoverBorder: 'hover:border-[#D97706]/55',
    hoverShadow: 'hover:shadow-[0_18px_36px_-14px_rgba(217,119,6,0.22)]',
  },
  interests: {
    headerBg: 'bg-[#F1EEFF]/80',
    iconBg: 'bg-[#FDF0F5]',
    iconBorder: 'border-[#B6A7FF]/45',
    iconText: 'text-[#6455E8]',
    hoverBorder: 'hover:border-[#6455E8]/55',
    hoverShadow: 'hover:shadow-[0_18px_36px_-14px_rgba(100,85,232,0.24)]',
  },
};

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, {once: true, amount: 0.15});
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'Core & Practiced' | 'Currently Exploring'>('all');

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
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E8E5EE] bg-white/50 overflow-hidden"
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
          <linearGradient id="skillLineGrad1Warm" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B6A7FF" stopOpacity="0.2" />
            <stop offset="0.5" stopColor="#6455E8" stopOpacity="0.48" />
            <stop offset="1" stopColor="#D6336C" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="skillLineGrad2Warm" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#D97706" stopOpacity="0.22" />
            <stop offset="0.5" stopColor="#059669" stopOpacity="0.4" />
            <stop offset="1" stopColor="#D6336C" stopOpacity="0.25" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{opacity: 0, y: 16}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.2}}
          transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#047857] mb-3">
              Skills &amp; Technologies
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626] max-w-2xl">
              Tools Used in Real Builds{' '}
              <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                &amp; Active Exploration.
              </em>
            </h2>
          </div>

          <div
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
                  className={`flex-1 sm:flex-initial text-center px-3 sm:px-3.5 py-2 min-h-[40px] rounded-lg text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#6455E8] to-[#D6336C] text-white shadow-sm'
                      : 'text-[#5F5D73] hover:text-[#171626]'
                  }`}
                >
                  {tier === 'all' ? 'All Levels' : tier}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Skill categories"
          className="mt-7 sm:mt-8 flex overflow-x-auto sm:flex-wrap no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 items-center gap-2 border-b border-[#E8E5EE] pb-4 sm:pb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#171626] text-white shadow-[0_8px_18px_-4px_rgba(23,22,38,0.28)]'
                : 'bg-white text-[#5F5D73] border border-[#E8E5EE] hover:text-[#171626] hover:border-[#6455E8]/45 shadow-xs'
            }`}
          >
            All Categories
          </button>
          {SKILL_GROUPS.map((group) => {
            const active = selectedCategory === group.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(group.id)}
                className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#171626] text-white shadow-[0_8px_18px_-4px_rgba(23,22,38,0.28)]'
                    : 'bg-white text-[#5F5D73] border border-[#E8E5EE] hover:text-[#171626] hover:border-[#D6336C]/45 shadow-xs'
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCategory}-${tierFilter}`}
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -6}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            className="mt-10 space-y-12"
          >
            {visibleGroups.map((group) => {
              const theme = GROUP_THEMES[group.id] || GROUP_THEMES.programming;
              return (
                <div key={group.id}>
                  <div
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl ${theme.headerBg} border border-[#E8E5EE] px-4 py-3 mb-5 shadow-[0_8px_22px_-10px_rgba(23,22,38,0.08)]`}
                  >
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-[#171626] flex items-center gap-2.5">
                        <Wrench className={`h-4 w-4 ${theme.iconText}`} aria-hidden="true" />
                        <span>{group.label}</span>
                      </h3>
                      <span className={`text-xs font-semibold tabular-nums ${theme.iconText}`}>
                        {String(group.items.length).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#5F5D73]">{group.description}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {group.items.map((item, cardIdx) => {
                      const isPracticed = item.tier === 'Core & Practiced';
                      return (
                        <motion.div
                          key={item.name}
                          initial={{opacity: 0, y: 12}}
                          whileInView={{opacity: 1, y: 0}}
                          viewport={{once: true, amount: 0.1}}
                          transition={{
                            duration: 0.35,
                            delay: Math.min(cardIdx * 0.04, 0.2),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`group relative rounded-2xl p-5 bg-white border border-[#E8E5EE] shadow-[0_12px_30px_-14px_rgba(23,22,38,0.12)] transition-all duration-200 hover:-translate-y-0.5 ${theme.hoverBorder} ${theme.hoverShadow}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                              <div
                                className={`h-10 w-10 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:rotate-6 group-hover:scale-105 ${theme.iconBg} ${theme.iconBorder} ${theme.iconText}`}
                              >
                                {getSkillIcon(item.name)}
                              </div>
                              <div>
                                <h4 className="text-base font-semibold text-[#171626]">
                                  {item.name}
                                </h4>
                                <p
                                  className={`text-xs font-medium mt-0.5 ${
                                    isPracticed ? theme.iconText : 'text-[#B45309]'
                                  }`}
                                >
                                  {item.tier}
                                </p>
                              </div>
                            </div>
                          </div>

                          <p className="mt-3.5 text-sm text-[#5F5D73] leading-[1.6]">
                            {item.note}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
