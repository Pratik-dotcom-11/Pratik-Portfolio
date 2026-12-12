import {useEffect, useMemo, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Layers,
  Star,
  X,
} from 'lucide-react';
import {FEATURED_PROJECTS} from '../../data/portfolioData';
import type {
  GitHubRepoSummary,
  ProjectFilterCategory,
  ProjectItem,
} from '../../types/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsSectionProps {
  repos: GitHubRepoSummary[];
}

interface EnrichedProject extends ProjectItem {
  repoUrl: string | null;
  liveUrl: string | null;
  stars: number | null;
  language: string | null;
  pushedAt: string | null;
}

type CategoryFilterValue = 'all' | ProjectFilterCategory;

const CATEGORY_TABS: {value: CategoryFilterValue; label: string}[] = [
  {value: 'all', label: 'All Projects'},
  {value: 'SaaS', label: 'SaaS'},
  {value: 'Web Experience', label: 'Web Experience'},
  {value: 'Productivity', label: 'Productivity'},
];

// Distinct warm & botanical accents per project (zero blue)
const PROJECT_ACCENTS = [
  {stage: 'bg-[#F1EEFF]', indexColor: 'text-[#6455E8]', taglineColor: 'text-[#D6336C]'},
  {stage: 'bg-[#FDF0F5]', indexColor: 'text-[#D6336C]', taglineColor: 'text-[#B45309]'},
  {stage: 'bg-[#ECFDF5]', indexColor: 'text-[#047857]', taglineColor: 'text-[#6455E8]'},
  {stage: 'bg-[#FFF7ED]', indexColor: 'text-[#B45309]', taglineColor: 'text-[#047857]'},
  {stage: 'bg-[#F1EEFF]', indexColor: 'text-[#6455E8]', taglineColor: 'text-[#D6336C]'},
];

export function ProjectsSection({repos}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const mobileCarouselRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef<number>(0);

  const closeModalButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilterValue>('all');
  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktopPinned, setIsDesktopPinned] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (selectedProject) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const raf = requestAnimationFrame(() => {
        closeModalButtonRef.current?.focus();
      });
      return () => {
        cancelAnimationFrame(raf);
        document.body.style.overflow = prevOverflow;
        lastFocusedRef.current?.focus();
      };
    }
  }, [selectedProject]);

  const allProjects = useMemo<EnrichedProject[]>(() => {
    return FEATURED_PROJECTS.map((project) => {
      const matchedRepo = repos.find(
        (r) => r.name.toLowerCase() === project.repoName.toLowerCase()
      );
      return {
        ...project,
        repoUrl: matchedRepo?.htmlUrl || null,
        liveUrl: matchedRepo?.homepage || project.fallbackLiveUrl || null,
        stars: matchedRepo ? matchedRepo.stargazersCount : null,
        language: matchedRepo?.language || null,
        pushedAt: matchedRepo?.pushedAt || null,
      };
    });
  }, [repos]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilterValue, number> = {
      all: allProjects.length,
      SaaS: 0,
      'Web Experience': 0,
      Productivity: 0,
    };
    for (const project of allProjects) {
      counts[project.filterCategory] += 1;
    }
    return counts;
  }, [allProjects]);

  const projects = useMemo<EnrichedProject[]>(() => {
    if (selectedCategory === 'all') return allProjects;
    return allProjects.filter((p) => p.filterCategory === selectedCategory);
  }, [allProjects, selectedCategory]);

  const handleCategoryChange = (category: CategoryFilterValue) => {
    setSelectedCategory(category);
    activeIndexRef.current = 0;
    setActiveIndex(0);
    if (trackRef.current) {
      gsap.set(trackRef.current, {x: 0});
    }
    if (mobileCarouselRef.current) {
      mobileCarouselRef.current.scrollTo({left: 0, behavior: 'auto'});
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    const wrapper = trackWrapperRef.current;
    const track = trackRef.current;
    if (!section || !wrapper || !track) return;

    gsap.set(track, {x: 0});
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const getDistance = () => {
        return Math.max(0, track.scrollWidth - wrapper.clientWidth);
      };

      if (projects.length <= 1 || getDistance() <= 24) {
        setIsDesktopPinned(false);
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = 'scaleX(1)';
        }
        return undefined;
      }

      setIsDesktopPinned(true);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0.08)';
      }

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          start: 'top top',
          end: () => `+=${Math.max(getDistance(), 650)}`,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              const scale = Math.max(0.08, self.progress);
              progressBarRef.current.style.transform = `scaleX(${scale})`;
            }
            const idx = Math.max(
              0,
              Math.min(projects.length - 1, Math.floor(self.progress * projects.length + 0.15))
            );
            if (idx !== activeIndexRef.current) {
              activeIndexRef.current = idx;
              setActiveIndex(idx);
            }
          },
        },
      });

      scrollTriggerRef.current = tween.scrollTrigger || null;

      return () => {
        scrollTriggerRef.current = null;
        setIsDesktopPinned(false);
      };
    });

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, [projects.length, selectedCategory]);

  const jumpToProject = (index: number) => {
    const clamped = Math.max(0, Math.min(projects.length - 1, index));
    if (isDesktopPinned && scrollTriggerRef.current) {
      const st = scrollTriggerRef.current;
      const ratio = projects.length > 1 ? clamped / (projects.length - 1) : 0;
      const targetY = st.start + (st.end - st.start) * ratio;
      window.scrollTo({top: targetY, behavior: 'smooth'});
      return;
    }

    if (mobileCarouselRef.current) {
      const el = mobileCarouselRef.current.children[clamped] as HTMLElement | undefined;
      if (el) {
        el.scrollIntoView({behavior: 'smooth', inline: 'start', block: 'nearest'});
      }
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);
    }
  };

  const handleMobileScroll = () => {
    const el = mobileCarouselRef.current;
    if (!el || el.children.length === 0) return;
    const firstCard = el.children[0] as HTMLElement;
    const step = firstCard.offsetWidth + 20;
    if (step > 0) {
      const idx = Math.max(0, Math.min(projects.length - 1, Math.round(el.scrollLeft / step)));
      if (idx !== activeIndexRef.current) {
        activeIndexRef.current = idx;
        setActiveIndex(idx);
      }
    }
  };

  const renderCard = (project: EnrichedProject, idx: number, isDesktopTrack: boolean) => {
    const imgFailed = failedImages[project.id];
    const accent = PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length];

    return (
      <article
        key={project.id}
        className={`${
          isDesktopTrack
            ? 'w-[760px] xl:w-[860px] shrink-0'
            : 'snap-start w-[calc(100vw-2rem)] sm:w-[82vw] md:w-[704px] shrink-0'
        } group flex flex-col rounded-3xl border border-[#E8E5EE] bg-white overflow-hidden hover:border-[#6455E8]/50 transition-all duration-200 shadow-card-editorial`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1">
          {/* Studio-framed Preview Stage with Vignette */}
          <div className={`md:col-span-7 p-3 sm:p-4 flex shadow-stage-inset ${accent.stage}`}>
            <button
              type="button"
              onClick={() => setSelectedProject(project)}
              aria-label={`Inspect ${project.name} details`}
              className="relative aspect-[16/10] md:aspect-auto md:min-h-[320px] w-full overflow-hidden rounded-2xl bg-[#171626] shadow-[0_16px_38px_-10px_rgba(23,22,38,0.42)] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
            >
              {!imgFailed ? (
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({...prev, [project.id]: true}))}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F1EEFF] via-white to-[#FDF0F5] p-6 text-center">
                  <Layers className="h-8 w-8 text-[#6455E8] mb-2" aria-hidden="true" />
                  <span className="font-display text-lg font-semibold text-[#171626]">
                    {project.name}
                  </span>
                </div>
              )}

              {/* Studio vignette inside project frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 vignette-media"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-xl border border-[#E8E5EE] bg-white/95 px-3 py-1.5 text-[11px] font-medium text-[#171626] shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                <span>Inspect</span>
                <ArrowUpRight className="h-3 w-3 text-[#D6336C]" />
              </span>
            </button>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between p-5 sm:p-7 lg:p-8 bg-white">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={`font-semibold ${accent.indexColor}`}>
                  {project.indexLabel} · {project.category}
                </span>
                {project.stars !== null && (
                  <span className="inline-flex items-center gap-1 tabular-nums text-[#5F5D73] font-medium">
                    <Star className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                    {project.stars}
                  </span>
                )}
              </div>

              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#171626] group-hover:text-[#6455E8] transition-colors">
                {project.name}
              </h3>

              <p className={`mt-2 text-xs font-medium ${accent.taglineColor} leading-relaxed`}>
                {project.tagline}
              </p>

              <p className="mt-3.5 sm:mt-4 text-sm text-[#5F5D73] leading-[1.65]">
                {project.description}
              </p>

              <p className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-[#E8E5EE] text-xs font-medium text-[#5F5D73] leading-relaxed">
                {project.stack.join(' · ')}
              </p>
            </div>

            <div className="mt-5 sm:mt-6 pt-4 border-t border-[#E8E5EE] flex flex-wrap items-center gap-2 sm:gap-2.5">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 px-3.5 sm:px-4 py-2.5 min-h-[42px] text-xs font-semibold text-white transition-all whitespace-nowrap shrink-0 shadow-[0_8px_20px_-4px_rgba(214,51,108,0.32)]"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex items-center rounded-xl border border-[#E8E5EE] px-3 py-2 text-xs text-[#5F5D73]">
                  Demo Unavailable
                </span>
              )}

              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-white px-3.5 sm:px-4 py-2.5 min-h-[42px] text-xs font-medium text-[#171626] transition-colors whitespace-nowrap shrink-0 shadow-xs"
                >
                  <FolderGit2 className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              ) : (
                <span className="inline-flex items-center rounded-xl border border-[#E8E5EE] px-3 py-2 text-xs text-[#5F5D73]">
                  Repo Syncing
                </span>
              )}

              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#6455E8] hover:text-[#D6336C] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-1 min-h-[42px]"
              >
                <span>Details</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative py-16 sm:py-20 lg:py-0 lg:min-h-screen flex flex-col justify-center border-t border-[#E8E5EE] overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 68% 55% at 50% 42%, rgba(254,243,225,0.75), rgba(241,238,255,0.55) 48%, transparent 74%)',
      }}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:pt-20">
        {/* Header + Project Quick Jump / Progress */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#B45309] mb-2">
              Featured Projects
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626]">
              Selected Works{' '}
              <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                Showcase.
              </em>
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0">
            {projects.map((p, idx) => {
              const isCurrent = activeIndex === idx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpToProject(idx)}
                  className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#6455E8] to-[#D6336C] text-white shadow-[0_8px_18px_-4px_rgba(100,85,232,0.3)]'
                      : 'bg-white text-[#5F5D73] border border-[#E8E5EE] hover:text-[#171626] hover:border-[#D6336C]/45 shadow-xs'
                  }`}
                >
                  {p.indexLabel} · {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filtering Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-6 flex overflow-x-auto sm:flex-wrap no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 items-center gap-2"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.value;
            const count = categoryCounts[tab.value];
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(tab.value)}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#171626] text-white shadow-[0_8px_18px_-4px_rgba(23,22,38,0.28)]'
                    : 'bg-white text-[#5F5D73] border border-[#E8E5EE] hover:text-[#171626] hover:border-[#6455E8]/45 shadow-xs'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-[#FDE68A]' : 'text-[#5F5D73]/80'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* GPU-composited Progress Bar */}
        <div className="mt-5 flex items-center gap-4">
          <div className="h-[3px] flex-1 rounded-full bg-[#E8E5EE] overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#6455E8] via-[#D6336C] to-[#F59E0B] transition-transform duration-200"
              style={{
                transform: isDesktopPinned
                  ? undefined
                  : `scaleX(${projects.length > 0 ? (activeIndex + 1) / projects.length : 1})`,
              }}
            />
          </div>
          <span className="text-xs font-semibold text-[#D6336C] tabular-nums shrink-0">
            {String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Desktop Pinned Horizontal Scroll Track */}
      <div
        ref={trackWrapperRef}
        className="hidden lg:block relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-8 overflow-visible"
      >
        <div
          key={selectedCategory}
          ref={trackRef}
          className="flex items-stretch gap-8 will-change-transform pr-12"
        >
          {projects.map((project, idx) => renderCard(project, idx, true))}
        </div>
      </div>

      {/* Mobile & Tablet Touch-Friendly Horizontal Snap Carousel */}
      <div className="lg:hidden mt-8">
        <div
          ref={mobileCarouselRef}
          onScroll={handleMobileScroll}
          className="flex items-stretch gap-5 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 pb-4 no-scrollbar"
        >
          {projects.map((project, idx) => renderCard(project, idx, false))}
        </div>

        <div className="mt-3 px-4 sm:px-6 flex items-center justify-between">
          <span className="text-xs font-medium text-[#5F5D73]">
            Swipe or step through projects
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToProject(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous project"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-white text-[#171626] hover:border-[#D6336C]/45 disabled:opacity-35 cursor-pointer shadow-xs"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => jumpToProject(activeIndex + 1)}
              disabled={activeIndex === projects.length - 1}
              aria-label="Next project"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-white text-[#171626] hover:border-[#D6336C]/45 disabled:opacity-35 cursor-pointer shadow-xs"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Project Details Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.16}}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-[#171626]/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              initial={{opacity: 0, scale: 0.96, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.96, y: 12}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E8E5EE] bg-white shadow-[0_34px_90px_-18px_rgba(23,22,38,0.36)] my-auto"
            >
              <button
                ref={closeModalButtonRef}
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/95 border border-[#E8E5EE] text-[#171626] hover:border-[#D6336C] transition-colors cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="bg-gradient-to-br from-[#F1EEFF] via-[#FDF0F5] to-[#FFF7ED] p-3 sm:p-4">
                <div className="relative aspect-[16/9] w-full rounded-xl bg-[#171626] overflow-hidden shrink-0 shadow-[0_14px_34px_-10px_rgba(23,22,38,0.35)]">
                  <img
                    src={selectedProject.image}
                    alt={selectedProject.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 vignette-media"
                  />
                </div>
              </div>

              <div className="p-5 sm:p-8">
                <p className="text-xs font-semibold text-[#6455E8]">
                  {selectedProject.indexLabel} · {selectedProject.category}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#171626]"
                >
                  {selectedProject.name}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#D6336C]">
                  {selectedProject.tagline}
                </p>
                <p className="mt-4 text-sm sm:text-base text-[#5F5D73] leading-[1.7]">
                  {selectedProject.description}
                </p>

                <div className="mt-6 pt-5 border-t border-[#E8E5EE]">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5F5D73] mb-3">
                    Key Focus Areas
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#171626]/90">
                    {selectedProject.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#D6336C] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E8E5EE] flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs font-medium text-[#5F5D73]">
                    {selectedProject.stack.join(' · ')}
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 px-4 py-2.5 text-xs font-semibold text-white transition-all shadow-[0_10px_22px_-6px_rgba(214,51,108,0.3)]"
                      >
                        <span>Open Live Demo</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {selectedProject.repoUrl && (
                      <a
                        href={selectedProject.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-white px-4 py-2.5 text-xs font-medium text-[#171626] transition-colors shadow-xs"
                      >
                        <FolderGit2 className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                        <span>View Source on GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
