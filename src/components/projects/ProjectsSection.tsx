import {memo, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {motion} from 'motion/react';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {FEATURED_PROJECTS} from '../../data/portfolioData';
import {MaskHeading} from '../ui/MotionPrimitives';
import {EASE_EDITORIAL, SPRING_TACTILE, VIEWPORT_ONCE} from '../../lib/motion';
import {useAvatarGuideActions} from '../avatar/SectionContextManager';
import {
  ProjectTiltCard,
  type EnrichedProject,
  type ProjectAccent,
} from './ProjectTiltCard';
import {ProjectPlaygroundModal} from './ProjectPlaygroundModal';
import type {
  GitHubRepoSummary,
  ProjectFilterCategory,
} from '../../types/portfolio';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize: true});

interface ProjectsSectionProps {
  repos: GitHubRepoSummary[];
}

type CategoryFilterValue = 'all' | ProjectFilterCategory;

const CATEGORY_TABS: {value: CategoryFilterValue; label: string}[] = [
  {value: 'all', label: 'All Projects'},
  {value: 'SaaS', label: 'SaaS'},
  {value: 'Web Experience', label: 'Web Experience'},
  {value: 'Productivity', label: 'Productivity'},
];

const PROJECT_ACCENTS: ProjectAccent[] = [
  {stage: 'bg-[#F1EEFF]', indexColor: 'text-[#6455E8]', taglineColor: 'text-[#D6336C]', borderGlow: '#6455E8'},
  {stage: 'bg-[#FDF0F5]', indexColor: 'text-[#D6336C]', taglineColor: 'text-[#B45309]', borderGlow: '#D6336C'},
  {stage: 'bg-[#ECFDF5]', indexColor: 'text-[#047857]', taglineColor: 'text-[#6455E8]', borderGlow: '#059669'},
  {stage: 'bg-[#FFF7ED]', indexColor: 'text-[#B45309]', taglineColor: 'text-[#047857]', borderGlow: '#D97706'},
  {stage: 'bg-[#F1EEFF]', indexColor: 'text-[#6455E8]', taglineColor: 'text-[#D6336C]', borderGlow: '#6455E8'},
];

export const ProjectsSection = memo(function ProjectsSection({
  repos,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const prevBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeIndexRef = useRef<number>(0);
  const lastSyncedKeyRef = useRef<string>('');
  const lastSyncedScaleRef = useRef<number>(-1);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilterValue>('all');
  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const {triggerReaction} = useAvatarGuideActions();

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
    if (selectedProject) {
      triggerReaction({
        label: `Project Playground · ${selectedProject.name}`,
        message: `Exploring ${selectedProject.name} in the Project Playground—toggle live preview, mobile/desktop frames, stack details, and repo links.`,
        animationState: 'explaining',
      });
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

  const syncDomProgress = useCallback((idx: number, total: number, progressRatio?: number) => {
    const clampedIdx = Math.max(0, Math.min(total - 1, idx));
    activeIndexRef.current = clampedIdx;

    const syncKey = `${clampedIdx}:${total}`;
    if (lastSyncedKeyRef.current !== syncKey) {
      lastSyncedKeyRef.current = syncKey;
      if (counterRef.current) {
        counterRef.current.textContent = `${String(clampedIdx + 1).padStart(2, '0')} / ${String(
          total
        ).padStart(2, '0')}`;
      }
      if (prevBtnRef.current) {
        prevBtnRef.current.disabled = clampedIdx <= 0;
      }
      if (nextBtnRef.current) {
        nextBtnRef.current.disabled = clampedIdx >= total - 1;
      }
    }

    if (progressBarRef.current) {
      const scale =
        progressRatio !== undefined
          ? Math.max(0.08, Math.min(1, progressRatio))
          : total > 0
            ? (clampedIdx + 1) / total
            : 1;
      if (Math.abs(scale - lastSyncedScaleRef.current) > 0.002) {
        lastSyncedScaleRef.current = scale;
        progressBarRef.current.style.transform = `scale3d(${scale}, 1, 1)`;
      }
    }
  }, []);

  const handleCategoryChange = useCallback((category: CategoryFilterValue) => {
    setSelectedCategory(category);
    activeIndexRef.current = 0;
    if (trackRef.current) {
      gsap.set(trackRef.current, {x: 0});
    }
    if (trackWrapperRef.current) {
      trackWrapperRef.current.scrollLeft = 0;
    }
  }, []);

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
  }, [projects.length, selectedCategory, syncDomProgress, useNativeCarousel]);

  const jumpToProject = useCallback(
    (index: number) => {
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
    },
    [projects.length, syncDomProgress, useNativeCarousel]
  );

  const handleNativeHorizontalScroll = useCallback(() => {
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
  }, [projects.length, syncDomProgress, useNativeCarousel]);

  const handleImageError = useCallback((id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : {...prev, [id]: true}));
  }, []);

  const handleSelectProject = useCallback((proj: EnrichedProject) => {
    setSelectedProject(proj);
  }, []);

  const handleClosePlayground = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const handlePrevProject = useCallback(() => {
    jumpToProject(activeIndexRef.current - 1);
  }, [jumpToProject]);

  const handleNextProject = useCallback(() => {
    jumpToProject(activeIndexRef.current + 1);
  }, [jumpToProject]);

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
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <motion.p
              initial={{opacity: 0, y: 12}}
              whileInView={{opacity: 1, y: 0}}
              viewport={VIEWPORT_ONCE}
              transition={{duration: 0.62, ease: EASE_EDITORIAL}}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#B45309] mb-1.5"
            >
              Project Playground · Featured Projects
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
          <p className="hidden md:block max-w-md text-xs sm:text-sm text-[#5F5D73] leading-relaxed">
            Select any browser mockup to inspect interactive previews, viewport frames, tech stacks, and verified repository links.
          </p>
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
                className={`relative inline-flex items-center justify-between sm:justify-start gap-2 px-3.5 sm:px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium active:scale-[0.98] transition-[transform,color,border-color] duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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
                onClick={handlePrevProject}
                aria-label="Previous project"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-white text-[#171626] hover:border-[#6455E8]/45 disabled:opacity-35 active:scale-95 cursor-pointer shadow-xs transition-[transform,border-color,opacity]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                ref={nextBtnRef}
                type="button"
                onClick={handleNextProject}
                aria-label="Next project"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-white text-[#171626] hover:border-[#6455E8]/45 disabled:opacity-35 active:scale-95 cursor-pointer shadow-xs transition-[transform,border-color,opacity]"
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
              {projects.map((project, idx) => (
                <ProjectTiltCard
                  key={project.id}
                  project={project}
                  accent={PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length]}
                  index={idx}
                  useNativeCarousel={useNativeCarousel}
                  isDesktop={isDesktop}
                  reducedMotion={reducedMotion}
                  imageFailed={Boolean(failedImages[project.id])}
                  onImageError={handleImageError}
                  onSelect={handleSelectProject}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Project Playground Preview Panel (portaled to document.body) */}
      <ProjectPlaygroundModal
        projects={allProjects}
        selectedProject={selectedProject}
        onSelectProject={handleSelectProject}
        onClose={handleClosePlayground}
      />
    </section>
  );
});
