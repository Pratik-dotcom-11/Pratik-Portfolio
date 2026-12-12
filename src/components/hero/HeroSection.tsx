import {useState} from 'react';
import {motion} from 'motion/react';
import {ArrowDown, ArrowRight, Download, Mail} from 'lucide-react';
import {PERSONAL_INFO} from '../../data/portfolioData';
import {HeroScene3D} from './HeroScene3D';

interface HeroSectionProps {
  onOpenResume: () => void;
}

export function HeroSection({onOpenResume}: HeroSectionProps) {
  const [tilt, setTilt] = useState({x: 0, y: 0});

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({x: nx * 8, y: ny * 8});
  };

  return (
    <section
      id="home"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={() => setTilt({x: 0, y: 0})}
      className="relative min-h-[calc(100vh-1rem)] pt-28 pb-16 lg:pt-32 lg:pb-20 flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle hero radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-[480px] w-[480px] rounded-full bg-[#7857FF]/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-24 h-[420px] w-[420px] rounded-full bg-[#00D9FF]/10 blur-[120px]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
          {/* Left Typographic Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            >
              <span className="block font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.06em] uppercase bg-gradient-to-r from-[#F5F3FF] via-[#A78BFA] to-[#00D9FF] bg-clip-text text-transparent">
                PRATIK GHOSH
              </span>
              <span className="mt-1.5 block text-xs font-mono tracking-wider text-[#A78BFA]">
                Kolkata, West Bengal, India
              </span>
            </motion.div>

            <motion.h1
              initial={{opacity: 0, y: 22}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.58, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
              className="mt-5 font-display font-semibold tracking-tight text-[#F5F3FF] leading-[1.05] text-[clamp(2.35rem,4.4vw,4.15rem)] max-w-2xl"
            >
              Building Digital Experiences, One Idea at a Time.
            </motion.h1>

            <motion.p
              initial={{opacity: 0, y: 18}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1]}}
              className="mt-6 text-base sm:text-lg font-medium text-[#DED8F7] max-w-2xl"
            >
              {PERSONAL_INFO.subheading}
            </motion.p>

            <motion.p
              initial={{opacity: 0, y: 18}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1]}}
              className="mt-4 text-base text-[#A6A2C4] leading-relaxed max-w-xl"
            >
              {PERSONAL_INFO.supportingText}
            </motion.p>

            {/* Primary & Secondary Action Row */}
            <motion.div
              initial={{opacity: 0, y: 18}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, delay: 0.28, ease: [0.16, 1, 0.3, 1]}}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7857FF] to-[#5E3DF5] hover:brightness-110 active:scale-[0.98] px-6 py-3.5 text-sm font-semibold text-[#F5F3FF] transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_10px_30px_rgba(120,87,255,0.34)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D]"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 rounded-xl border border-[#A78BFA]/25 bg-[#151326]/80 hover:border-[#00D9FF]/50 hover:bg-[#1C1933] active:scale-[0.98] px-5 py-3.5 text-sm font-medium text-[#F5F3FF] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
              >
                <Download className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
                <span>Download Resume</span>
              </button>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('contact');
                }}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-medium text-[#C4BFE0] hover:text-[#00D9FF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7857FF]"
              >
                <Mail className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
                <span>Let&apos;s Connect</span>
              </a>
            </motion.div>
          </div>

          {/* Right Interactive 3D Sphere Stage */}
          <motion.div
            initial={{opacity: 0, scale: 0.96}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1]}}
            style={{
              transform: `translate3d(${tilt.x * 0.5}px, ${tilt.y * 0.5}px, 0)`,
              transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="lg:col-span-5 flex items-stretch"
          >
            <div className="w-full rounded-3xl border border-[#A78BFA]/20 bg-gradient-to-br from-[#151326]/90 via-[#0C0B16]/90 to-[#08090D]/95 overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.55)] min-h-[340px] md:min-h-[420px] lg:min-h-[540px]">
              <HeroScene3D />
            </div>
          </motion.div>
        </div>

        {/* Full-width verified identity strip below split */}
        <motion.div
          initial={{opacity: 0, y: 14}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1]}}
          className="mt-12 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6"
        >
          <div>
            <p className="text-xs font-mono text-[#8E89B0]">Academic Program</p>
            <p className="mt-1 text-sm font-medium text-[#F5F3FF]">
              B.Tech CSE (AI &amp; ML) · First Year
            </p>
          </div>
          <div>
            <p className="text-xs font-mono text-[#8E89B0]">Institution</p>
            <p className="mt-1 text-sm font-medium text-[#F5F3FF]">
              JIS University, Kolkata
            </p>
          </div>
          <div>
            <p className="text-xs font-mono text-[#8E89B0]">Primary Focus</p>
            <p className="mt-1 text-sm font-medium text-[#F5F3FF]">
              Web Products, SaaS Workflows &amp; Applied AI
            </p>
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="mx-auto mt-10 hidden sm:flex justify-center">
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('about');
          }}
          className="inline-flex items-center gap-2 text-xs font-mono text-[#8E89B0] hover:text-[#00D9FF] transition-colors py-2 px-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7857FF]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
