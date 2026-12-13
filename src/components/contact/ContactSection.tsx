import {useRef, useState, type ReactNode} from 'react';
import {AnimatePresence, motion, useInView} from 'motion/react';
import {ArrowUpRight, Check, Copy, MapPin} from 'lucide-react';
import {siGithub, siGmail, siInstagram} from 'simple-icons';
import {PERSONAL_INFO} from '../../data/portfolioData';
import {MagneticWrap, MaskHeading} from '../ui/MotionPrimitives';
import {EASE_EDITORIAL, VIEWPORT_ONCE} from '../../lib/motion';

const DECORATIVE_ACCENTS = [
  {top: '14%', left: '7%', size: 8, color: '#B6A7FF'},
  {top: '30%', left: '20%', size: 6, color: '#D6336C'},
  {top: '74%', left: '11%', size: 7, color: '#059669'},
  {top: '18%', right: '12%', size: 8, color: '#F59E0B'},
  {top: '64%', right: '8%', size: 6, color: '#6455E8'},
  {top: '86%', right: '24%', size: 7, color: '#D6336C'},
];

function GmailAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d={siGmail.path} fill="#EA4335" />
    </svg>
  );
}

function LinkedInAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path
        fill="#6455E8"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
      />
    </svg>
  );
}

function GitHubAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d={siGithub.path} fill="#171626" />
    </svg>
  );
}

function InstagramAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <defs>
        <linearGradient id="ig-contact-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#E1306C" />
          <stop offset="100%" stopColor="#833AB4" />
        </linearGradient>
      </defs>
      <path d={siInstagram.path} fill="url(#ig-contact-grad)" />
    </svg>
  );
}

interface FloatingAppIconBadgeProps {
  children: ReactNode;
  floatDelay: string;
  tileClassName: string;
  pulseRingColor: string;
  hoverShadowClassName: string;
}

function FloatingAppIconBadge({
  children,
  floatDelay,
  tileClassName,
  pulseRingColor,
  hoverShadowClassName,
}: FloatingAppIconBadgeProps) {
  return (
    <div
      className="contact-icon-float relative inline-flex h-12 w-12 shrink-0 items-center justify-center"
      style={{animationDelay: floatDelay}}
    >
      {/* Expanding smooth hover pulse ring */}
      <span
        aria-hidden="true"
        className="contact-icon-pulse pointer-events-none absolute inset-0 rounded-2xl border-2 opacity-0"
        style={{borderColor: pulseRingColor}}
      />
      {/* Elevated interactive icon tile */}
      <div
        className={`relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-0.5 ${tileClassName} ${hoverShadowClassName}`}
      >
        <span className="transition-transform duration-300 ease-out group-hover:scale-105">
          {children}
        </span>
      </div>
    </div>
  );
}

export function ContactSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, {once: false, margin: '150px 0px'});
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className={`relative py-16 sm:py-24 lg:py-32 border-t border-[#E8E5EE] overflow-hidden bg-gradient-to-b from-white via-[#FDF0F5]/60 to-[#F1EEFF]/75 ${
        isInView ? '' : 'anim-paused'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(ellipse 65% 55% at 22% 20%, rgba(182,167,255,0.28), transparent 70%), radial-gradient(ellipse 55% 48% at 82% 85%, rgba(253,215,229,0.42), transparent 70%)',
      }}
    >
      {/* Subtle geometric accent markers */}
      {DECORATIVE_ACCENTS.map((p, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{
            top: p.top,
            left: p.left,
            right: p.right,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          className="pointer-events-none absolute rounded-sm rotate-45 opacity-35"
        />
      ))}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5">
            <motion.p
              initial={{opacity: 0, y: 10}}
              whileInView={{opacity: 1, y: 0}}
              viewport={VIEWPORT_ONCE}
              transition={{duration: 0.44, ease: EASE_EDITORIAL}}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#D6336C] mb-2.5"
            >
              Contact
            </motion.p>
            <MaskHeading delay={0.05}>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-[50px] font-semibold tracking-[-0.025em] text-[#171626] leading-[1.06]">
                Have an Idea? Let&apos;s{' '}
                <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                  Build Something.
                </em>
              </h2>
            </MaskHeading>
            <motion.p
              initial={{opacity: 0, y: 14}}
              whileInView={{opacity: 1, y: 0}}
              viewport={VIEWPORT_ONCE}
              transition={{duration: 0.5, delay: 0.14, ease: EASE_EDITORIAL}}
              className="mt-4 text-sm sm:text-base text-[#5F5D73] leading-[1.7] max-w-md"
            >
              I&apos;m always interested in connecting with developers, exploring interesting ideas,
              and collaborating on meaningful projects. Reach out directly on any platform below.
            </motion.p>

            <motion.div
              initial={{opacity: 0, y: 14}}
              whileInView={{opacity: 1, y: 0}}
              viewport={VIEWPORT_ONCE}
              transition={{duration: 0.5, delay: 0.22, ease: EASE_EDITORIAL}}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <MagneticWrap>
                <a
                  href={`mailto:${PERSONAL_INFO.links.email}`}
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.98] px-5 py-3 min-h-[44px] text-sm font-semibold text-white transition-all shadow-[0_12px_26px_-6px_rgba(214,51,108,0.34),0_6px_14px_-4px_rgba(100,85,232,0.24)]"
                >
                  <span>Write an Email</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </MagneticWrap>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F5D73] px-2 py-2">
                <MapPin className="h-3.5 w-3.5 text-[#D6336C]" aria-hidden="true" />
                <span>{PERSONAL_INFO.education.location}</span>
              </span>
            </motion.div>
          </div>

          {/* Right Upgraded Contact Applications Grid */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 items-stretch">
              {/* Gmail / Email Card */}
              <motion.div
                initial={{opacity: 0, y: 20}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.48, delay: 0.08, ease: EASE_EDITORIAL}}
                className="contact-card group flex flex-col justify-between rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-6 hover:border-[#EA4335]/45 hover:-translate-y-0.5 transition-all duration-200 shadow-card-editorial"
              >
                <div className="flex items-start justify-between gap-3">
                  <FloatingAppIconBadge
                    floatDelay="0s"
                    tileClassName="border-[#FECACA]/80 bg-[#FEF2F2]"
                    pulseRingColor="rgba(234, 67, 53, 0.45)"
                    hoverShadowClassName="group-hover:shadow-[0_10px_22px_-6px_rgba(234,67,53,0.34)]"
                  >
                    <GmailAppIcon />
                  </FloatingAppIconBadge>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#EA4335]/45 hover:bg-[#FEF2F2] active:scale-95 px-3 py-1.5 min-h-[34px] text-xs font-medium text-[#171626] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copied ? (
                        <motion.span
                          key="copied"
                          initial={{opacity: 0, scale: 0.8}}
                          animate={{opacity: 1, scale: 1}}
                          exit={{opacity: 0, scale: 0.8}}
                          transition={{duration: 0.16}}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Copied</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{opacity: 0, scale: 0.8}}
                          animate={{opacity: 1, scale: 1}}
                          exit={{opacity: 0, scale: 0.8}}
                          transition={{duration: 0.16}}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Copy className="h-3.5 w-3.5 text-[#EA4335]" aria-hidden="true" />
                          <span>Copy</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>

                <div className="mt-5 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#EA4335]">
                    Gmail
                  </p>
                  <a
                    href={`mailto:${PERSONAL_INFO.links.email}`}
                    className="mt-1 block font-display text-base sm:text-[17px] font-semibold text-[#171626] hover:text-[#EA4335] transition-colors truncate"
                  >
                    {PERSONAL_INFO.links.email}
                  </a>
                  <a
                    href={`mailto:${PERSONAL_INFO.links.email}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#5F5D73] hover:text-[#171626] transition-colors"
                  >
                    <span>Direct inbox</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>

              {/* LinkedIn Card */}
              <motion.a
                href={PERSONAL_INFO.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                initial={{opacity: 0, y: 20}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.48, delay: 0.15, ease: EASE_EDITORIAL}}
                className="contact-card group flex flex-col justify-between rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-6 hover:border-[#6455E8]/50 hover:-translate-y-0.5 transition-all duration-200 shadow-card-editorial"
              >
                <div className="flex items-start justify-between gap-3">
                  <FloatingAppIconBadge
                    floatDelay="0.6s"
                    tileClassName="border-[#B6A7FF]/55 bg-[#F1EEFF]"
                    pulseRingColor="rgba(100, 85, 232, 0.45)"
                    hoverShadowClassName="group-hover:shadow-[0_10px_22px_-6px_rgba(100,85,232,0.34)]"
                  >
                    <LinkedInAppIcon />
                  </FloatingAppIconBadge>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] group-hover:border-[#6455E8]/40 group-hover:bg-[#F1EEFF] group-hover:text-[#6455E8] transition-colors">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-5 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6455E8]">
                    LinkedIn
                  </p>
                  <p className="mt-1 font-display text-base sm:text-[17px] font-semibold text-[#171626] group-hover:text-[#6455E8] transition-colors truncate">
                    Pratik Ghosh
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#5F5D73]">
                    Professional profile &amp; network
                  </p>
                </div>
              </motion.a>

              {/* GitHub Card */}
              <motion.a
                href={PERSONAL_INFO.links.github}
                target="_blank"
                rel="noopener noreferrer"
                initial={{opacity: 0, y: 20}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.48, delay: 0.22, ease: EASE_EDITORIAL}}
                className="contact-card group flex flex-col justify-between rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-6 hover:border-[#171626]/40 hover:-translate-y-0.5 transition-all duration-200 shadow-card-editorial"
              >
                <div className="flex items-start justify-between gap-3">
                  <FloatingAppIconBadge
                    floatDelay="1.2s"
                    tileClassName="border-[#E8E5EE] bg-[#F8F7FA]"
                    pulseRingColor="rgba(23, 22, 38, 0.34)"
                    hoverShadowClassName="group-hover:shadow-[0_10px_22px_-6px_rgba(23,22,38,0.24)]"
                  >
                    <GitHubAppIcon />
                  </FloatingAppIconBadge>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] group-hover:border-[#171626]/30 group-hover:bg-[#171626] group-hover:text-white transition-colors">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-5 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5F5D73]">
                    GitHub
                  </p>
                  <p className="mt-1 font-display text-base sm:text-[17px] font-semibold text-[#171626] transition-colors truncate">
                    Pratik-dotcom-11
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#5F5D73]">
                    Open-source code &amp; builds
                  </p>
                </div>
              </motion.a>

              {/* Instagram Card */}
              <motion.a
                href={PERSONAL_INFO.links.instagram}
                target="_blank"
                rel="noopener noreferrer"
                initial={{opacity: 0, y: 20}}
                whileInView={{opacity: 1, y: 0}}
                viewport={VIEWPORT_ONCE}
                transition={{duration: 0.48, delay: 0.29, ease: EASE_EDITORIAL}}
                className="contact-card group flex flex-col justify-between rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-6 hover:border-[#E1306C]/50 hover:-translate-y-0.5 transition-all duration-200 shadow-card-editorial"
              >
                <div className="flex items-start justify-between gap-3">
                  <FloatingAppIconBadge
                    floatDelay="1.8s"
                    tileClassName="border-[#FBCFE8] bg-[#FDF0F5]"
                    pulseRingColor="rgba(225, 48, 108, 0.45)"
                    hoverShadowClassName="group-hover:shadow-[0_10px_22px_-6px_rgba(225,48,108,0.34)]"
                  >
                    <InstagramAppIcon />
                  </FloatingAppIconBadge>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] group-hover:border-[#E1306C]/40 group-hover:bg-[#FDF0F5] group-hover:text-[#E1306C] transition-colors">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-5 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#E1306C]">
                    Instagram
                  </p>
                  <p className="mt-1 font-display text-base sm:text-[17px] font-semibold text-[#171626] group-hover:text-[#E1306C] transition-colors truncate">
                    @_prytk__
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#5F5D73]">
                    Life &amp; moments beyond code
                  </p>
                </div>
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
