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
  const isInView = useInView(sectionRef, {amount: 0.15});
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
      className="relative py-24 lg:py-32 border-t border-white/10 overflow-hidden"
    >
      {/* Animated SVG connecting lattice */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        fill="none"
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-full max-w-7xl opacity-35"
      >
        <motion.path
          d="M 40 120 C 260 40, 420 220, 620 130 C 820 40, 980 200, 1160 110"
          stroke="url(#skillLineGrad1)"
          strokeWidth="1.2"
          strokeDasharray="6 6"
          initial={{pathLength: 0, opacity: 0}}
          animate={isInView ? {pathLength: 1, opacity: 1} : {pathLength: 0, opacity: 0}}
          transition={{duration: 1.4, ease: 'easeOut'}}
        />
        <motion.path
          d="M 80 420 C 320 310, 520 490, 740 360 C 920 260, 1040 420, 1150 340"
          stroke="url(#skillLineGrad2)"
          strokeWidth="1.2"
          strokeDasharray="4 8"
          initial={{pathLength: 0, opacity: 0}}
          animate={isInView ? {pathLength: 1, opacity: 1} : {pathLength: 0, opacity: 0}}
          transition={{duration: 1.6, delay: 0.2, ease: 'easeOut'}}
        />
        <defs>
          <linearGradient id="skillLineGrad1" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7857FF" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#7857FF" stopOpacity="0.8" />
            <stop offset="1" stopColor="#00D9FF" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="skillLineGrad2" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00D9FF" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#00D9FF" stopOpacity="0.65" />
            <stop offset="1" stopColor="#A78BFA" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{opacity: 0, y: 18}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.2}}
          transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div>
            <p className="text-xs font-mono tracking-wider text-[#A78BFA] mb-3">
              Skills &amp; Technologies
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F5F3FF] max-w-2xl">
              Tools Used in Real Builds &amp; Active Exploration.
            </h2>
          </div>

          {/* Tier Filter */}
          <div
            role="group"
            aria-label="Filter by familiarity level"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[#A78BFA]/20 bg-[#151326]/90 self-start lg:self-auto"
          >
            {(['all', 'Core & Practiced', 'Currently Exploring'] as const).map((tier) => {
              const active = tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#7857FF] text-[#F5F3FF] shadow-[0_4px_16px_rgba(120,87,255,0.35)]'
                      : 'text-[#A6A2C4] hover:text-[#F5F3FF]'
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
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/10 pb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#F5F3FF] text-[#08090D]'
                : 'bg-[#151326]/70 text-[#A6A2C4] border border-white/10 hover:text-[#F5F3FF] hover:border-[#A78BFA]/35'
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
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F5F3FF] text-[#08090D]'
                    : 'bg-[#151326]/70 text-[#A6A2C4] border border-white/10 hover:text-[#F5F3FF] hover:border-[#A78BFA]/35'
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Technology Cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCategory}-${tierFilter}`}
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            className="mt-10 space-y-12"
          >
            {visibleGroups.map((group) => (
              <div key={group.id}>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5">
                  <h3 className="font-display text-xl font-semibold text-[#F5F3FF] flex items-center gap-2.5">
                    <Wrench className="h-4 w-4 text-[#7857FF]" aria-hidden="true" />
                    <span>{group.label}</span>
                  </h3>
                  <p className="text-sm text-[#8E89B0]">{group.description}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.items.map((item, idx) => {
                    const isPracticed = item.tier === 'Core & Practiced';
                    return (
                      <motion.div
                        key={item.name}
                        initial={{opacity: 0, y: 14}}
                        whileInView={{opacity: 1, y: 0}}
                        viewport={{once: true, amount: 0.15}}
                        transition={{
                          duration: 0.35,
                          delay: Math.min(idx * 0.04, 0.2),
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{y: -4}}
                        className={`group relative rounded-2xl p-5 border backdrop-blur-sm transition-all duration-200 ${
                          isPracticed
                            ? 'bg-[#151326]/75 border-[#A78BFA]/18 hover:border-[#7857FF]/65 hover:shadow-[0_12px_36px_rgba(120,87,255,0.16)]'
                            : 'bg-[#0D0E18]/85 border-white/10 hover:border-[#00D9FF]/55 hover:shadow-[0_12px_36px_rgba(0,217,255,0.12)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            <motion.div
                              animate={
                                isInView
                                  ? {y: [0, -3, 0]}
                                  : {y: 0}
                              }
                              transition={{
                                duration: 4 + (idx % 3),
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: (idx % 4) * 0.35,
                              }}
                              className={`h-10 w-10 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:rotate-6 group-hover:scale-105 ${
                                isPracticed
                                  ? 'bg-[#7857FF]/16 border-[#7857FF]/35 text-[#A78BFA]'
                                  : 'bg-[#00D9FF]/12 border-[#00D9FF]/30 text-[#00D9FF]'
                              }`}
                            >
                              {getSkillIcon(item.name)}
                            </motion.div>
                            <div>
                              <h4 className="text-base font-semibold text-[#F5F3FF]">
                                {item.name}
                              </h4>
                              <p
                                className={`text-xs font-mono mt-0.5 ${
                                  isPracticed ? 'text-[#A78BFA]' : 'text-[#00D9FF]'
                                }`}
                              >
                                {item.tier}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="mt-3.5 text-sm text-[#A6A2C4] leading-relaxed">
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
