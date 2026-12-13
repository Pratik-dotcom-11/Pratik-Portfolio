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
import {MaskHeading} from '../ui/MotionPrimitives';
import {EASE_EDITORIAL, SPRING_TACTILE, VIEWPORT_ONCE} from '../../lib/motion';
import {useAvatarGuide} from '../avatar/SectionContextManager';
import type {
  GitHubRepoSummary,
  ProjectFilterCategory,
  ProjectItem,
} from '../../types/portfolio';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize: true});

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
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const prevBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeIndexRef = useRef<number>(0);

  const closeModalButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilterValue>('all');
  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const {triggerReaction} = useAvatarGuide();

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const syncMotion = () => setReducedMotion(mq.matches);
    const syncDesktop = () => setIsDesktop(mqDesktop.matches);
    syncMotion();
    syncDesktop();
    mq.addEventListener('change', syncMotion);
    mqDesktop.addEventListener('change', syncDesktop);
    return () => {
      mq.removeEventListener('change', syncMotion);
      mqDesktop.removeEventListener('change', syncDesktop);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (selectedProject) {
      triggerReaction({
        label: `Project · ${selectedProject.name}`,
        message: `Take a look at ${selectedProject.name}—you can inspect its stack, highlights, and live links here.`,
        animationState: 'explaining',
      });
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
  }, [selectedProject, triggerReaction]);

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

  const useNativeCarousel = reducedMotion;

  const syncDomProgress = (idx: number, total: number, progressRatio?: number) => {
    const clampedIdx = Math.max(0, Math.min(total - 1, idx));
    activeIndexRef.current = clampedIdx;

    if (counterRef.current) {
      counterRef.current.textContent = `${String(clampedIdx + 1).padStart(2, '0')} / ${String(
        total
      ).padStart(2, '0')}`;
    }

    if (progressBarRef.current) {
      const scale =
        progressRatio !== undefined
          ? Math.max(0.08, Math.min(1, progressRatio))
          : total > 0
            ? (clampedIdx + 1) / total
            : 1;
      progressBarRef.current.style.transform = `scale3d(${scale}, 1, 1)`;
    }

    if (prevBtnRef.current) {
      prevBtnRef.current.disabled = clampedIdx <= 0;
    }
    if (nextBtnRef.current) {
      nextBtnRef.current.disabled = clampedIdx >= total - 1;
    }
  };

  const handleCategoryChange = (category: CategoryFilterValue) => {
    setSelectedCategory(category);
    activeIndexRef.current = 0;
    if (trackRef.current) {
      gsap.set(trackRef.current, {x: 0});
    }
    if (trackWrapperRef.current) {
      trackWrapperRef.current.scrollLeft = 0;
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    const wrapper = trackWrapperRef.current;
    const track = trackRef.current;
    if (!section || !wrapper || !track) return;

    gsap.ticker.lagSmoothing(0);
    gsap.set(track, {x: 0, force3D: true});
    syncDomProgress(0, projects.length, projects.length <= 1 ? 1 : 0.08);

    // Run GSAP horizontal scroll scrub on both mobile and desktop (only skip if reduced motion or <= 1 card)
    if (useNativeCarousel || projects.length <= 1) {
      scrollTriggerRef.current = null;
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(raf);
    }

    const mm = gsap.matchMedia();

    const getDistance = () => {
      const styles = window.getComputedStyle(wrapper);
      const padX =
        (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
      const visibleWidth = Math.max(240, wrapper.clientWidth - padX);
      return Math.max(0, track.scrollWidth - visibleWidth);
    };

    const mountHorizontalScroll = (minScrollDistance: number) => {
      const dist = getDistance();
      if (dist <= 20) {
        syncDomProgress(0, projects.length, 1);
        return undefined;
      }

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: section,
          pin: true,
          pinSpacing: true,
          scrub: 0.15,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          start: 'top top',
          end: () => `+=${Math.max(getDistance(), minScrollDistance)}`,
          onUpdate: (self) => {
            const idx = Math.max(
              0,
              Math.min(projects.length - 1, Math.round(self.progress * Math.max(1, projects.length - 1)))
            );
            syncDomProgress(idx, projects.length, self.progress);
          },
        },
      });

      scrollTriggerRef.current = tween.scrollTrigger || null;

      return () => {
        scrollTriggerRef.current = null;
      };
    };

    mm.add('(min-width: 1024px)', () => mountHorizontalScroll(680));
    mm.add('(max-width: 1023px)', () => mountHorizontalScroll(560));

    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(raf);
      mm.revert();
    };
  }, [projects.length, selectedCategory, useNativeCarousel]);

  const jumpToProject = (index: number) => {
    const clamped = Math.max(0, Math.min(projects.length - 1, index));

    if (!useNativeCarousel && scrollTriggerRef.current) {
      const st = scrollTriggerRef.current;
      const ratio = projects.length > 1 ? clamped / (projects.length - 1) : 0;
      const targetY = st.start + (st.end - st.start) * ratio;
      window.scrollTo({top: targetY, behavior: 'smooth'});
      return;
    }

    if (trackWrapperRef.current && trackRef.current) {
      const card = trackRef.current.children[clamped] as HTMLElement | undefined;
      if (card) {
        const targetLeft = Math.max(0, card.offsetLeft - trackRef.current.offsetLeft);
        trackWrapperRef.current.scrollTo({left: targetLeft, behavior: 'smooth'});
      }
      syncDomProgress(clamped, projects.length);
    }
  };

  const handleNativeHorizontalScroll = () => {
    if (!useNativeCarousel) return;
    const wrapper = trackWrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track || track.children.length === 0) return;

    const maxScroll = Math.max(1, wrapper.scrollWidth - wrapper.clientWidth);
    const ratio = Math.max(0, Math.min(1, wrapper.scrollLeft / maxScroll));
    const idx = Math.max(
      0,
      Math.min(projects.length - 1, Math.round(ratio * Math.max(1, projects.length - 1)))
    );
    syncDomProgress(idx, projects.length, projects.length <= 1 ? 1 : Math.max(0.08, ratio));
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative min-h-screen pt-[4.5rem] pb-4 sm:pt-24 sm:pb-12 lg:py-0 flex flex-col justify-center border-t border-[#E8E5EE] overflow-x-clip"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 68% 55% at 50% 42%, rgba(254,243,225,0.75), rgba(241,238,255,0.55) 48%, transparent 74%)',
      }}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:pt-16">
        {/* Section Header */}
        <div>
          <motion.p
            initial={{opacity: 0, y: 12}}
            whileInView={{opacity: 1, y: 0}}
            viewport={VIEWPORT_ONCE}
            transition={{duration: 0.62, ease: EASE_EDITORIAL}}
            className="text-xs font-semibold tracking-[0.14em] uppercase text-[#B45309] mb-1.5"
          >
            Featured Projects
          </motion.p>
          <MaskHeading delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626] leading-[1.08]">
              Selected Works{' '}
              <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                Showcase.
              </em>
            </h2>
          </MaskHeading>
        </div>

        {/* Category Filtering Tabs with Spring Active Indicator */}
        <motion.div
          initial={{opacity: 0, y: 16}}
          whileInView={{opacity: 1, y: 0}}
          viewport={VIEWPORT_ONCE}
          transition={{duration: 0.64, delay: 0.14, ease: EASE_EDITORIAL}}
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-3 sm:mt-5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2"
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
                className={`relative inline-flex items-center justify-between sm:justify-start gap-2 px-3.5 sm:px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'bg-white text-[#5F5D73] border border-[#E8E5EE] hover:text-[#171626] hover:border-[#6455E8]/45 shadow-xs'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="projects-category-active"
                    transition={SPRING_TACTILE}
                    className="absolute inset-0 rounded-xl bg-[#171626] shadow-[0_6px_16px_-4px_rgba(23,22,38,0.24)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 text-[11px] tabular-nums ${
                    active ? 'text-[#FDE68A]' : 'text-[#5F5D73]/80'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </motion.div>

        {/* GPU-composited Progress Bar + Step Controls */}
        <div className="mt-4 flex items-center gap-3 sm:gap-4">
          <div className="h-[3px] flex-1 rounded-full bg-[#E8E5EE] overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#6455E8] via-[#D6336C] to-[#F59E0B] will-change-transform"
              style={{transform: 'scale3d(0.08, 1, 1)'}}
            />
          </div>
          <span
            ref={counterRef}
            className="text-xs font-semibold text-[#D6336C] tabular-nums shrink-0"
          >
            01 / {String(projects.length).padStart(2, '0')}
          </span>
          {projects.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                ref={prevBtnRef}
                type="button"
                onClick={() => jumpToProject(activeIndexRef.current - 1)}
                aria-label="Previous project"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-white text-[#171626] hover:border-[#6455E8]/45 disabled:opacity-35 active:scale-95 cursor-pointer shadow-xs transition-all"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                ref={nextBtnRef}
                type="button"
                onClick={() => jumpToProject(activeIndexRef.current + 1)}
                aria-label="Next project"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-white text-[#171626] hover:border-[#6455E8]/45 disabled:opacity-35 active:scale-95 cursor-pointer shadow-xs transition-all"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal Showcase Track: Touch Swipe Carousel on Mobile/Tablet (<1024px), GSAP Scroll Scrub on Desktop (>=1024px) */}
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-3.5 sm:mt-7">
        <div className="w-full [container-type:inline-size]">
          <div
            ref={trackWrapperRef}
            onScroll={handleNativeHorizontalScroll}
            className={
              useNativeCarousel
                ? 'overflow-x-auto snap-x snap-mandatory touch-pan-x no-scrollbar scroll-smooth pb-3'
                : 'overflow-visible'
            }
          >
            <div
              key={selectedCategory}
              ref={trackRef}
              className="flex items-stretch gap-4 sm:gap-6 lg:gap-8 lg:pr-12 w-max will-change-transform transform-gpu"
            >
              {projects.map((project, idx) => {
                const imgFailed = failedImages[project.id];
                const accent = PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length];
                const shouldAnimateDesktopCard = isDesktop && !reducedMotion && idx < 2;

                return (
                  <motion.article
                    key={project.id}
                    initial={shouldAnimateDesktopCard ? {opacity: 0, y: 26, scale: 0.97} : false}
                    whileInView={shouldAnimateDesktopCard ? {opacity: 1, y: 0, scale: 1} : undefined}
                    viewport={shouldAnimateDesktopCard ? VIEWPORT_ONCE : undefined}
                    transition={
                      shouldAnimateDesktopCard
                        ? {duration: 0.72, delay: idx * 0.1, ease: EASE_EDITORIAL}
                        : undefined
                    }
                    className={`${
                      useNativeCarousel ? 'snap-start ' : ''
                    }w-[calc(100cqw-1.25rem)] sm:w-[min(560px,calc(100cqw-2rem))] lg:w-[760px] xl:w-[860px] shrink-0 group flex flex-col rounded-2xl sm:rounded-3xl border border-[#E8E5EE] bg-white overflow-hidden lg:hover:border-[#6455E8]/50 transition-[border-color,transform] duration-200 shadow-card-editorial transform-gpu [contain:layout_paint]`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 flex-1">
                      {/* Studio-framed Preview Stage with Vignette */}
                      <div className={`md:col-span-7 p-3 sm:p-4 flex shadow-stage-inset ${accent.stage}`}>
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          aria-label={`Inspect ${project.name} details`}
                          className="relative aspect-[16/9] max-h-[150px] sm:max-h-[220px] md:max-h-none md:aspect-auto md:min-h-[320px] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#171626] shadow-[0_12px_28px_-10px_rgba(23,22,38,0.36)] cursor-pointer text-left active:scale-[0.99] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                        >
                          {!imgFailed ? (
                            <img
                              src={project.image}
                              alt={project.imageAlt}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({...prev, [project.id]: true}))
                              }
                              className="h-full w-full object-cover transition-transform duration-500 ease-out lg:group-hover:scale-[1.04]"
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
                            className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1 rounded-xl border border-[#E8E5EE] bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#171626] shadow-sm opacity-95 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200"
                          >
                            <span>Inspect</span>
                            <ArrowUpRight className="h-3 w-3 text-[#D6336C]" />
                          </span>
                        </button>
                      </div>

                      <div className="md:col-span-5 flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-white">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className={`font-semibold truncate ${accent.indexColor}`}>
                              {project.indexLabel} · {project.category}
                            </span>
                            {project.stars !== null && (
                              <span className="inline-flex items-center gap-1 tabular-nums text-[#5F5D73] font-medium shrink-0">
                                <Star className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                                {project.stars}
                              </span>
                            )}
                          </div>

                          <h3 className="mt-1.5 sm:mt-3 font-display text-xl sm:text-2xl lg:text-3xl font-semibold tracking-[-0.02em] text-[#171626] lg:group-hover:text-[#6455E8] transition-colors">
                            {project.name}
                          </h3>

                          <p className={`mt-1 sm:mt-2 text-xs font-medium ${accent.taglineColor} leading-relaxed line-clamp-1 sm:line-clamp-none`}>
                            {project.tagline}
                          </p>

                          <p className="mt-2 sm:mt-3.5 text-xs sm:text-sm text-[#5F5D73] leading-[1.6] line-clamp-2 sm:line-clamp-3 md:line-clamp-none">
                            {project.description}
                          </p>

                          <p className="mt-2.5 sm:mt-4 pt-2.5 sm:pt-3.5 border-t border-[#E8E5EE] text-[11px] sm:text-xs font-medium text-[#5F5D73] leading-relaxed truncate sm:whitespace-normal">
                            {project.stack.join(' · ')}
                          </p>
                        </div>

                        <div className="mt-2.5 sm:mt-5 pt-2.5 sm:pt-4 border-t border-[#E8E5EE] flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            {project.liveUrl ? (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.97] px-3.5 sm:px-4 py-2 min-h-[44px] text-xs font-semibold text-white transition-all whitespace-nowrap shrink-0 shadow-sm"
                              >
                                <span>Live Demo</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="inline-flex items-center rounded-xl border border-[#E8E5EE] px-3 py-2 min-h-[44px] text-xs text-[#5F5D73] whitespace-nowrap">
                                Demo Soon
                              </span>
                            )}

                            {project.repoUrl ? (
                              <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-white active:scale-[0.97] px-3.5 sm:px-4 py-2 min-h-[44px] text-xs font-medium text-[#171626] transition-all whitespace-nowrap shrink-0"
                              >
                                <FolderGit2 className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                                <span>GitHub</span>
                              </a>
                            ) : (
                              <span className="inline-flex items-center rounded-xl border border-[#E8E5EE] px-3 py-2 min-h-[44px] text-xs text-[#5F5D73] whitespace-nowrap">
                                Repo Syncing
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="md:ml-auto inline-flex items-center gap-1 rounded-xl px-2.5 py-2 min-h-[44px] text-xs font-semibold text-[#6455E8] hover:text-[#D6336C] active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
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
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.97] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white transition-all shadow-[0_10px_22px_-6px_rgba(214,51,108,0.3)]"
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
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-white active:scale-[0.97] px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#171626] transition-all shadow-xs"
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
