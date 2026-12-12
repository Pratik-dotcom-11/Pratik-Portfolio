import {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {PERSONAL_INFO} from '../../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

const LEAD_STATEMENT =
  "I'm Pratik Ghosh, a Computer Science and Engineering student at JIS University, currently exploring the world of software development.";

const SECONDARY_PARAGRAPHS = [
  'I enjoy experimenting with modern technologies, developing practical applications, and learning how real-world digital products are designed and built.',
  'My journey is driven by curiosity, creativity, and the desire to turn interesting ideas into useful solutions.',
];

function renderWordSpans(text: string, paragraphIndex: number) {
  return text.split(' ').map((word, wordIdx) => (
    <span key={`${paragraphIndex}-${wordIdx}`} className="about-word inline-block mr-[0.28em]">
      {word}
    </span>
  ));
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const ledgerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (headingRef.current) {
        gsap.from(headingRef.current, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        });
      }

      const words = section.querySelectorAll('.about-word');
      if (words.length > 0) {
        gsap.fromTo(
          words,
          {opacity: 0.25},
          {
            opacity: 1,
            stagger: 0.014,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 74%',
              once: true,
            },
          }
        );
      }

      if (ledgerRef.current) {
        gsap.from(ledgerRef.current, {
          y: 24,
          opacity: 0,
          duration: 0.55,
          delay: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 76%',
            once: true,
          },
        });
      }
    }, section);

    return () => ctx.revert();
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
      {/* Subtle decorative warm lavender & rose architectural shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -right-24 top-16 h-80 w-80 rounded-[48px] border border-[#D6336C]/20 bg-[#FDF0F5]/75 rotate-12 shadow-[0_24px_60px_-20px_rgba(214,51,108,0.18)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-10 top-32 h-56 w-56 rounded-[36px] border border-[#B6A7FF]/35 bg-[#F1EEFF]/70 -rotate-6"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7">
            <div ref={headingRef}>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#D6336C] mb-3">
                About Me
              </p>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.025em] text-[#171626]">
                Beyond{' '}
                <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                  the Code.
                </em>
              </h2>
            </div>

            <div className="mt-9 space-y-6 max-w-2xl">
              <p className="font-display text-xl sm:text-2xl lg:text-[26px] font-medium leading-[1.38] text-[#171626]">
                {renderWordSpans(LEAD_STATEMENT, 0)}
              </p>

              {SECONDARY_PARAGRAPHS.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`text-base sm:text-lg leading-[1.7] ${
                    idx === 1 ? 'text-[#6455E8] font-medium' : 'text-[#5F5D73]'
                  }`}
                >
                  {renderWordSpans(paragraph, idx + 1)}
                </p>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-[#E8E5EE] grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl">
              <div>
                <h3 className="text-sm font-semibold text-[#171626]">How I Approach Problems</h3>
                <p className="mt-2.5 text-sm text-[#5F5D73] leading-[1.68]">
                  I start by breaking an idea down into what a user actually needs to do first,
                  building a working prototype early, and iterating on structure, clarity, and
                  real data flows.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#171626]">What I&apos;m Learning Next</h3>
                <p className="mt-2.5 text-sm text-[#5F5D73] leading-[1.68]">
                  Alongside my first-year CSE (AI &amp; ML) studies, I am deepening my understanding
                  of full-stack architecture, TypeScript, Next.js, and practical AI integrations.
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Ledger Column */}
          <div ref={ledgerRef} className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-8 shadow-[0_26px_65px_-18px_rgba(23,22,38,0.16),0_8px_24px_-8px_rgba(100,85,232,0.10)]">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E8E5EE]">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6455E8]">
                  Profile Summary
                </p>
                <span className="text-xs font-medium text-[#D6336C]">Kolkata · India</span>
              </div>

              <p className="mt-4 text-sm text-[#5F5D73] leading-[1.7]">
                {PERSONAL_INFO.aboutDescription}
              </p>

              <dl className="mt-6 sm:mt-8 divide-y divide-[#E8E5EE] border-t border-[#E8E5EE]">
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#5F5D73] shrink-0">Education</dt>
                  <dd className="text-sm font-semibold text-[#171626] sm:text-right">
                    {PERSONAL_INFO.education.degree}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#5F5D73] shrink-0">Institution</dt>
                  <dd className="text-sm font-semibold text-[#171626] sm:text-right">
                    {PERSONAL_INFO.education.institution}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#5F5D73] shrink-0">Academic Level</dt>
                  <dd className="text-sm font-semibold text-[#171626] sm:text-right">
                    {PERSONAL_INFO.education.level}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#5F5D73] shrink-0">Location</dt>
                  <dd className="text-sm font-semibold text-[#171626] sm:text-right">
                    {PERSONAL_INFO.education.location}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#5F5D73] shrink-0">Core Interests</dt>
                  <dd className="text-sm font-semibold text-[#047857] sm:text-right">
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
