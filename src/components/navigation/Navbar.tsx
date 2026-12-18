import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, Menu, Search, X} from 'lucide-react';
import {useActiveSection} from '../../hooks/useActiveSection';
import {EASE_EDITORIAL} from '../../lib/motion';

function getIsMacOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const navWithUAData = navigator as Navigator & {userAgentData?: {platform?: string}};
  const platform =
    navWithUAData.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

const NAV_LINKS = [
  {id: 'home', label: 'Home'},
  {id: 'about', label: 'About'},
  {id: 'skills', label: 'Skills'},
  {id: 'projects', label: 'Projects'},
  {id: 'experience', label: 'Experience'},
  {id: 'stickman-run', label: 'Play'},
];

const ALL_SECTION_IDS = [
  ...NAV_LINKS.map((l) => l.id),
  'beyond-the-code',
  'contact',
];

const MOBILE_NAV_LINKS = [
  {id: 'home', label: 'Home'},
  {id: 'about', label: 'About'},
  {id: 'skills', label: 'Skills'},
  {id: 'projects', label: 'Projects'},
  {id: 'experience', label: 'Experience'},
  {id: 'beyond-the-code', label: 'Interests'},
  {id: 'stickman-run', label: 'Stickman Run'},
  {id: 'contact', label: 'Contact'},
];

interface NavbarProps {
  ready?: boolean;
  onOpenCommandCenter?: () => void;
}

export const Navbar = memo(function Navbar({ready = true, onOpenCommandCenter}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMac] = useState<boolean>(getIsMacOS);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeSection = useActiveSection(ALL_SECTION_IDS);

  useEffect(() => {
    let rafId = 0;
    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const updateMaxScroll = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollUi);
      }
    };

    const updateScrollUi = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled((prev) => {
        const next = y > 24;
        return prev === next ? prev : next;
      });
      if (progressBarRef.current) {
        const progress = Math.min(1, Math.max(0, y / maxScroll));
        progressBarRef.current.style.transform = `scale3d(${progress}, 1, 1)`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollUi);
      }
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateMaxScroll)
        : null;
    ro?.observe(document.documentElement);

    updateScrollUi();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', updateMaxScroll, {passive: true});
    return () => {
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateMaxScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleNavClick = useCallback((id: string) => {
    setMobileOpen(false);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    });
  }, []);

  const handleOpenCommandFromNav = useCallback(() => {
    setMobileOpen(false);
    onOpenCommandCenter?.();
  }, [onOpenCommandCenter]);

  const handleToggleMobile = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <>
    <motion.header
      initial={{y: -24, opacity: 0}}
      animate={ready ? {y: 0, opacity: 1} : {y: -24, opacity: 0}}
      transition={{duration: 0.56, ease: EASE_EDITORIAL}}
      className="fixed top-0 left-0 right-0 z-50 will-change-transform"
    >
      {/* Hairline multi-color scroll progress (direct GPU scale3d) */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="h-[2.5px] w-full origin-left bg-gradient-to-r from-[#6455E8] via-[#D6336C] to-[#F59E0B] will-change-transform"
        style={{transform: 'scale3d(0, 1, 1)'}}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-3 relative z-50">
        <div
          className={`flex items-center justify-between gap-4 sm:gap-8 rounded-2xl px-4 sm:px-6 h-14 transition-shadow duration-200 ${
            scrolled
              ? 'bg-white/98 border border-[#E8E5EE] shadow-[0_12px_30px_-12px_rgba(23,22,38,0.14)]'
              : 'bg-white/95 border border-[#E8E5EE]/85 shadow-[0_6px_18px_-8px_rgba(23,22,38,0.08)]'
          }`}
        >
          {/* Zone 1: Clean wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="flex items-center gap-2.5 text-[15px] font-display font-semibold tracking-tight text-[#171626] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] rounded-lg px-1 py-1.5 min-h-[44px]"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#B6A7FF]/45 bg-gradient-to-br from-[#F1EEFF] to-[#FDF0F5] text-[11px] font-display font-bold text-[#6455E8] shadow-xs">
              PG
            </span>
            <span>Pratik Ghosh</span>
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4 xl:gap-6">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`group relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] rounded ${
                    isActive ? 'text-[#6455E8]' : 'text-[#5F5D73] hover:text-[#171626]'
                  }`}
                >
                  {item.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{type: 'spring', stiffness: 420, damping: 36}}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#6455E8] via-[#D6336C] to-[#EA580C]"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-[#D6336C]/45 transition-transform duration-200 group-hover:scale-x-100"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Command Trigger + Primary Action + Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {onOpenCommandCenter && (
              <button
                type="button"
                onClick={handleOpenCommandFromNav}
                aria-label="Open Pratik Command Center (Ctrl+K or Cmd+K)"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E9F1] bg-[#F7F8FC]/90 hover:border-[#6455E8]/45 hover:bg-white active:scale-[0.98] h-11 min-w-[44px] px-2.5 sm:px-3 lg:h-10 text-xs sm:text-sm font-medium text-[#5F5D73] hover:text-[#15172C] transition-[transform,color,border-color,background-color] duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <Search className="h-4 w-4 text-[#6455E8] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden lg:inline-flex items-center rounded border border-[#E7E9F1] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#64748B]">
                  {isMac ? '⌘K' : 'Ctrl K'}
                </kbd>
              </button>
            )}

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('contact');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.98] px-4 py-2 min-h-[44px] lg:min-h-[40px] text-xs sm:text-sm font-medium text-white transition-[transform,filter] duration-150 whitespace-nowrap shrink-0 shadow-[0_8px_22px_-4px_rgba(214,51,108,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
            >
              <span>Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleToggleMobile}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-white text-[#171626] active:scale-95 active:bg-[#F8F7FA] transition-transform shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </motion.header>

      {/* Animated Mobile Navigation Drawer (outside transformed header so fixed inset-0 spans viewport) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0, pointerEvents: 'none', transition: {duration: 0.16, ease: [0.22, 1, 0.36, 1]}}}
              transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
              onClick={handleCloseMobile}
              className="fixed inset-0 z-40 bg-[#171626]/40 backdrop-blur-xs lg:hidden will-change-[opacity] transform-gpu"
              aria-hidden="true"
            />
            <motion.div
              id="mobile-navigation-drawer"
              initial={{opacity: 0, y: -12, scale: 0.97}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.97,
                pointerEvents: 'none',
                transition: {duration: 0.16, ease: [0.22, 1, 0.36, 1]},
              }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 32,
                mass: 0.75,
                opacity: {duration: 0.18, ease: [0.22, 1, 0.36, 1]},
              }}
              className="fixed top-[4.5rem] left-0 right-0 z-50 lg:hidden mx-4 sm:mx-6 mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#E8E5EE] bg-white p-3.5 sm:p-4 shadow-[0_28px_70px_-16px_rgba(23,22,38,0.22)] origin-top transform-gpu will-change-[transform,opacity]"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
                {onOpenCommandCenter && (
                  <button
                    type="button"
                    onClick={handleOpenCommandFromNav}
                    className="mb-1 flex items-center justify-between rounded-xl border border-[#B6A7FF]/45 bg-[#F7F8FC] px-4 py-3 min-h-[48px] text-[15px] font-medium text-[#15172C] active:scale-[0.985] transition-transform cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Search className="h-4 w-4 text-[#6455E8]" aria-hidden="true" />
                      <span>Search Commands</span>
                    </span>
                    <span className="text-xs font-medium text-[#3478F6]">Quick Jump</span>
                  </button>
                )}
                {MOBILE_NAV_LINKS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 min-h-[48px] text-[15px] font-medium transition-[transform,color,background-color] active:scale-[0.985] ${
                        isActive
                          ? 'bg-gradient-to-r from-[#F1EEFF] to-[#FDF0F5] text-[#6455E8] border border-[#B6A7FF]/45'
                          : 'text-[#5F5D73] active:bg-[#F1EEFF]/70 active:text-[#171626]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-xs font-semibold text-[#D6336C]">Active</span>
                      )}
                    </a>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});
