import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useScroll, useSpring} from 'motion/react';
import {ArrowUpRight, Menu, X} from 'lucide-react';
import {useActiveSection} from '../../hooks/useActiveSection';

const NAV_LINKS = [
  {id: 'home', label: 'Home'},
  {id: 'about', label: 'About'},
  {id: 'skills', label: 'Skills'},
  {id: 'projects', label: 'Projects'},
  {id: 'experience', label: 'Experience'},
];

const ALL_SECTION_IDS = [...NAV_LINKS.map((l) => l.id), 'contact'];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeSection = useActiveSection(ALL_SECTION_IDS);
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {stiffness: 260, damping: 34, restDelta: 0.001});

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Hairline scroll progress */}
      <motion.div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[#6455E8] via-[#B6A7FF] to-[#3478F6]"
        style={{scaleX}}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-3">
        <div
          className={`flex items-center justify-between gap-8 rounded-2xl px-4 sm:px-6 h-14 transition-all duration-200 ${
            scrolled
              ? 'bg-white/94 backdrop-blur-md border border-[#E7E9F1] shadow-[0_12px_32px_-8px_rgba(21,23,44,0.08)]'
              : 'bg-white/65 backdrop-blur-sm border border-[#E7E9F1]/70'
          }`}
        >
          {/* Zone 1: Clean wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="flex items-center gap-2.5 text-[15px] font-display font-semibold tracking-tight text-[#15172C] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] rounded-lg px-1 py-1"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E7E9F1] bg-[#F0EEFF] text-[11px] font-display font-bold text-[#6455E8]">
              PG
            </span>
            <span>Pratik Ghosh</span>
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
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
                    isActive ? 'text-[#6455E8]' : 'text-[#64748B] hover:text-[#15172C]'
                  }`}
                >
                  {item.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{type: 'spring', stiffness: 420, damping: 36}}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#6455E8] to-[#3478F6]"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-[#15172C]/25 transition-transform duration-200 group-hover:scale-x-100"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('contact');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 active:scale-[0.98] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(100,85,232,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
            >
              <span>Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-[#E7E9F1] bg-white text-[#15172C] hover:border-[#6455E8]/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.15}}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[#15172C]/35 backdrop-blur-xs lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              initial={{opacity: 0, y: -10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -10}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
              className="relative z-50 lg:hidden mx-4 sm:mx-6 mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-2xl border border-[#E7E9F1] bg-white p-3.5 sm:p-4 shadow-[0_24px_60px_-15px_rgba(21,23,44,0.18)]"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {[...NAV_LINKS, {id: 'contact', label: 'Contact'}].map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 min-h-[44px] text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#F0EEFF] text-[#6455E8] border border-[#B6A7FF]/45'
                          : 'text-[#64748B] hover:bg-[#F7F8FC] hover:text-[#15172C]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-xs font-medium text-[#3478F6]">Active</span>
                      )}
                    </a>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
