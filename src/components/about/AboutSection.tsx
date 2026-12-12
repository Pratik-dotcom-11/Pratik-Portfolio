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
      className="relative py-16 sm:py-24 lg:py-32 border-t border-white/10 overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 75% 65% at 25% 50%, rgba(21,19,38,0.85), rgba(120,87,255,0.06) 45%, transparent 75%)',
      }}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7">
            <div ref={headingRef}>
              <p className="text-xs font-mono tracking-wider text-[#00D9FF] mb-3">
                About Me
              </p>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.025em] text-[#F5F3FF]">
                Beyond the Code.
              </h2>
            </div>

            <div className="mt-9 space-y-6 max-w-2xl">
              <p className="font-display text-xl sm:text-2xl lg:text-[26px] font-medium leading-[1.38] text-[#F5F3FF]">
                {renderWordSpans(LEAD_STATEMENT, 0)}
              </p>

              {SECONDARY_PARAGRAPHS.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`text-base sm:text-lg leading-[1.7] ${
                    idx === 1 ? 'text-[#A78BFA]' : 'text-[#C4BFE0]'
                  }`}
                >
                  {renderWordSpans(paragraph, idx + 1)}
                </p>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl">
              <div>
                <h3 className="text-sm font-semibold text-[#F5F3FF]">How I Approach Problems</h3>
                <p className="mt-2.5 text-sm text-[#A6A2C4] leading-[1.68]">
                  I start by breaking an idea down into what a user actually needs to do first,
                  building a working prototype early, and iterating on structure, clarity, and
                  real data flows.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F5F3FF]">What I&apos;m Learning Next</h3>
                <p className="mt-2.5 text-sm text-[#A6A2C4] leading-[1.68]">
                  Alongside my first-year CSE (AI &amp; ML) studies, I am deepening my understanding
                  of full-stack architecture, TypeScript, Next.js, and practical AI integrations.
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Ledger Column */}
          <div ref={ledgerRef} className="lg:col-span-5">
            <div className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-5 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.38)]">
              <p className="text-xs font-mono text-[#00D9FF]">Profile Summary</p>
              <p className="mt-3 text-sm text-[#DED8F7] leading-[1.7]">
                {PERSONAL_INFO.aboutDescription}
              </p>

              <dl className="mt-6 sm:mt-8 divide-y divide-white/10 border-t border-white/10">
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0] shrink-0">Education</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] sm:text-right">
                    {PERSONAL_INFO.education.degree}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0] shrink-0">Institution</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] sm:text-right">
                    {PERSONAL_INFO.education.institution}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0] shrink-0">Academic Level</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] sm:text-right">
                    {PERSONAL_INFO.education.level}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0] shrink-0">Location</dt>
                  <dd className="text-sm font-medium text-[#F5F3FF] sm:text-right">
                    {PERSONAL_INFO.education.location}
                  </dd>
                </div>
                <div className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-xs font-mono text-[#8E89B0] shrink-0">Core Interests</dt>
                  <dd className="text-sm font-medium text-[#A78BFA] sm:text-right">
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
