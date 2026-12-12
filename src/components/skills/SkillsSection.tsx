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
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E7E9F1] bg-white/45 overflow-hidden"
    >
      {/* Subtle one-shot animated SVG connecting lattice */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        fill="none"
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-full max-w-7xl opacity-45"
      >
        <motion.path
          d="M 40 120 C 260 40, 420 220, 620 130 C 820 40, 980 200, 1160 110"
          stroke="url(#skillLineGrad1Light)"
          strokeWidth="1.2"
          strokeDasharray="6 6"
          initial={{pathLength: 0, opacity: 0}}
          animate={isInView ? {pathLength: 1, opacity: 1} : {pathLength: 0, opacity: 0}}
          transition={{duration: 1.1, ease: 'easeOut'}}
        />
        <motion.path
          d="M 80 420 C 320 310, 520 490, 740 360 C 920 260, 1040 420, 1150 340"
          stroke="url(#skillLineGrad2Light)"
          strokeWidth="1.2"
          strokeDasharray="4 8"
          initial={{pathLength: 0, opacity: 0}}
          animate={isInView ? {pathLength: 1, opacity: 1} : {pathLength: 0, opacity: 0}}
          transition={{duration: 1.25, delay: 0.15, ease: 'easeOut'}}
        />
        <defs>
          <linearGradient id="skillLineGrad1Light" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B6A7FF" stopOpacity="0.15" />
            <stop offset="0.5" stopColor="#6455E8" stopOpacity="0.45" />
            <stop offset="1" stopColor="#3478F6" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="skillLineGrad2Light" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3478F6" stopOpacity="0.15" />
            <stop offset="0.5" stopColor="#3478F6" stopOpacity="0.38" />
            <stop offset="1" stopColor="#B6A7FF" stopOpacity="0.25" />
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
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-3">
              Skills &amp; Technologies
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#15172C] max-w-2xl">
              Tools Used in Real Builds{' '}
              <em className="font-serif italic font-medium gradient-text-indigo pr-1">
                &amp; Active Exploration.
              </em>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter by familiarity level"
            className="flex sm:inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[#E7E9F1] bg-[#F0EEFF]/75 w-full sm:w-auto self-start lg:self-auto"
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
                      ? 'bg-[#6455E8] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#15172C]'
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
          className="mt-7 sm:mt-8 flex overflow-x-auto sm:flex-wrap no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 items-center gap-2 border-b border-[#E7E9F1] pb-4 sm:pb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#15172C] text-white shadow-sm'
                : 'bg-white text-[#64748B] border border-[#E7E9F1] hover:text-[#15172C] hover:border-[#6455E8]/45'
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
                className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#15172C] text-white shadow-sm'
                    : 'bg-white text-[#64748B] border border-[#E7E9F1] hover:text-[#15172C] hover:border-[#6455E8]/45'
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
            {visibleGroups.map((group) => (
              <div key={group.id}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl bg-[#F0EEFF]/65 border border-[#E7E9F1] px-4 py-3 mb-5">
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#15172C] flex items-center gap-2.5">
                      <Wrench className="h-4 w-4 text-[#6455E8]" aria-hidden="true" />
                      <span>{group.label}</span>
                    </h3>
                    <span className="text-xs font-semibold text-[#6455E8] tabular-nums">
                      {String(group.items.length).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B]">{group.description}</p>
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
                        className={`group relative rounded-2xl p-5 bg-white border border-[#E7E9F1] transition-all duration-200 hover:-translate-y-0.5 ${
                          isPracticed
                            ? 'hover:border-[#6455E8]/55 hover:shadow-[0_14px_30px_-14px_rgba(100,85,232,0.22)]'
                            : 'hover:border-[#3478F6]/55 hover:shadow-[0_14px_30px_-14px_rgba(52,120,246,0.20)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            <div
                              className={`h-10 w-10 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:rotate-6 group-hover:scale-105 ${
                                isPracticed
                                  ? 'bg-[#F0EEFF] border-[#B6A7FF]/45 text-[#6455E8]'
                                  : 'bg-[#EEF4FF] border-[#3478F6]/25 text-[#3478F6]'
                              }`}
                            >
                              {getSkillIcon(item.name)}
                            </div>
                            <div>
                              <h4 className="text-base font-semibold text-[#15172C]">
                                {item.name}
                              </h4>
                              <p
                                className={`text-xs font-medium mt-0.5 ${
                                  isPracticed ? 'text-[#6455E8]' : 'text-[#3478F6]'
                                }`}
                              >
                                {item.tier}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="mt-3.5 text-sm text-[#64748B] leading-[1.6]">
                          {item.note}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
