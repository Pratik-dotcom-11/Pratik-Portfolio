import {memo, useRef} from 'react';
import {motion, useInView} from 'motion/react';
import {EXPERIENCE_TIMELINE} from '../../data/portfolioData';
import {MaskHeading} from '../ui/MotionPrimitives';
import {cardReveal, EASE_EDITORIAL, fadeUp, VIEWPORT_ONCE} from '../../lib/motion';

const NODE_ACCENTS = [
  {ring: 'ring-[#F1EEFF] border-[#6455E8]', period: 'text-[#6455E8]', org: 'text-[#D6336C]', dot: 'bg-[#6455E8]'},
  {ring: 'ring-[#FDF0F5] border-[#D6336C]', period: 'text-[#D6336C]', org: 'text-[#B45309]', dot: 'bg-[#D6336C]'},
  {ring: 'ring-[#ECFDF5] border-[#059669]', period: 'text-[#047857]', org: 'text-[#6455E8]', dot: 'bg-[#059669]'},
  {ring: 'ring-[#FFF7ED] border-[#D97706]', period: 'text-[#B45309]', org: 'text-[#047857]', dot: 'bg-[#D97706]'},
];

export const ExperienceSection = memo(function ExperienceSection() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const timelineInView = useInView(timelineRef, {once: true, amount: 'some'});

  return (
    <section
      id="experience"
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E8E5EE]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 65% 50% at 15% 40%, rgba(241,238,255,0.55), transparent 72%)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:transform-gpu">
            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-2.5"
            >
              Education &amp; Journey
            </motion.p>

            <MaskHeading delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.025em] leading-[1.12] text-[#171626]">
                Foundations, Hackathons{' '}
                <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                  &amp; Continuous Building.
                </em>
              </h2>
            </MaskHeading>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-4 text-[15px] sm:text-base text-[#5F5D73] leading-[1.7]"
            >
              An honest record of my academic path at JIS University, collaborative hackathon
              participation, and independent software engineering practice.
            </motion.p>
          </div>

          {/* Right Vertical Timeline with Self-Drawing SVG Rail */}
          <div ref={timelineRef} className="lg:col-span-8 relative pl-7 sm:pl-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 2 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-2.5 sm:left-3.5 top-2 bottom-2 h-[calc(100%-16px)] w-[2px]"
            >
              <defs>
                <linearGradient id="expRailGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6455E8" />
                  <stop offset="55%" stopColor="#D6336C" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.65" />
                </linearGradient>
              </defs>
              <motion.path
                d="M1 0 L1 100"
                stroke="url(#expRailGrad)"
                strokeWidth="2"
                fill="none"
                initial={{pathLength: 0, opacity: 0.3}}
                animate={timelineInView ? {pathLength: 1, opacity: 1} : {pathLength: 0, opacity: 0.3}}
                transition={{duration: 1.15, ease: EASE_EDITORIAL}}
              />
            </svg>

            <div className="space-y-7">
              {EXPERIENCE_TIMELINE.map((item, index) => {
                const accent = NODE_ACCENTS[index % NODE_ACCENTS.length];
                return (
                  <motion.div
                    key={item.title}
                    variants={cardReveal}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VIEWPORT_ONCE}
                    transition={{duration: 0.72, delay: index * 0.1, ease: EASE_EDITORIAL}}
                    className="relative"
                  >
                    <motion.span
                      aria-hidden="true"
                      initial={{scale: 0, opacity: 0}}
                      whileInView={{scale: 1, opacity: 1}}
                      viewport={VIEWPORT_ONCE}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 22,
                        delay: 0.1 + index * 0.1,
                      }}
                      className={`absolute -left-[25px] sm:-left-[33px] top-6 h-3.5 w-3.5 rounded-full border-2 bg-white ring-4 ${accent.ring}`}
                    />

                    <div className="group rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-7 shadow-card-editorial lg:hover:border-[#D6336C]/45 lg:hover:-translate-y-0.5 transition-[transform,border-color,box-shadow] duration-200">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold ${accent.period}`}>
                          <span className="text-[#5F5D73] font-medium mr-2 tabular-nums">
                            {String(index + 1).padStart(2, '0')} ·
                          </span>
                          {item.period}
                        </span>
                        <span className="text-[#5F5D73] font-medium">{item.type}</span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.015em] text-[#171626] lg:group-hover:text-[#6455E8] transition-colors">
                        {item.title}
                      </h3>
                      <p className={`mt-1 text-sm font-medium ${accent.org}`}>
                        {item.organization}
                      </p>

                      <p className="mt-3.5 text-sm text-[#5F5D73] leading-[1.68]">
                        {item.description}
                      </p>

                      <ul className="mt-4 pt-4 border-t border-[#E8E5EE] space-y-2 text-sm text-[#171626]/85">
                        {item.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2.5">
                            <span className={`mt-2 h-1.5 w-1.5 rounded-full ${accent.dot} shrink-0`} />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
