import {motion} from 'motion/react';
import {ArrowDown, ArrowRight, Download, Mail} from 'lucide-react';
import {PERSONAL_INFO} from '../../data/portfolioData';
import {HeroScene3D} from './HeroScene3D';

interface HeroSectionProps {
  onOpenResume: () => void;
}

export function HeroSection({onOpenResume}: HeroSectionProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-[calc(100dvh-1rem)] pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16 flex flex-col justify-between overflow-hidden"
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.4, ease: [0.16, 1, 0.3, 1]}}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
            >
              <span className="font-display text-lg sm:text-2xl lg:text-[28px] font-semibold tracking-[0.08em] uppercase bg-gradient-to-r from-[#F5F3FF] via-[#A78BFA] to-[#00D9FF] bg-clip-text text-transparent">
                PRATIK GHOSH
              </span>
              <span className="text-xs font-mono text-[#8E89B0]">
                · Kolkata, India
              </span>
            </motion.div>

            <motion.h1
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1]}}
              className="mt-4 sm:mt-5 font-display font-semibold tracking-[-0.03em] text-[#F5F3FF] leading-[1.06] sm:leading-[1.03] text-[clamp(2.1rem,5.4vw,4.35rem)] max-w-2xl"
            >
              Building{' '}
              <span className="bg-gradient-to-r from-[#F5F3FF] via-[#D8CEFF] to-[#00D9FF] bg-clip-text text-transparent">
                Digital Experiences
              </span>
              , One Idea at a Time.
            </motion.h1>

            <motion.p
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.44, delay: 0.12, ease: [0.16, 1, 0.3, 1]}}
              className="mt-5 sm:mt-6 text-[15px] sm:text-lg font-medium text-[#DED8F7] max-w-2xl leading-relaxed"
            >
              {PERSONAL_INFO.subheading}
            </motion.p>

            <motion.p
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.44, delay: 0.16, ease: [0.16, 1, 0.3, 1]}}
              className="mt-3 text-sm sm:text-base text-[#A6A2C4] leading-[1.68] max-w-xl"
            >
              {PERSONAL_INFO.supportingText}
            </motion.p>

            {/* Primary & Secondary Action Row */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.44, delay: 0.2, ease: [0.16, 1, 0.3, 1]}}
              className="mt-7 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5"
            >
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7857FF] to-[#5E3DF5] hover:brightness-110 active:scale-[0.98] px-6 py-3.5 min-h-[46px] text-sm font-semibold text-[#F5F3FF] transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_10px_28px_rgba(120,87,255,0.28)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D]"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#A78BFA]/25 bg-[#151326] hover:border-[#00D9FF]/50 hover:bg-[#1C1933] active:scale-[0.98] px-5 py-3.5 min-h-[46px] text-sm font-medium text-[#F5F3FF] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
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
                className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 min-h-[44px] text-sm font-medium text-[#C4BFE0] hover:text-[#00D9FF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7857FF]"
              >
                <Mail className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
                <span>Let&apos;s Connect</span>
              </a>
            </motion.div>
          </div>

          {/* Right Interactive 3D Sphere Stage */}
          <motion.div
            initial={{opacity: 0, scale: 0.97}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-5 flex items-stretch"
          >
            <div className="w-full rounded-3xl border border-[#A78BFA]/20 bg-gradient-to-br from-[#151326] via-[#0C0B16] to-[#08090D] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.48)] min-h-[260px] sm:min-h-[300px] md:min-h-[420px] lg:min-h-[540px]">
              <HeroScene3D />
            </div>
          </motion.div>
        </div>

        {/* Full-width architectural identity strip below split */}
        <motion.div
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.44, delay: 0.24, ease: [0.16, 1, 0.3, 1]}}
          className="mt-10 sm:mt-12 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-white/10"
        >
          <div className="sm:pr-6">
            <p className="text-xs font-mono text-[#8E89B0]">Academic Program</p>
            <p className="mt-1.5 text-sm font-medium text-[#F5F3FF]">
              B.Tech CSE (AI &amp; ML) · First Year
            </p>
          </div>
          <div className="sm:px-6">
            <p className="text-xs font-mono text-[#8E89B0]">Institution</p>
            <p className="mt-1.5 text-sm font-medium text-[#F5F3FF]">
              JIS University, Kolkata
            </p>
          </div>
          <div className="sm:pl-6">
            <p className="text-xs font-mono text-[#8E89B0]">Primary Focus</p>
            <p className="mt-1.5 text-sm font-medium text-[#F5F3FF]">
              Web Products, SaaS Workflows &amp; Applied AI
            </p>
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="mx-auto mt-8 hidden sm:flex justify-center">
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
