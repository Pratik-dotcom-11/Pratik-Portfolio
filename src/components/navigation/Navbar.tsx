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
  {id: 'github', label: 'GitHub'},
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
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[#7857FF] via-[#A78BFA] to-[#00D9FF]"
        style={{scaleX}}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-3">
        <div
          className={`flex items-center justify-between gap-8 rounded-2xl px-4 sm:px-6 h-14 transition-colors duration-200 ${
            scrolled
              ? 'bg-[#121022]/92 backdrop-blur-md border border-[#A78BFA]/20 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
              : 'bg-transparent border border-transparent'
          }`}
        >
          {/* Zone 1: Single clean wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="flex items-center gap-2.5 text-[15px] font-display font-semibold tracking-tight text-[#F5F3FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7857FF] rounded-lg px-1 py-1"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#A78BFA]/30 bg-[#151326] text-[11px] font-mono font-medium text-[#F5F3FF]">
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
                  className={`group relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7857FF] rounded ${
                    isActive ? 'text-[#F5F3FF]' : 'text-[#A6A2C4] hover:text-[#F5F3FF]'
                  }`}
                >
                  {item.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{type: 'spring', stiffness: 400, damping: 34}}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#7857FF] to-[#00D9FF]"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1px] origin-left scale-x-0 bg-white/30 transition-transform duration-200 group-hover:scale-x-100"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('contact');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7857FF] to-[#5E3DF5] hover:brightness-110 active:scale-[0.98] px-4 py-2 text-xs sm:text-sm font-medium text-[#F5F3FF] transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_6px_20px_rgba(120,87,255,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
            >
              <span>Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-[#151326] text-[#F5F3FF] hover:border-[#A78BFA]/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7857FF]"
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
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              initial={{opacity: 0, y: -10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -10}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
              className="relative z-50 lg:hidden mx-4 sm:mx-6 mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-3.5 sm:p-4 shadow-2xl"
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
                          ? 'bg-[#7857FF]/20 text-[#F5F3FF] border border-[#7857FF]/35'
                          : 'text-[#C4BFE0] hover:bg-white/5 hover:text-[#F5F3FF]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-xs font-mono text-[#00D9FF]">Current</span>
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
