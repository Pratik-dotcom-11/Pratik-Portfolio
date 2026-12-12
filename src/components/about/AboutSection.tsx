import {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {PERSONAL_INFO} from '../../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

const ABOUT_PARAGRAPHS = [
  "I'm Pratik Ghosh, a Computer Science and Engineering student at JIS University, currently exploring the world of software development.",
  'I enjoy experimenting with modern technologies, developing practical applications, and learning how real-world digital products are designed and built.',
  'My journey is driven by curiosity, creativity, and the desire to turn interesting ideas into useful solutions.',
];

function renderWordSpans(text: string, paragraphIndex: number) {
  return text.split(' ').map((word, wordIdx) => (
    <span
      key={`${paragraphIndex}-${wordIdx}`}
      className="about-word inline-block mr-[0.28em] will-change-[opacity,transform]"
    >
      {word}
    </span>
  ));
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgWashRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const ledgerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Subtle background gradient interpolation across About
      if (bgWashRef.current) {
        gsap.fromTo(
          bgWashRef.current,
          {opacity: 0.1},
          {
            opacity: 0.85,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'bottom 30%',
              scrub: true,
            },
          }
        );
      }

      // Heading entrance
      if (headingRef.current) {
        gsap.from(headingRef.current, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        });
      }

      // Word-by-word typography reveal
      const words = section.querySelectorAll('.about-word');
      if (words.length > 0) {
        gsap.fromTo(
          words,
          {opacity: 0.22, y: 6},
          {
            opacity: 1,
            y: 0,
            stagger: 0.03,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 72%',
              end: 'center 42%',
              scrub: 0.7,
            },
          }
        );
      }

      // Subtle parallax on right ledger card (desktop only)
      if (ledgerRef.current && window.innerWidth >= 1024) {
        gsap.fromTo(
          ledgerRef.current,
          {y: 36},
          {
            y: -24,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative py-24 lg:py-36 border-t border-white/10 overflow-hidden"
    >
      {/* Background gradient transformation layer */}
      <div
        ref={bgWashRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_25%_50%,rgba(21,19,38,0.95),rgba(120,87,255,0.08)_45%,transparent_75%)] opacity-20"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7">
            <div ref={headingRef}>
              <p className="text-xs font-mono tracking-wider text-[#00D9FF] mb-3">
                About Me
              </p>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3FF]">
                Beyond the Code.
              </h2>
            </div>

            <div className="mt-9 space-y-6 text-lg sm:text-xl lg:text-[22px] text-[#F5F3FF] leading-[1.55] max-w-2xl font-normal">
              {ABOUT_PARAGRAPHS.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={idx === 2 ? 'text-[#A78BFA]' : 'text-[#EFEBFB]'}
                >
                  {renderWordSpans(paragraph, idx)}
                </p>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
              <div>
                <h3 className="text-sm font-semibold text-[#F5F3FF]">How I Approach Problems</h3>
                <p className="mt-2 text-sm text-[#A6A2C4] leading-relaxed">
                  I start by breaking an idea down into what a user actually needs to do first,
                  building a working prototype early, and iterating on structure, clarity, and
                  real data flows.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F5F3FF]">What I&apos;m Learning Next</h3>
                <p className="mt-2 text-sm text-[#A6A2C4] leading-relaxed">
                  Alongside my first-year CSE (AI &amp; ML) studies, I am deepening my understanding
                  of full-stack architecture, TypeScript, Next.js, and practical AI integrations.
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Ledger Column with Scroll Parallax */}
          <div ref={ledgerRef} className="lg:col-span-5">
            <div className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326]/85 backdrop-blur-md p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
              <p className="text-xs font-mono text-[#00D9FF]">Profile Summary</p>
              <p className="mt-2.5 text-sm text-[#DED8F7] leading-relaxed">
                {PERSONAL_INFO.aboutDescription}
              </p>

              <dl className="mt-8 divide-y divide-white/10 border-t border-white/10">
                <div className="py-4 flex items-baseline justify-between gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0]">Education</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] text-right">
                    {PERSONAL_INFO.education.degree}
                  </dd>
                </div>
                <div className="py-4 flex items-baseline justify-between gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0]">Institution</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] text-right">
                    {PERSONAL_INFO.education.institution}
                  </dd>
                </div>
                <div className="py-4 flex items-baseline justify-between gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0]">Academic Level</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] text-right">
                    {PERSONAL_INFO.education.level}
                  </dd>
                </div>
                <div className="py-4 flex items-baseline justify-between gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0]">Location</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] text-right">
                    {PERSONAL_INFO.education.location}
                  </dd>
                </div>
                <div className="py-4 flex items-baseline justify-between gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0]">Core Interests</dt>
                  <dd className="text-sm font-medium text-[#A78BFA] text-right">
                    Web Engineering · SaaS · AI/ML
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
