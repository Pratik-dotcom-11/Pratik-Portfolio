import {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {motion} from 'motion/react';
import {PERSONAL_INFO} from '../../data/portfolioData';
import {MaskHeading} from '../ui/MotionPrimitives';
import {EASE_EDITORIAL, VIEWPORT_ONCE} from '../../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const LEAD_STATEMENT =
  "I'm Pratik Ghosh, a CSE (CORE) student at JIS University building practical web and AI products.";

const HIGHLIGHT_STATEMENT =
  'Driven by curiosity and hands-on experimentation, I turn raw ideas into clean, real-world software.';

const LEDGER_ROWS = [
  {label: 'Education', value: PERSONAL_INFO.education.degree, accent: false},
  {label: 'Institution', value: PERSONAL_INFO.education.institution, accent: false},
  {label: 'Academic Level', value: PERSONAL_INFO.education.level, accent: false},
  {label: 'Location', value: PERSONAL_INFO.education.location, accent: false},
  {label: 'Core Interests', value: 'Web Engineering · SaaS · Applied AI', accent: true},
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const shapeOneRef = useRef<HTMLDivElement | null>(null);
  const shapeTwoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Subtle desktop-only parallax depth on background architectural shapes
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      if (shapeOneRef.current) {
        gsap.to(shapeOneRef.current, {
          y: -42,
          rotate: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
      if (shapeTwoRef.current) {
        gsap.to(shapeTwoRef.current, {
          y: 34,
          rotate: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E8E5EE] overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 68% 60% at 82% 35%, rgba(253,240,245,0.92), rgba(241,238,255,0.7) 46%, transparent 76%)',
      }}
    >
      {/* Subtle desktop parallax architectural shapes */}
      <div
        ref={shapeOneRef}
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -right-24 top-16 h-80 w-80 rounded-[48px] border border-[#D6336C]/20 bg-[#FDF0F5]/75 rotate-12 shadow-[0_24px_60px_-20px_rgba(214,51,108,0.18)] will-change-transform"
      />
      <div
        ref={shapeTwoRef}
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-10 top-32 h-56 w-56 rounded-[36px] border border-[#B6A7FF]/35 bg-[#F1EEFF]/70 -rotate-6 will-change-transform"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-center">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7">
            <motion.p
              initial={{opacity: 0, y: 10}}
              whileInView={{opacity: 1, y: 0}}
              viewport={VIEWPORT_ONCE}
              transition={{duration: 0.44, ease: EASE_EDITORIAL}}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#D6336C] mb-2.5"
            >
              About Me
            </motion.p>

            <MaskHeading delay={0.05}>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.025em] text-[#171626]">
                Beyond{' '}
                <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                  the Code.
                </em>
              </h2>
            </MaskHeading>

            <div className="mt-5 sm:mt-6 space-y-4 max-w-2xl">
              <motion.p
                initial={{opacity: 0, y: 18}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.54, delay: 0.12, ease: EASE_EDITORIAL}}
                className="text-xl sm:text-2xl lg:text-[25px] font-semibold leading-[1.36] tracking-[-0.015em] text-[#171626]"
              >
                {LEAD_STATEMENT}
              </motion.p>

              <motion.p
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.52, delay: 0.2, ease: EASE_EDITORIAL}}
                className="text-base sm:text-lg leading-[1.65] text-[#6455E8] font-medium"
              >
                {HIGHLIGHT_STATEMENT}
              </motion.p>
            </div>

            <div className="mt-9 pt-7 border-t border-[#E8E5EE] grid grid-cols-1 sm:grid-cols-2 gap-7 max-w-2xl">
              <motion.div
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.5, delay: 0.26, ease: EASE_EDITORIAL}}
              >
                <h3 className="text-sm font-semibold text-[#171626]">How I Approach Problems</h3>
                <p className="mt-2 text-sm text-[#5F5D73] leading-[1.6]">
                  Start with the core user need, ship a working prototype early, and refine clarity.
                </p>
              </motion.div>
              <motion.div
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.5, delay: 0.34, ease: EASE_EDITORIAL}}
              >
                <h3 className="text-sm font-semibold text-[#171626]">What I&apos;m Learning Next</h3>
                <p className="mt-2 text-sm text-[#5F5D73] leading-[1.6]">
                  Full-stack TypeScript, Next.js, database systems, and applied AI workflows.
                </p>
              </motion.div>
            </div>
          </div>

          {/* Right Editorial Ledger Column */}
          <motion.div
            initial={{opacity: 0, y: 24, scale: 0.98}}
            whileInView={{opacity: 1, y: 0, scale: 1}}
            viewport={VIEWPORT_ONCE}
            transition={{duration: 0.6, delay: 0.14, ease: EASE_EDITORIAL}}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-7 shadow-card-editorial transition-all duration-300 hover:border-[#6455E8]/35">
              {/* Self-drawing top hairline accent */}
              <motion.span
                aria-hidden="true"
                initial={{scaleX: 0}}
                whileInView={{scaleX: 1}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.75, delay: 0.2, ease: EASE_EDITORIAL}}
                className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-[#6455E8] via-[#D6336C] to-[#F59E0B]"
              />

              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E8E5EE]">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6455E8]">
                  Profile Summary
                </p>
                <span className="text-xs font-medium text-[#D6336C]">Kolkata · India</span>
              </div>

              <dl className="mt-2 divide-y divide-[#E8E5EE]">
                {LEDGER_ROWS.map((row, idx) => (
                  <motion.div
                    key={row.label}
                    initial={{opacity: 0, x: 10}}
                    whileInView={{opacity: 1, x: 0}}
                    viewport={VIEWPORT_ONCE}
                    transition={{
                      duration: 0.42,
                      delay: 0.22 + idx * 0.055,
                      ease: EASE_EDITORIAL,
                    }}
                    className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4"
                  >
                    <dt className="text-xs font-medium text-[#5F5D73] shrink-0">{row.label}</dt>
                    <dd
                      className={`text-sm font-semibold sm:text-right ${
                        row.accent ? 'text-[#047857]' : 'text-[#171626]'
                      }`}
                    >
                      {row.value}
                    </dd>
                  </motion.div>
                ))}
              </dl>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
