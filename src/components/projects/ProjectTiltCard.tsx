import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react';
import {
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Globe,
  Layers,
  Play,
  Star,
} from 'lucide-react';
import {EASE_EDITORIAL, VIEWPORT_ONCE} from '../../lib/motion';
import type {ProjectItem} from '../../types/portfolio';

export interface EnrichedProject extends ProjectItem {
  repoUrl: string | null;
  liveUrl: string | null;
  stars: number | null;
  language: string | null;
  pushedAt: string | null;
}

export interface ProjectAccent {
  stage: string;
  indexColor: string;
  taglineColor: string;
  borderGlow: string;
}

interface ProjectTiltCardProps {
  project: EnrichedProject;
  accent: ProjectAccent;
  index: number;
  useNativeCarousel: boolean;
  isDesktop: boolean;
  reducedMotion: boolean;
  imageFailed: boolean;
  onImageError: (id: string) => void;
  onSelect: (project: EnrichedProject) => void;
}

function formatHostname(url: string | null): string {
  if (!url) return 'preview.local';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'live-preview';
  }
}

function getIsFinePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export const ProjectTiltCard = memo(function ProjectTiltCard({
  project,
  accent,
  index,
  useNativeCarousel,
  isDesktop,
  reducedMotion,
  imageFailed,
  onImageError,
  onSelect,
}: ProjectTiltCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const [finePointer, setFinePointer] = useState<boolean>(getIsFinePointer);
  const [hovered, setHovered] = useState(false);

  // Subtle GPU-composited 3D tilt (active only on fine mouse pointers when motion is enabled)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, {stiffness: 240, damping: 24, mass: 0.5});
  const rotateY = useSpring(rawRotateY, {stiffness: 240, damping: 24, mass: 0.5});
  const glareBackground = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(100, 85, 232, 0.08), transparent 65%)`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    const invalidateRect = () => {
      rectRef.current = null;
    };
    mq.addEventListener('change', sync);
    window.addEventListener('scroll', invalidateRect, {passive: true});
    window.addEventListener('resize', invalidateRect, {passive: true});
    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('scroll', invalidateRect);
      window.removeEventListener('resize', invalidateRect);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const canTilt = isDesktop && finePointer && !reducedMotion;
  const shouldAnimateDesktopCard = isDesktop && !reducedMotion && index < 2;
  const hostname = formatHostname(project.liveUrl);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!canTilt || e.pointerType !== 'mouse' || !cardRef.current) return;
      pointerPosRef.current = {x: e.clientX, y: e.clientY};
      if (rafRef.current !== null) return;

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const el = cardRef.current;
        if (!el) return;
        const rect = rectRef.current || el.getBoundingClientRect();
        rectRef.current = rect;
        const px = Math.max(0, Math.min(1, (pointerPosRef.current.x - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (pointerPosRef.current.y - rect.top) / rect.height));
        // Gentle 3.5deg max tilt so typography stays razor sharp
        rawRotateX.set((0.5 - py) * 5.5);
        rawRotateY.set((px - 0.5) * 6.5);
        glareX.set(px * 100);
        glareY.set(py * 100);
      });
    },
    [canTilt, glareX, glareY, rawRotateX, rawRotateY]
  );

  const handlePointerEnter = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') {
      if (cardRef.current) {
        rectRef.current = cardRef.current.getBoundingClientRect();
      }
      setHovered(true);
    }
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    rectRef.current = null;
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  }, [rawRotateX, rawRotateY]);

  const handleOpenPlayground = useCallback(() => {
    onSelect(project);
  }, [onSelect, project]);

  const handleImgErr = useCallback(() => {
    onImageError(project.id);
  }, [onImageError, project.id]);

  return (
    <motion.article
      ref={cardRef}
      initial={shouldAnimateDesktopCard ? {opacity: 0, y: 26, scale: 0.97} : false}
      whileInView={shouldAnimateDesktopCard ? {opacity: 1, y: 0, scale: 1} : undefined}
      viewport={shouldAnimateDesktopCard ? VIEWPORT_ONCE : undefined}
      transition={
        shouldAnimateDesktopCard
          ? {duration: 0.72, delay: index * 0.1, ease: EASE_EDITORIAL}
          : undefined
      }
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={
        canTilt
          ? {
              transformPerspective: 1200,
              rotateX,
              rotateY,
            }
          : undefined
      }
      className={`${
        useNativeCarousel ? 'snap-start ' : ''
      }relative w-[calc(100cqw-1.25rem)] sm:w-[min(560px,calc(100cqw-2rem))] lg:w-[780px] xl:w-[880px] shrink-0 group flex flex-col rounded-2xl sm:rounded-3xl border border-[#E8E5EE] bg-white overflow-hidden lg:hover:border-[#6455E8]/55 transition-colors duration-200 shadow-card-editorial`}
    >
      {/* Subtle interactive cursor sheen on fine-pointer desktop */}
      {canTilt && (
        <motion.div
          aria-hidden="true"
          style={{background: glareBackground, opacity: hovered ? 1 : 0}}
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 flex-1 relative z-10">
        {/* Animated Browser-Window Mockup Stage */}
        <div
          className={`md:col-span-7 p-3 sm:p-4 lg:p-5 flex items-center justify-center shadow-stage-inset ${accent.stage}`}
        >
          <button
            type="button"
            onClick={handleOpenPlayground}
            aria-label={`Open ${project.name} in Project Playground`}
            className="relative w-full overflow-hidden rounded-xl sm:rounded-2xl border border-[#171626]/12 bg-white shadow-[0_16px_34px_-12px_rgba(23,22,38,0.28)] cursor-pointer text-left active:scale-[0.99] transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
          >
            {/* Browser Chrome Header */}
            <div className="relative flex items-center justify-between gap-2 border-b border-[#E8E5EE] bg-[#F8F7FA] px-3 py-2">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F43F5E]/75 group-hover:bg-[#F43F5E] transition-colors" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/75 group-hover:bg-[#F59E0B] transition-colors" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]/75 group-hover:bg-[#10B981] transition-colors" />
              </div>

              <div className="flex items-center gap-1.5 rounded-md border border-[#E8E5EE] bg-white px-2.5 py-0.5 text-[10px] sm:text-[11px] font-mono text-[#5F5D73] max-w-[64%] truncate">
                <Globe className="h-3 w-3 shrink-0 text-[#6455E8]" aria-hidden="true" />
                <span className="truncate">{hostname}</span>
              </div>

              <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-[#6455E8] group-hover:text-[#3478F6] transition-colors whitespace-nowrap shrink-0">
                <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                <span className="hidden sm:inline">Preview</span>
              </span>

              {/* Animated browser loading hairline on card hover */}
              {!reducedMotion && (
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{scaleX: hovered ? 1 : 0, opacity: hovered ? 1 : 0}}
                  transition={{duration: 0.36, ease: EASE_EDITORIAL}}
                  className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#6455E8] via-[#3478F6] to-[#D6336C]"
                />
              )}
            </div>

            {/* Project Thumbnail inside Browser Viewport */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#171626]">
              {!imageFailed ? (
                <motion.img
                  src={project.image}
                  alt={project.imageAlt}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  initial={reducedMotion ? false : {opacity: 0.88, scale: 1.04}}
                  whileInView={reducedMotion ? undefined : {opacity: 1, scale: 1}}
                  viewport={VIEWPORT_ONCE}
                  transition={{duration: 0.65, ease: EASE_EDITORIAL}}
                  onError={handleImgErr}
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out lg:group-hover:scale-[1.03]"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F1EEFF] via-white to-[#FDF0F5] p-6 text-center">
                  <Layers className="h-8 w-8 text-[#6455E8] mb-2" aria-hidden="true" />
                  <span className="font-display text-lg font-semibold text-[#171626]">
                    {project.name}
                  </span>
                </div>
              )}

              {/* Subtle bottom scrim & hover action badge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171626]/28 via-transparent to-transparent opacity-60 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/95 backdrop-blur-xs px-3 py-1.5 text-[11px] font-semibold text-[#171626] shadow-md opacity-95 lg:opacity-0 lg:translate-y-1 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-[opacity,transform] duration-200"
              >
                <span>Open Playground</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6455E8]" />
              </span>
            </div>
          </button>
        </div>

        {/* Project Summary, Tech Badges & Real Actions */}
        <div className="md:col-span-5 flex flex-col justify-between p-4 sm:p-6 lg:p-7 bg-white">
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

            <h3 className="mt-1.5 sm:mt-2.5 font-display text-xl sm:text-2xl lg:text-[28px] font-semibold tracking-[-0.02em] text-[#171626] lg:group-hover:text-[#6455E8] transition-colors">
              {project.name}
            </h3>

            <p
              className={`mt-1 sm:mt-1.5 text-xs font-medium ${accent.taglineColor} leading-relaxed line-clamp-1 sm:line-clamp-none`}
            >
              {project.tagline}
            </p>

            <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-[#5F5D73] leading-[1.6] line-clamp-2 sm:line-clamp-3 md:line-clamp-none">
              {project.description}
            </p>

            {/* Technology Badges */}
            <div
              aria-label={`${project.name} technologies`}
              className="mt-3 sm:mt-4 pt-2.5 sm:pt-3.5 border-t border-[#E8E5EE] flex flex-wrap gap-1.5"
            >
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center rounded-lg border border-[#E8E5EE] bg-[#F8F7FA] px-2.5 py-1 text-[11px] font-medium text-[#171626]/85 group-hover:border-[#B6A7FF]/50 transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 sm:mt-5 pt-2.5 sm:pt-4 border-t border-[#E8E5EE] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 active:scale-[0.97] px-3.5 sm:px-4 py-2 min-h-[44px] text-xs font-semibold text-white transition-all whitespace-nowrap shrink-0 shadow-[0_8px_18px_-6px_rgba(100,85,232,0.4)]"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex items-center rounded-xl border border-[#E8E5EE] px-3 py-2 min-h-[44px] text-xs text-[#5F5D73] whitespace-nowrap">
                  Demo Unavailable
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
              onClick={handleOpenPlayground}
              className="md:ml-auto inline-flex items-center gap-1 rounded-xl px-2.5 py-2 min-h-[44px] text-xs font-semibold text-[#6455E8] hover:text-[#3478F6] active:scale-95 transition-[transform,color] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
});
