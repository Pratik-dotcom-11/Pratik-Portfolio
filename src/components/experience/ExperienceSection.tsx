import {motion} from 'motion/react';
import {EXPERIENCE_TIMELINE} from '../../data/portfolioData';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E7E9F1] bg-[#F7F8FC]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
          {/* Left Sticky Header */}
          <motion.div
            initial={{opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.2}}
            transition={{duration: 0.48, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-4 lg:sticky lg:top-28"
          >
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-3">
              Education &amp; Journey
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.025em] leading-[1.12] text-[#15172C]">
              Foundations, Hackathons{' '}
              <em className="font-serif italic font-medium gradient-text-indigo pr-1">
                &amp; Continuous Building.
              </em>
            </h2>
            <p className="mt-5 text-[15px] sm:text-base text-[#64748B] leading-[1.7]">
              An honest record of my academic path at JIS University, collaborative hackathon
              participation, and independent software engineering practice.
            </p>
          </motion.div>

          {/* Right Vertical Timeline */}
          <div className="lg:col-span-8 relative pl-7 sm:pl-10">
            <div
              aria-hidden="true"
              className="absolute left-2.5 sm:left-3.5 top-2 bottom-2 w-px bg-gradient-to-b from-[#6455E8] via-[#B6A7FF] to-[#E7E9F1]"
            />

            <div className="space-y-7">
              {EXPERIENCE_TIMELINE.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{opacity: 0, y: 18}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.2}}
                  transition={{duration: 0.42, delay: index * 0.06, ease: [0.16, 1, 0.3, 1]}}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] sm:-left-[33px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#6455E8] bg-white ring-4 ring-[#F0EEFF]"
                  />

                  <div className="rounded-2xl border border-[#E7E9F1] bg-white p-5 sm:p-7 hover:border-[#6455E8]/45 hover:shadow-[0_16px_40px_-16px_rgba(21,23,44,0.12)] transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#6455E8]">
                        <span className="text-[#64748B] font-medium mr-2 tabular-nums">
                          {String(index + 1).padStart(2, '0')} ·
                        </span>
                        {item.period}
                      </span>
                      <span className="text-[#64748B] font-medium">{item.type}</span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.015em] text-[#15172C]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#3478F6]">
                      {item.organization}
                    </p>

                    <p className="mt-3.5 text-sm text-[#64748B] leading-[1.68]">
                      {item.description}
                    </p>

                    <ul className="mt-4 pt-4 border-t border-[#E7E9F1] space-y-2 text-sm text-[#15172C]/85">
                      {item.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#6455E8] shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
