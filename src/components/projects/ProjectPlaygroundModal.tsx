import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderGit2,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Monitor,
  Smartphone,
  Star,
  X,
} from 'lucide-react';
import {EASE_EDITORIAL, EASE_SMOOTH} from '../../lib/motion';
import {lockBodyScroll} from '../../lib/scrollLock';
import type {EnrichedProject} from './ProjectTiltCard';

// Verified live deployments whose HTTP headers allow safe cross-origin iframe embedding
const EMBEDDABLE_PROJECT_IDS = new Set<string>(['cafeos', 'digital-diya']);

type ViewportMode = 'desktop' | 'mobile';
type PreviewMode = 'screenshot' | 'live';

interface ProjectPlaygroundModalProps {
  projects: EnrichedProject[];
  selectedProject: EnrichedProject | null;
  onSelectProject: (project: EnrichedProject) => void;
  onClose: () => void;
}

function getDisplayUrl(url: string | null, fallbackId: string): string {
  if (!url) return `https://${fallbackId}.portfolio.local`;
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

export const ProjectPlaygroundModal = memo(function ProjectPlaygroundModal({
  projects,
  selectedProject,
  onSelectProject,
  onClose,
}: ProjectPlaygroundModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('screenshot');
  const [iframeLoading, setIframeLoading] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [imageError, setImageError] = useState(false);

  const currentIndex = selectedProject
    ? projects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const canEmbedLive = Boolean(
    selectedProject &&
      selectedProject.liveUrl &&
      EMBEDDABLE_PROJECT_IDS.has(selectedProject.id)
  );

  // Reset preview state cleanly when switching between projects
  useEffect(() => {
    if (!selectedProject) return;
    setPreviewMode('screenshot');
    setIframeLoading(false);
    setIframeError(false);
    setImageError(false);
  }, [selectedProject?.id]);

  // Body scroll lock, focus restoration, and keyboard navigation (Escape / Left / Right)
  useEffect(() => {
    if (!selectedProject) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockBodyScroll();

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({preventScroll: true});
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (projects.length <= 1) return;
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag === 'IFRAME') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = (currentIndex + 1) % projects.length;
        onSelectProject(projects[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = (currentIndex - 1 + projects.length) % projects.length;
        onSelectProject(projects[prevIdx]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      unlockScroll();
      const prev = lastFocusedRef.current;
      if (prev && document.contains(prev)) {
        prev.focus({preventScroll: true});
      }
    };
  }, [currentIndex, onClose, onSelectProject, projects, selectedProject]);

  const handleStepProject = useCallback(
    (delta: number) => {
      if (projects.length <= 1 || currentIndex === -1) return;
      const nextIdx = (currentIndex + delta + projects.length) % projects.length;
      onSelectProject(projects[nextIdx]);
    },
    [currentIndex, onSelectProject, projects]
  );

  const handleSwitchPreviewMode = useCallback(
    (mode: PreviewMode) => {
      setPreviewMode(mode);
      if (mode === 'live' && canEmbedLive) {
        setIframeLoading(true);
        setIframeError(false);
      }
    },
    [canEmbedLive]
  );

  const content = (
    <AnimatePresence>
      {selectedProject && (
        <motion.div
          key="project-playground-backdrop"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0, pointerEvents: 'none', transition: {duration: prefersReducedMotion ? 0.08 : 0.18, ease: EASE_SMOOTH}}}
          transition={{duration: prefersReducedMotion ? 0.08 : 0.2, ease: EASE_SMOOTH}}
          onClick={onClose}
          className="fixed inset-0 z-[65] flex items-start sm:items-center justify-center bg-[#15172C]/58 backdrop-blur-[6px] p-2.5 sm:p-5 overflow-y-auto overscroll-contain will-change-[opacity] transform-gpu"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-playground-title"
            data-project-playground-modal="true"
            initial={
              prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96, y: 14}
            }
            animate={
              prefersReducedMotion ? {opacity: 1} : {opacity: 1, scale: 1, y: 0}
            }
            exit={
              prefersReducedMotion
                ? {opacity: 0}
                : {
                    opacity: 0,
                    scale: 0.97,
                    y: 8,
                    transition: {duration: 0.18, ease: EASE_SMOOTH},
                  }
            }
            transition={
              prefersReducedMotion
                ? {duration: 0.1}
                : {
                    type: 'spring',
                    stiffness: 360,
                    damping: 32,
                    mass: 0.78,
                    opacity: {duration: 0.2, ease: EASE_SMOOTH},
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-6xl max-h-[92dvh] flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E7E9F1] bg-white shadow-[0_38px_95px_-20px_rgba(21,23,44,0.44)] my-auto transform-gpu will-change-[transform,opacity]"
          >
            {/* Top Header & Project Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E7E9F1] bg-[#F7F8FC]/90 px-3.5 py-2.5 sm:px-5 sm:py-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6455E8] whitespace-nowrap">
                  Project Playground
                </span>
                <span aria-hidden="true" className="text-[#CBD5E1] hidden sm:inline">
                  ·
                </span>
                {/* Interactive Project Tabs for seamless switching */}
                <div
                  role="tablist"
                  aria-label="Switch project preview"
                  className="hidden md:flex items-center gap-1 overflow-x-auto no-scrollbar"
                >
                  {projects.map((proj) => {
                    const active = proj.id === selectedProject.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onSelectProject(proj)}
                        className={`relative rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                          active
                            ? 'bg-white text-[#15172C] shadow-xs ring-1 ring-[#B6A7FF]/60'
                            : 'text-[#64748B] hover:text-[#15172C] hover:bg-white/60'
                        }`}
                      >
                        {proj.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 ml-auto shrink-0">
                {projects.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStepProject(-1)}
                      aria-label="Previous project in playground"
                      className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#E7E9F1] bg-white text-[#15172C] hover:border-[#6455E8]/45 active:scale-95 transition-[transform,border-color,color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepProject(1)}
                      aria-label="Next project in playground"
                      className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#E7E9F1] bg-white text-[#15172C] hover:border-[#6455E8]/45 active:scale-95 transition-[transform,border-color,color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close project playground"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#E7E9F1] bg-white text-[#15172C] hover:border-[#D6336C]/50 hover:text-[#D6336C] active:scale-95 transition-[transform,border-color,color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile horizontal project switcher */}
            {projects.length > 1 && (
              <div className="flex md:hidden items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[#E7E9F1] bg-white px-3.5 py-2 shrink-0">
                {projects.map((proj) => {
                  const active = proj.id === selectedProject.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onSelectProject(proj)}
                      className={`rounded-lg px-3 py-1.5 min-h-[36px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#6455E8] text-white'
                          : 'border border-[#E7E9F1] bg-[#F7F8FC] text-[#64748B]'
                      }`}
                    >
                      {proj.name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Interactive Playground Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selectedProject.id}
                  initial={
                    prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 10}
                  }
                  animate={
                    prefersReducedMotion ? {opacity: 1} : {opacity: 1, y: 0}
                  }
                  exit={
                    prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: -8}
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.06 : 0.13,
                    ease: EASE_EDITORIAL,
                  }}
                  className="grid grid-cols-1 lg:grid-cols-12"
                >
                  {/* Left: Interactive Animated Browser Window */}
                  <div className="lg:col-span-7 bg-[#F7F8FC] p-3 sm:p-5 lg:p-6 border-b lg:border-b-0 lg:border-r border-[#E7E9F1] flex flex-col">
                    <div className="relative flex flex-col overflow-hidden rounded-2xl border border-[#E7E9F1] bg-white shadow-[0_18px_42px_-16px_rgba(21,23,44,0.2)]">
                      {/* Browser Toolbar */}
                      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E9F1] bg-[#F7F8FC] px-3 py-2.5 sm:px-4">
                        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#F43F5E]/85" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/85" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]/85" />
                        </div>

                        {/* Address Bar */}
                        <div className="flex-1 min-w-[140px] max-w-xs sm:max-w-sm flex items-center gap-1.5 rounded-lg border border-[#E7E9F1] bg-white px-2.5 py-1 text-[11px] font-mono text-[#64748B]">
                          <Globe className="h-3 w-3 shrink-0 text-[#6455E8]" aria-hidden="true" />
                          <span className="truncate">
                            {getDisplayUrl(selectedProject.liveUrl, selectedProject.id)}
                          </span>
                        </div>

                        {/* Preview Controls: Mode + Viewport Size */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="inline-flex items-center rounded-lg border border-[#E7E9F1] bg-white p-0.5">
                            <button
                              type="button"
                              onClick={() => handleSwitchPreviewMode('screenshot')}
                              aria-pressed={previewMode === 'screenshot'}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 min-h-[30px] text-[11px] font-medium transition-colors cursor-pointer ${
                                previewMode === 'screenshot'
                                  ? 'bg-[#6455E8] text-white'
                                  : 'text-[#64748B] hover:text-[#15172C]'
                              }`}
                            >
                              <ImageIcon className="h-3 w-3" aria-hidden="true" />
                              <span>Preview</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSwitchPreviewMode('live')}
                              aria-pressed={previewMode === 'live'}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 min-h-[30px] text-[11px] font-medium transition-colors cursor-pointer ${
                                previewMode === 'live'
                                  ? 'bg-[#3478F6] text-white'
                                  : 'text-[#64748B] hover:text-[#15172C]'
                              }`}
                            >
                              <Globe className="h-3 w-3" aria-hidden="true" />
                              <span>Live App</span>
                            </button>
                          </div>

                          {/* Desktop / Mobile frame toggle on tablet+ */}
                          <div className="hidden sm:inline-flex items-center rounded-lg border border-[#E7E9F1] bg-white p-0.5">
                            <button
                              type="button"
                              onClick={() => setViewportMode('desktop')}
                              aria-label="Desktop browser view"
                              aria-pressed={viewportMode === 'desktop'}
                              className={`inline-flex h-[30px] w-[30px] items-center justify-center rounded-md transition-colors cursor-pointer ${
                                viewportMode === 'desktop'
                                  ? 'bg-[#15172C] text-white'
                                  : 'text-[#64748B] hover:text-[#15172C]'
                              }`}
                            >
                              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewportMode('mobile')}
                              aria-label="Mobile browser view"
                              aria-pressed={viewportMode === 'mobile'}
                              className={`inline-flex h-[30px] w-[30px] items-center justify-center rounded-md transition-colors cursor-pointer ${
                                viewportMode === 'mobile'
                                  ? 'bg-[#15172C] text-white'
                                  : 'text-[#64748B] hover:text-[#15172C]'
                              }`}
                            >
                              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {/* Animated browser address progress flash */}
                        {!prefersReducedMotion && (
                          <motion.div
                            key={`progress-${selectedProject.id}-${previewMode}`}
                            initial={{scaleX: 0, opacity: 1}}
                            animate={{scaleX: 1, opacity: 0}}
                            transition={{duration: 0.65, ease: EASE_EDITORIAL}}
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#6455E8] via-[#3478F6] to-[#B6A7FF]"
                          />
                        )}
                      </div>

                      {/* Browser Content Stage */}
                      <div className="relative flex items-center justify-center bg-[#EEF0F8] p-2 sm:p-4 min-h-0 sm:min-h-[340px]">
                        <div
                          className={`relative overflow-hidden rounded-xl border border-[#E7E9F1] bg-white shadow-sm transition-[width,max-height] duration-300 ease-out ${
                            viewportMode === 'mobile'
                              ? 'w-[280px] sm:w-[320px] aspect-[9/14] max-h-[420px]'
                              : 'w-full aspect-[16/9]'
                          }`}
                        >
                          {previewMode === 'live' && canEmbedLive && selectedProject.liveUrl ? (
                            <div className="relative h-full w-full bg-white">
                              {iframeLoading && !iframeError && (
                                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#F7F8FC] text-center p-4">
                                  <Loader2
                                    className="h-6 w-6 animate-spin text-[#6455E8]"
                                    aria-hidden="true"
                                  />
                                  <p className="text-xs font-medium text-[#64748B]">
                                    Loading live preview of {selectedProject.name}...
                                  </p>
                                </div>
                              )}

                              {!iframeError ? (
                                <iframe
                                  src={selectedProject.liveUrl}
                                  title={`${selectedProject.name} live interactive preview`}
                                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                                  onLoad={() => setIframeLoading(false)}
                                  onError={() => {
                                    setIframeLoading(false);
                                    setIframeError(true);
                                  }}
                                  className="h-full w-full border-0 bg-white"
                                />
                              ) : (
                                <div className="flex h-full flex-col items-center justify-center p-6 text-center bg-[#F7F8FC]">
                                  <p className="font-display text-base font-semibold text-[#15172C]">
                                    Live embed unavailable here
                                  </p>
                                  <p className="mt-1 text-xs text-[#64748B]">
                                    You can launch {selectedProject.name} directly in a new tab or view the verified screenshot.
                                  </p>
                                  <a
                                    href={selectedProject.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#6455E8] px-4 py-2 text-xs font-semibold text-white"
                                  >
                                    <span>Open Live Demo</span>
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                  </a>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="relative h-full w-full bg-[#15172C]">
                              {!imageError ? (
                                <motion.img
                                  key={selectedProject.image}
                                  src={selectedProject.image}
                                  alt={selectedProject.imageAlt}
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  initial={
                                    prefersReducedMotion ? false : {opacity: 0, scale: 1.02}
                                  }
                                  animate={
                                    prefersReducedMotion ? undefined : {opacity: 1, scale: 1}
                                  }
                                  transition={{duration: 0.24, ease: EASE_SMOOTH}}
                                  onError={() => setImageError(true)}
                                  className={`h-full w-full ${
                                    viewportMode === 'mobile'
                                      ? 'object-cover object-left-top'
                                      : 'object-cover object-top'
                                  }`}
                                />
                              ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center bg-[#F7F8FC] p-6 text-center">
                                  <Layers className="h-8 w-8 text-[#6455E8] mb-2" aria-hidden="true" />
                                  <span className="font-display text-base font-semibold text-[#15172C]">
                                    {selectedProject.name}
                                  </span>
                                </div>
                              )}

                              {/* Honest fallback notice when user selects Live App on X-Frame-Options-protected sites */}
                              {previewMode === 'live' && !canEmbedLive && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#15172C]/76 backdrop-blur-xs p-5 text-center text-white">
                                  <p className="font-display text-base sm:text-lg font-semibold">
                                    Direct Tab Preview
                                  </p>
                                  <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-white/85 leading-relaxed">
                                    {selectedProject.name} restricts third-party iframe embedding via security headers. Launch the live deployment directly in a new tab.
                                  </p>
                                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                                    {selectedProject.liveUrl && (
                                      <a
                                        href={selectedProject.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] px-4 py-2.5 min-h-[40px] text-xs font-semibold text-white shadow-md"
                                      >
                                        <span>Open {selectedProject.name}</span>
                                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => setPreviewMode('screenshot')}
                                      className="inline-flex items-center rounded-xl border border-white/30 bg-white/15 px-3.5 py-2.5 min-h-[40px] text-xs font-medium text-white hover:bg-white/25 transition-colors cursor-pointer"
                                    >
                                      View Screenshot
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                      <span>
                        {previewMode === 'live' && canEmbedLive
                          ? `Interactive live deployment embedded from ${getDisplayUrl(selectedProject.liveUrl, selectedProject.id)}`
                          : `Verified landing hero capture · ${viewportMode === 'mobile' ? 'Mobile frame' : 'Desktop frame'}`}
                      </span>
                      {canEmbedLive && previewMode === 'screenshot' && (
                        <button
                          type="button"
                          onClick={() => handleSwitchPreviewMode('live')}
                          className="font-semibold text-[#6455E8] hover:text-[#3478F6] transition-colors cursor-pointer"
                        >
                          Switch to interactive live embed →
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right: Project Details, Tech Stack & Verified Links */}
                  <div className="lg:col-span-5 p-5 sm:p-6 lg:p-8 flex flex-col justify-between bg-white">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#6455E8]">
                          {selectedProject.indexLabel} · {selectedProject.category}
                        </p>
                        {selectedProject.stars !== null && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] tabular-nums">
                            <Star className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                            <span>{selectedProject.stars}</span>
                          </span>
                        )}
                      </div>

                      <h3
                        id="project-playground-title"
                        className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#15172C]"
                      >
                        {selectedProject.name}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[#D6336C]">
                        {selectedProject.tagline}
                      </p>
                      <p className="mt-3 text-sm text-[#5F5D73] leading-[1.68]">
                        {selectedProject.description}
                      </p>

                      {/* Key Focus Areas */}
                      <div className="mt-5 pt-4 border-t border-[#E7E9F1]">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B] mb-2.5">
                          Key Capabilities
                        </h4>
                        <ul className="space-y-2 text-xs sm:text-sm text-[#15172C]/90">
                          {selectedProject.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#6455E8] shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Technology Badges */}
                      <div className="mt-5 pt-4 border-t border-[#E7E9F1]">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B] mb-2.5">
                          Technologies Used
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedProject.stack.map((tech) => (
                            <span
                              key={tech}
                              className="inline-flex items-center rounded-lg border border-[#E7E9F1] bg-[#F7F8FC] px-2.5 py-1 text-xs font-medium text-[#15172C]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer Links */}
                    <div className="mt-6 pt-5 border-t border-[#E7E9F1] flex flex-wrap items-center gap-3">
                      {selectedProject.liveUrl && (
                        <a
                          href={selectedProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 active:scale-[0.97] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white transition-[transform,filter] shadow-[0_10px_22px_-6px_rgba(100,85,232,0.36)]"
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
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E9F1] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white active:scale-[0.97] px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#15172C] transition-[transform,border-color,background-color] shadow-xs"
                        >
                          <FolderGit2 className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                          <span>View Source on GitHub</span>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(content, document.body);
});
