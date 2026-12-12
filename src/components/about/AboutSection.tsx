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
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E7E9F1] overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 68% 60% at 80% 35%, rgba(240,238,255,0.95), rgba(238,244,255,0.5) 45%, transparent 75%)',
      }}
    >
      {/* Subtle decorative soft-lavender architectural curve */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -right-24 top-16 h-80 w-80 rounded-[48px] border border-[#B6A7FF]/30 bg-[#F0EEFF]/55 rotate-12"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7">
            <div ref={headingRef}>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-3">
                About Me
              </p>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.025em] text-[#15172C]">
                Beyond{' '}
                <em className="font-serif italic font-medium gradient-text-indigo pr-1">
                  the Code.
                </em>
              </h2>
            </div>

            <div className="mt-9 space-y-6 max-w-2xl">
              <p className="font-display text-xl sm:text-2xl lg:text-[26px] font-medium leading-[1.38] text-[#15172C]">
                {renderWordSpans(LEAD_STATEMENT, 0)}
              </p>

              {SECONDARY_PARAGRAPHS.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`text-base sm:text-lg leading-[1.7] ${
                    idx === 1 ? 'text-[#6455E8] font-medium' : 'text-[#64748B]'
                  }`}
                >
                  {renderWordSpans(paragraph, idx + 1)}
                </p>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-[#E7E9F1] grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl">
              <div>
                <h3 className="text-sm font-semibold text-[#15172C]">How I Approach Problems</h3>
                <p className="mt-2.5 text-sm text-[#64748B] leading-[1.68]">
                  I start by breaking an idea down into what a user actually needs to do first,
                  building a working prototype early, and iterating on structure, clarity, and
                  real data flows.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#15172C]">What I&apos;m Learning Next</h3>
                <p className="mt-2.5 text-sm text-[#64748B] leading-[1.68]">
                  Alongside my first-year CSE (AI &amp; ML) studies, I am deepening my understanding
                  of full-stack architecture, TypeScript, Next.js, and practical AI integrations.
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Ledger Column */}
          <div ref={ledgerRef} className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E7E9F1] bg-white p-5 sm:p-8 shadow-[0_24px_60px_-20px_rgba(21,23,44,0.10)]">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E7E9F1]">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6455E8]">
                  Profile Summary
                </p>
                <span className="text-xs font-medium text-[#64748B]">Kolkata · India</span>
              </div>

              <p className="mt-4 text-sm text-[#64748B] leading-[1.7]">
                {PERSONAL_INFO.aboutDescription}
              </p>

              <dl className="mt-6 sm:mt-8 divide-y divide-[#E7E9F1] border-t border-[#E7E9F1]">
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#64748B] shrink-0">Education</dt>
                  <dd className="text-sm font-semibold text-[#15172C] sm:text-right">
                    {PERSONAL_INFO.education.degree}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#64748B] shrink-0">Institution</dt>
                  <dd className="text-sm font-semibold text-[#15172C] sm:text-right">
                    {PERSONAL_INFO.education.institution}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#64748B] shrink-0">Academic Level</dt>
                  <dd className="text-sm font-semibold text-[#15172C] sm:text-right">
                    {PERSONAL_INFO.education.level}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#64748B] shrink-0">Location</dt>
                  <dd className="text-sm font-semibold text-[#15172C] sm:text-right">
                    {PERSONAL_INFO.education.location}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-medium text-[#64748B] shrink-0">Core Interests</dt>
                  <dd className="text-sm font-semibold text-[#6455E8] sm:text-right">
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
