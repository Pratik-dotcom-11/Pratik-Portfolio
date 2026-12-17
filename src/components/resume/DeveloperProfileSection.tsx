import {useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  Code2,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FolderGit2,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import {FEATURED_PROJECTS, PERSONAL_INFO, SKILL_GROUPS} from '../../data/portfolioData';
import {MaskHeading} from '../ui/MotionPrimitives';
import {downloadResumePdf} from '../ui/ResumeModal';
import {EASE_EDITORIAL, fadeUp, VIEWPORT_ONCE} from '../../lib/motion';
import type {GitHubRepoSummary} from '../../types/portfolio';

interface DeveloperProfileSectionProps {
  repos: GitHubRepoSummary[];
  onOpenResume: () => void;
}

type ResumeNavId =
  | 'intro'
  | 'education'
  | 'skills'
  | 'projects'
  | 'hackathon'
  | 'interests'
  | 'contact';

const RESUME_NAV_ITEMS: {id: ResumeNavId; label: string; icon: typeof User}[] = [
  {id: 'intro', label: 'Introduction', icon: User},
  {id: 'education', label: 'Education', icon: GraduationCap},
  {id: 'skills', label: 'Technical Skills', icon: Code2},
  {id: 'projects', label: 'Projects', icon: Briefcase},
  {id: 'hackathon', label: 'Hackathon', icon: Award},
  {id: 'interests', label: 'Learning Interests', icon: Compass},
  {id: 'contact', label: 'Contact', icon: Mail},
];

const EDUCATION_TIMELINE = [
  {
    period: '2026 – 2030 (Expected)',
    degree: 'B.Tech – Computer Science & Engineering (Core)',
    institution: 'JIS University, Agarpara, Kolkata, West Bengal',
    detail:
      'First-year undergraduate building core foundations in C, Python, and software engineering while applying concepts in modern web applications.',
  },
  {
    period: '2026',
    degree: 'Higher Secondary (Class XII), Science',
    institution: 'West Bengal Council of Higher Secondary Education (WBCHSE)',
    detail: 'Completed Class XII Science stream with 394 / 500 marks.',
  },
];

interface TechBadgeItem {
  name: string;
  category: string;
  note: string;
  exploring?: boolean;
}

const VERIFIED_TECH_GROUPS: {label: string; items: TechBadgeItem[]}[] = [
  {
    label: 'Programming',
    items: [
      {
        name: 'C',
        category: 'Programming',
        note: 'Core computer science fundamentals, memory concepts, and structured algorithms.',
      },
      {
        name: 'Python',
        category: 'Programming',
        note: 'Foundational programming, problem-solving, and AI/ML exploration.',
      },
      {
        name: 'JavaScript',
        category: 'Programming',
        note: 'Interactive browser logic, DOM workflows, and asynchronous APIs.',
      },
      {
        name: 'TypeScript',
        category: 'Programming',
        note: 'Primary typed language across CafeOS, QuantumHost, Subpilot, and Mivo.',
      },
    ],
  },
  {
    label: 'Web Development',
    items: [
      {
        name: 'HTML',
        category: 'Web Development',
        note: 'Semantic document structure, accessibility attributes, and SEO markup.',
      },
      {
        name: 'CSS',
        category: 'Web Development',
        note: 'Custom layouts, fluid typography, transitions, and responsive styling.',
      },
      {
        name: 'React',
        category: 'Web Development',
        note: 'Component-driven interfaces powering deployed SaaS and productivity apps.',
      },
      {
        name: 'Tailwind CSS',
        category: 'Web Development',
        note: 'Design systems, responsive grids, and cohesive light/dark UI styling.',
      },
      {
        name: 'Next.js',
        category: 'Web Development',
        note: 'Currently exploring App Router patterns, server actions, and SSR workflows.',
        exploring: true,
      },
    ],
  },
  {
    label: 'Tools & Backend Platforms',
    items: [
      {
        name: 'Supabase',
        category: 'Tools & Backend',
        note: 'Authentication, Postgres tables, and backend integration in CafeOS and Mivo.',
      },
      {
        name: 'PostgreSQL',
        category: 'Tools & Backend',
        note: 'Relational schema design for structured application data and queries.',
      },
      {
        name: 'Git',
        category: 'Tools & Backend',
        note: 'Version control, branching, and structured project iteration.',
      },
      {
        name: 'GitHub',
        category: 'Tools & Backend',
        note: 'Public repository hosting, documentation, and continuous build tracking.',
      },
      {
        name: 'Vercel',
        category: 'Tools & Backend',
        note: 'Production cloud deployments for CafeOS, QuantumHost, Subpilot, Mivo, and Digital Diya.',
      },
      {
        name: 'Firebase',
        category: 'Tools & Backend',
        note: 'Currently exploring hosted authentication and real-time document databases.',
        exploring: true,
      },
    ],
  },
];

const LEARNING_INTERESTS = [
  {
    title: 'Software Development',
    detail: 'Designing structured, maintainable applications that solve practical everyday problems.',
  },
  {
    title: 'Web Application Development',
    detail: 'Building responsive frontend experiences backed by clean APIs and cloud databases.',
  },
  {
    title: 'Core Computer Science',
    detail: 'Strengthening foundations in C, Python, problem-solving, and computational thinking.',
  },
  {
    title: 'Product Development',
    detail: 'Taking ideas from initial concept to shipped, publicly accessible deployments.',
  },
  {
    title: 'Artificial Intelligence & ML',
    detail: 'Currently exploring foundational AI/ML concepts alongside B.Tech CSE (Core) studies.',
  },
];

const VERIFIED_RESUME_PHONE = '7908419190';

export function DeveloperProfileSection({
  repos,
  onOpenResume,
}: DeveloperProfileSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeNav, setActiveNav] = useState<ResumeNavId>('intro');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({
    cafeos: true,
  });
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const enrichedProjects = useMemo(() => {
    return FEATURED_PROJECTS.map((project) => {
      const matchedRepo = repos.find(
        (r) => r.name.toLowerCase() === project.repoName.toLowerCase()
      );
      return {
        ...project,
        repoUrl: matchedRepo?.htmlUrl || null,
        liveUrl: matchedRepo?.homepage || project.fallbackLiveUrl || null,
      };
    });
  }, [repos]);

  const activeTechNote = useMemo(() => {
    if (!selectedTech) return null;
    for (const group of VERIFIED_TECH_GROUPS) {
      const found = group.items.find((item) => item.name === selectedTech);
      if (found) return found;
    }
    for (const group of SKILL_GROUPS) {
      const found = group.items.find((item) => item.name === selectedTech);
      if (found) {
        return {name: found.name, category: group.label, note: found.note};
      }
    }
    return null;
  }, [selectedTech]);

  const matchingProjectIds = useMemo(() => {
    if (!selectedTech) return null;
    const target = selectedTech.toLowerCase();
    const ids = new Set<string>();
    for (const proj of enrichedProjects) {
      const stackMatches = proj.stack.some((s) => s.toLowerCase() === target);
      const isWebCore =
        (target === 'html' || target === 'css' || target === 'javascript') &&
        proj.stack.some((s) => s.toLowerCase() === 'react' || s.toLowerCase() === 'typescript');
      const isGit = target === 'git' || target === 'github';
      if (stackMatches || isWebCore || isGit) {
        ids.add(proj.id);
      }
    }
    return ids;
  }, [enrichedProjects, selectedTech]);

  const manualNavLockUntilRef = useRef<number>(0);

  useEffect(() => {
    const ids = RESUME_NAV_ITEMS.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(`profile-${id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualNavLockUntilRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));

        if (visible.length > 0) {
          const id = visible[0].target.id.replace('profile-', '') as ResumeNavId;
          setActiveNav(id);
        }
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: [0.05, 0.2],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: ResumeNavId) => {
    manualNavLockUntilRef.current = Date.now() + 700;
    setActiveNav(id);
    const el = document.getElementById(`profile-${id}`);
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const toggleProjectExpand = (id: string) => {
    setExpandedProjects((prev) => ({...prev, [id]: !prev[id]}));
  };

  const handleDownloadClick = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadResumePdf();
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2600);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      id="developer-profile"
      aria-label="My Developer Profile — Interactive Digital Resume"
      className="relative py-16 sm:py-24 lg:py-28 border-t border-[#E8E5EE] bg-[#F7F8FC] overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Editorial Heading + PDF Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-2.5"
            >
              Digital Resume · Verified Curriculum Vitae
            </motion.p>
            <MaskHeading delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626] leading-[1.08]">
                My Developer{' '}
                <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                  Profile.
                </em>
              </h2>
            </MaskHeading>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-3 text-sm sm:text-base text-[#5F5D73] leading-[1.65]"
            >
              An interactive editorial resume presenting my verified education, technical stack,
              deployed projects, hackathon participation, and downloadable PDF CV.
            </motion.p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadClick}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer whitespace-nowrap shadow-[0_10px_24px_-6px_rgba(100,85,232,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Resume Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{downloading ? 'Preparing PDF...' : 'Download Resume'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8E5EE] bg-white hover:border-[#6455E8]/45 hover:bg-[#F8F7FA] active:scale-[0.98] px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium text-[#171626] transition-all cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
            >
              <Eye className="h-4 w-4 text-[#6455E8]" aria-hidden="true" />
              <span>Preview PDF</span>
            </button>
          </div>
        </div>

        {/* Interactive Two-Column Resume Layout */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Sticky Animated Navigation Rail (Desktop) & Horizontal Strip (Mobile) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-2xl border border-[#E8E5EE] bg-white p-4 sm:p-5 shadow-card-editorial">
              <div className="pb-3.5 border-b border-[#E8E5EE]">
                <p className="font-display text-lg font-semibold text-[#171626]">
                  {PERSONAL_INFO.name}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#6455E8]">
                  B.Tech CSE (Core) Student · Aspiring Software Developer
                </p>
              </div>

              {/* Animated Section Navigation */}
              <nav
                aria-label="Resume sections navigation"
                className="mt-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible no-scrollbar pb-1 lg:pb-0"
              >
                {RESUME_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                        active
                          ? 'text-[#171626]'
                          : 'text-[#5F5D73] hover:text-[#171626] hover:bg-[#F7F8FC]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : 'resume-nav-active'}
                          transition={{type: 'spring', stiffness: 420, damping: 34}}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl border border-[#B6A7FF]/60 bg-[#F1EEFF]/75"
                        />
                      )}
                      <Icon
                        className={`relative z-10 h-4 w-4 shrink-0 ${
                          active ? 'text-[#6455E8]' : 'text-[#64748B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Quick Verified External Links */}
              <div className="mt-4 pt-4 border-t border-[#E8E5EE] flex flex-wrap items-center gap-2">
                <a
                  href={PERSONAL_INFO.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white px-3 py-2 min-h-[40px] text-xs font-medium text-[#171626] transition-all"
                >
                  <FolderGit2 className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PERSONAL_INFO.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white px-3 py-2 min-h-[40px] text-xs font-medium text-[#171626] transition-all"
                >
                  <Linkedin className="h-3.5 w-3.5 text-[#3478F6]" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Right Editorial Digital Resume Document Sheet */}
          <div className="lg:col-span-8">
            <div className="relative overflow-hidden rounded-3xl border border-[#E8E5EE] bg-white shadow-card-editorial">
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-[#6455E8] via-[#3478F6] to-[#D6336C]"
              />

              <div className="divide-y divide-[#E8E5EE]">
                {/* 1. Personal Introduction */}
                <div
                  id="profile-intro"
                  onMouseEnter={() => setActiveNav('intro')}
                  className={`scroll-mt-24 sm:scroll-mt-28 p-5 sm:p-8 transition-colors duration-200 ${
                    activeNav === 'intro' ? 'bg-[#F8F7FA]/55' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6455E8]">
                      01 · Personal Introduction
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#5F5D73]">
                      <MapPin className="h-3.5 w-3.5 text-[#D6336C]" aria-hidden="true" />
                      <span>Agarpara, Kolkata, West Bengal</span>
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#171626]">
                    {PERSONAL_INFO.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#3478F6]">
                    B.Tech CSE (Core) Student · Aspiring Software Developer
                  </p>
                  <p className="mt-3.5 text-sm sm:text-[15px] text-[#5F5D73] leading-[1.72]">
                    First-year B.Tech student specializing in Computer Science and Engineering
                    (Core) at JIS University, building practical skills through hands-on software
                    projects. Familiar with web development, programming fundamentals, version
                    control, and Supabase-backed application development. Interested in creating
                    useful, user-focused products and continuing to grow as a developer.
                  </p>
                </div>

                {/* 2. Education (Timeline Presentation) */}
                <div
                  id="profile-education"
                  onMouseEnter={() => setActiveNav('education')}
                  className={`scroll-mt-24 sm:scroll-mt-28 p-5 sm:p-8 transition-colors duration-200 ${
                    activeNav === 'education' ? 'bg-[#F8F7FA]/55' : 'bg-white'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6455E8]">
                    02 · Education Timeline
                  </span>

                  <div className="mt-5 relative pl-6 sm:pl-8 space-y-6">
                    <div
                      aria-hidden="true"
                      className="absolute left-2 sm:left-2.5 top-1.5 bottom-1.5 w-[2px] rounded-full bg-gradient-to-b from-[#6455E8] to-[#B6A7FF]"
                    />
                    {EDUCATION_TIMELINE.map((edu, idx) => (
                      <motion.div
                        key={edu.degree}
                        initial={prefersReducedMotion ? false : {opacity: 0, x: -8}}
                        whileInView={prefersReducedMotion ? undefined : {opacity: 1, x: 0}}
                        viewport={VIEWPORT_ONCE}
                        transition={{duration: 0.45, delay: idx * 0.08, ease: EASE_EDITORIAL}}
                        className="relative"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] sm:-left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-[#6455E8] bg-white ring-4 ring-[#F1EEFF]"
                        />
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="font-display text-base sm:text-lg font-semibold text-[#171626]">
                            {edu.degree}
                          </h4>
                          <span className="font-mono text-xs font-semibold text-[#6455E8] tabular-nums">
                            {edu.period}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs sm:text-sm font-medium text-[#3478F6]">
                          {edu.institution}
                        </p>
                        <p className="mt-1.5 text-xs sm:text-sm text-[#5F5D73] leading-relaxed">
                          {edu.detail}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* 3. Technical Skills (Interactive Technology Badges) */}
                <div
                  id="profile-skills"
                  onMouseEnter={() => setActiveNav('skills')}
                  className={`scroll-mt-24 sm:scroll-mt-28 p-5 sm:p-8 transition-colors duration-200 ${
                    activeNav === 'skills' ? 'bg-[#F8F7FA]/55' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6455E8]">
                      03 · Technical Skills
                    </span>
                    <span className="text-xs text-[#5F5D73]">
                      Click any technology badge to inspect usage
                    </span>
                  </div>

                  <div className="mt-4 space-y-4">
                    {VERIFIED_TECH_GROUPS.map((group) => (
                      <div key={group.label}>
                        <h4 className="text-xs font-semibold text-[#171626] mb-2">
                          {group.label}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {group.items.map((tech) => {
                            const active = selectedTech === tech.name;
                            return (
                              <button
                                key={tech.name}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  setSelectedTech((prev) =>
                                    prev === tech.name ? null : tech.name
                                  )
                                }
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 min-h-[38px] text-xs font-medium transition-all duration-150 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                                  active
                                    ? 'border-[#6455E8] bg-[#6455E8] text-white shadow-[0_6px_16px_-4px_rgba(100,85,232,0.38)]'
                                    : 'border-[#E8E5EE] bg-[#F7F8FC] text-[#171626] hover:border-[#6455E8]/45 hover:bg-white'
                                }`}
                              >
                                <span>{tech.name}</span>
                                {tech.exploring && (
                                  <span
                                    className={`text-[10px] ${
                                      active ? 'text-white/85' : 'text-[#3478F6]'
                                    }`}
                                  >
                                    · Exploring
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    {activeTechNote && (
                      <motion.div
                        key={activeTechNote.name}
                        initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 6}}
                        animate={prefersReducedMotion ? {opacity: 1} : {opacity: 1, y: 0}}
                        exit={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: -4}}
                        transition={{duration: 0.16, ease: EASE_EDITORIAL}}
                        className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B6A7FF]/55 bg-[#F1EEFF]/70 px-4 py-3 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#6455E8]">
                            {activeTechNote.name}
                          </span>
                          <span className="mx-2 text-[#B6A7FF]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#171626]/90">{activeTechNote.note}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedTech(null)}
                          className="text-xs font-semibold text-[#6455E8] hover:text-[#3478F6] whitespace-nowrap cursor-pointer"
                        >
                          Clear filter
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 4. Projects (Expandable Details + Tech Highlighting) */}
                <div
                  id="profile-projects"
                  onMouseEnter={() => setActiveNav('projects')}
                  className={`scroll-mt-24 sm:scroll-mt-28 p-5 sm:p-8 transition-colors duration-200 ${
                    activeNav === 'projects' ? 'bg-[#F8F7FA]/55' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6455E8]">
                      04 · Selected Projects
                    </span>
                    {selectedTech && (
                      <span className="text-xs font-medium text-[#3478F6]">
                        Highlighting projects using {selectedTech}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-3">
                    {enrichedProjects.map((project) => {
                      const isExpanded = Boolean(expandedProjects[project.id]);
                      const isHighlighted =
                        !matchingProjectIds || matchingProjectIds.has(project.id);

                      return (
                        <div
                          key={project.id}
                          className={`rounded-2xl border transition-all duration-200 ${
                            isHighlighted
                              ? 'border-[#E8E5EE] bg-white hover:border-[#6455E8]/45'
                              : 'border-[#E8E5EE]/60 bg-[#F7F8FC]/60 opacity-50'
                          }`}
                        >
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => toggleProjectExpand(project.id)}
                            className="flex w-full items-start justify-between gap-3 p-4 sm:p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] rounded-2xl"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                <h4 className="font-display text-base sm:text-lg font-semibold text-[#171626]">
                                  {project.name}
                                </h4>
                                <span className="text-xs font-medium text-[#3478F6]">
                                  · {project.category}
                                </span>
                              </div>
                              <p className="mt-1 text-xs sm:text-sm text-[#5F5D73] leading-relaxed">
                                {project.tagline}
                              </p>
                            </div>

                            <span
                              aria-hidden="true"
                              className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8E5EE] bg-[#F7F8FC] text-[#5F5D73] transition-transform duration-200 ${
                                isExpanded ? 'rotate-180 text-[#6455E8]' : ''
                              }`}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </span>
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={
                                  prefersReducedMotion
                                    ? {opacity: 0}
                                    : {opacity: 0, height: 0}
                                }
                                animate={
                                  prefersReducedMotion
                                    ? {opacity: 1}
                                    : {opacity: 1, height: 'auto'}
                                }
                                exit={
                                  prefersReducedMotion
                                    ? {opacity: 0}
                                    : {opacity: 0, height: 0}
                                }
                                transition={{duration: 0.2, ease: EASE_EDITORIAL}}
                                className="overflow-hidden"
                              >
                                <div className="border-t border-[#E8E5EE] px-4 py-4 sm:px-5 space-y-3">
                                  <p className="text-xs sm:text-sm text-[#5F5D73] leading-relaxed">
                                    {project.description}
                                  </p>

                                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#171626]/90">
                                    {project.highlights.map((hl) => (
                                      <li key={hl} className="flex items-start gap-2">
                                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#6455E8] shrink-0" />
                                        <span>{hl}</span>
                                      </li>
                                    ))}
                                  </ul>

                                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                    <div className="flex flex-wrap gap-1.5">
                                      {project.stack.map((s) => (
                                        <span
                                          key={s}
                                          className="rounded-lg border border-[#E8E5EE] bg-[#F7F8FC] px-2 py-0.5 text-[11px] font-medium text-[#5F5D73]"
                                        >
                                          {s}
                                        </span>
                                      ))}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                      {project.liveUrl && (
                                        <a
                                          href={project.liveUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 rounded-lg bg-[#6455E8] hover:bg-[#5243d6] px-3 py-1.5 min-h-[36px] text-xs font-semibold text-white transition-colors"
                                        >
                                          <span>Live Demo</span>
                                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                        </a>
                                      )}
                                      {project.repoUrl && (
                                        <a
                                          href={project.repoUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 rounded-lg border border-[#E8E5EE] bg-white hover:border-[#6455E8]/45 px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#171626] transition-colors"
                                        >
                                          <FolderGit2
                                            className="h-3.5 w-3.5 text-[#6455E8]"
                                            aria-hidden="true"
                                          />
                                          <span>GitHub</span>
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Hackathon Participation */}
                <div
                  id="profile-hackathon"
                  onMouseEnter={() => setActiveNav('hackathon')}
                  className={`scroll-mt-24 sm:scroll-mt-28 p-5 sm:p-8 transition-colors duration-200 ${
                    activeNav === 'hackathon' ? 'bg-[#F8F7FA]/55' : 'bg-white'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6455E8]">
                    05 · Hackathon Participation
                  </span>

                  <div className="mt-4 rounded-2xl border border-[#E8E5EE] bg-[#F7F8FC]/75 p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-base sm:text-lg font-semibold text-[#171626]">
                        Smart India Hackathon (SIH) — Participant
                      </h4>
                      <span className="text-xs font-medium text-[#3478F6]">
                        First-Year B.Tech Undergraduate
                      </span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-[#5F5D73] leading-relaxed">
                      Participated in the Smart India Hackathon as a first-year B.Tech student,
                      gaining practical exposure to structured problem statements, rapid ideation,
                      and collaborative, solution-oriented project work.
                    </p>
                  </div>
                </div>

                {/* 6. Learning Interests */}
                <div
                  id="profile-interests"
                  onMouseEnter={() => setActiveNav('interests')}
                  className={`scroll-mt-24 sm:scroll-mt-28 p-5 sm:p-8 transition-colors duration-200 ${
                    activeNav === 'interests' ? 'bg-[#F8F7FA]/55' : 'bg-white'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6455E8]">
                    06 · Learning Interests &amp; Focus Areas
                  </span>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {LEARNING_INTERESTS.map((interest) => (
                      <div
                        key={interest.title}
                        className="rounded-xl border border-[#E8E5EE] bg-[#F7F8FC]/60 p-3.5 hover:border-[#6455E8]/40 hover:bg-white transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <BookOpen
                            className="h-3.5 w-3.5 text-[#6455E8] shrink-0"
                            aria-hidden="true"
                          />
                          <h4 className="text-xs sm:text-sm font-semibold text-[#171626]">
                            {interest.title}
                          </h4>
                        </div>
                        <p className="mt-1 text-xs text-[#5F5D73] leading-relaxed">
                          {interest.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7. Contact Information & Resume Export */}
                <div
                  id="profile-contact"
                  onMouseEnter={() => setActiveNav('contact')}
                  className={`scroll-mt-24 sm:scroll-mt-28 p-5 sm:p-8 transition-colors duration-200 ${
                    activeNav === 'contact' ? 'bg-[#F8F7FA]/55' : 'bg-white'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6455E8]">
                    07 · Contact Information
                  </span>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={`mailto:${PERSONAL_INFO.links.email}`}
                      className="flex items-center gap-3 rounded-xl border border-[#E8E5EE] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white px-4 py-3 min-h-[52px] transition-colors"
                    >
                      <Mail className="h-4 w-4 text-[#6455E8] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-medium text-[#5F5D73]">
                          Email
                        </span>
                        <span className="block text-xs sm:text-sm font-medium text-[#171626] truncate">
                          {PERSONAL_INFO.links.email}
                        </span>
                      </div>
                    </a>

                    <a
                      href={`tel:+91${VERIFIED_RESUME_PHONE}`}
                      className="flex items-center gap-3 rounded-xl border border-[#E8E5EE] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white px-4 py-3 min-h-[52px] transition-colors"
                    >
                      <Phone className="h-4 w-4 text-[#3478F6] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-medium text-[#5F5D73]">
                          Phone
                        </span>
                        <span className="block text-xs sm:text-sm font-medium text-[#171626] tabular-nums">
                          +91 {VERIFIED_RESUME_PHONE}
                        </span>
                      </div>
                    </a>

                    <a
                      href={PERSONAL_INFO.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E5EE] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white px-4 py-3 min-h-[52px] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FolderGit2
                          className="h-4 w-4 text-[#6455E8] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block text-[11px] font-medium text-[#5F5D73]">
                            GitHub
                          </span>
                          <span className="block text-xs sm:text-sm font-medium text-[#171626] truncate">
                            github.com/Pratik-dotcom-11
                          </span>
                        </div>
                      </div>
                      <ExternalLink
                        className="h-3.5 w-3.5 text-[#5F5D73] shrink-0"
                        aria-hidden="true"
                      />
                    </a>

                    <a
                      href={PERSONAL_INFO.links.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E5EE] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white px-4 py-3 min-h-[52px] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Linkedin
                          className="h-4 w-4 text-[#3478F6] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block text-[11px] font-medium text-[#5F5D73]">
                            LinkedIn
                          </span>
                          <span className="block text-xs sm:text-sm font-medium text-[#171626] truncate">
                            linkedin.com/in/pratik-ghosh-255b0a32b
                          </span>
                        </div>
                      </div>
                      <ExternalLink
                        className="h-3.5 w-3.5 text-[#5F5D73] shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  </div>

                  <div className="mt-5 pt-5 border-t border-[#E8E5EE] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#5F5D73]">
                      <Sparkles className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                      <span>Original PDF resume ready for immediate download</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={onOpenResume}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-white hover:border-[#6455E8]/45 px-4 py-2 min-h-[42px] text-xs font-medium text-[#171626] transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                        <span>Preview PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadClick}
                        disabled={downloading}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 px-4 py-2 min-h-[42px] text-xs font-semibold text-white transition-all cursor-pointer shadow-sm"
                      >
                        {downloaded ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Downloaded</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{downloading ? 'Saving...' : 'Download Resume'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
