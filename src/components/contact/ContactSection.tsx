import {useState, type FormEvent} from 'react';
import {motion} from 'motion/react';
import {Check, Copy, ExternalLink, Mail, Send} from 'lucide-react';
import {PERSONAL_INFO} from '../../data/portfolioData';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
}

const SUBTLE_PARTICLES = [
  {top: '14%', left: '8%', size: 4, color: '#7857FF'},
  {top: '28%', left: '22%', size: 3, color: '#00D9FF'},
  {top: '72%', left: '12%', size: 3, color: '#A78BFA'},
  {top: '18%', right: '14%', size: 4, color: '#00D9FF'},
  {top: '62%', right: '9%', size: 3, color: '#7857FF'},
  {top: '84%', right: '26%', size: 4, color: '#A78BFA'},
];

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    type: 'success' | 'error';
    message: string;
    mode?: 'emailed' | 'recorded';
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitResult(null);

    if (form.name.trim().length < 2) {
      setSubmitResult({type: 'error', message: 'Please enter your name (at least 2 characters).'});
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setSubmitResult({type: 'error', message: 'Please enter a valid email address.'});
      return;
    }
    if (form.subject.trim().length < 2) {
      setSubmitResult({type: 'error', message: 'Please add a brief subject.'});
      return;
    }
    if (form.message.trim().length < 10) {
      setSubmitResult({
        type: 'error',
        message: 'Please write a message of at least 10 characters.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        mode?: 'emailed' | 'recorded';
        message?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setSubmitResult({
          type: 'error',
          message: json.error || 'Could not submit your inquiry. Please email directly.',
        });
      } else {
        setSubmitResult({
          type: 'success',
          message: json.message || 'Thank you for reaching out!',
          mode: json.mode,
        });
        setForm({name: '', email: '', subject: '', message: '', website: ''});
      }
    } catch {
      setSubmitResult({
        type: 'error',
        message: 'Network error while submitting. Please use pratikghosh161@gmail.com directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoDirectHref = `mailto:${PERSONAL_INFO.links.email}?subject=${encodeURIComponent(
    form.subject || 'Collaboration Inquiry'
  )}&body=${encodeURIComponent(
    form.message
      ? `Hi Pratik,\n\n${form.message}\n\n— ${form.name || 'Portfolio Visitor'}`
      : 'Hi Pratik,\n\nI would love to connect regarding a project idea.'
  )}`;

  return (
    <section
      id="contact"
      className="relative py-24 lg:py-36 border-t border-white/10 overflow-hidden bg-gradient-to-b from-[#08090D] via-[#151326]/75 to-[#08090D]"
    >
      {/* Deep purple & cyan ambient finale glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-[440px] w-[440px] rounded-full bg-[#7857FF]/16 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/5 h-[360px] w-[360px] rounded-full bg-[#00D9FF]/10 blur-[130px]"
      />

      {/* Lightweight CSS subtle particles */}
      {SUBTLE_PARTICLES.map((p, idx) => (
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
          className="animate-orb-slow pointer-events-none absolute rounded-full opacity-45"
        />
      ))}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{opacity: 0, y: 20}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.15}}
          transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        >
          {/* Left Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-mono tracking-wider text-[#00D9FF] mb-3">
              Contact
            </p>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3FF] leading-[1.06]">
              Have an Idea? Let&apos;s Build Something.
            </h2>
            <p className="mt-6 text-base text-[#DED8F7] leading-relaxed">
              I&apos;m always interested in connecting with developers, exploring interesting ideas,
              and collaborating on meaningful projects.
            </p>

            {/* Direct Channels */}
            <div className="mt-10 space-y-4">
              <div className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326]/85 p-5 flex items-center justify-between gap-4 hover:border-[#7857FF]/55 transition-colors">
                <div className="min-w-0">
                  <p className="text-xs font-mono text-[#8E89B0]">Email</p>
                  <a
                    href={`mailto:${PERSONAL_INFO.links.email}`}
                    className="mt-1 block text-sm sm:text-base font-medium text-[#F5F3FF] hover:text-[#00D9FF] transition-colors truncate"
                  >
                    {PERSONAL_INFO.links.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#A78BFA]/25 bg-[#08090D] hover:border-[#00D9FF]/55 px-3.5 py-2 text-xs font-medium text-[#DED8F7] hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.a
                  whileHover={{y: -3}}
                  transition={{duration: 0.16}}
                  href={PERSONAL_INFO.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326]/85 hover:border-[#00D9FF]/55 p-5 flex items-center justify-between transition-colors group"
                >
                  <div>
                    <p className="text-xs font-mono text-[#8E89B0]">LinkedIn</p>
                    <p className="mt-1 text-sm font-medium text-[#F5F3FF] group-hover:text-white">
                      Pratik Ghosh
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 text-[#8E89B0] group-hover:text-[#00D9FF] transition-colors"
                    aria-hidden="true"
                  />
                </motion.a>

                <motion.a
                  whileHover={{y: -3}}
                  transition={{duration: 0.16}}
                  href={PERSONAL_INFO.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326]/85 hover:border-[#7857FF]/60 p-5 flex items-center justify-between transition-colors group"
                >
                  <div>
                    <p className="text-xs font-mono text-[#8E89B0]">GitHub</p>
                    <p className="mt-1 text-sm font-medium text-[#F5F3FF] group-hover:text-white">
                      Pratik-dotcom-11
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 text-[#8E89B0] group-hover:text-[#A78BFA] transition-colors"
                    aria-hidden="true"
                  />
                </motion.a>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326]/85 backdrop-blur-md p-6 sm:p-8 space-y-5 shadow-[0_24px_70px_rgba(0,0,0,0.45)]"
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm((f) => ({...f, website: e.target.value}))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-mono text-[#A6A2C4] mb-2"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({...f, name: e.target.value}))}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-white/12 bg-[#08090D]/90 px-4 py-3 text-sm text-[#F5F3FF] placeholder:text-[#5C587A] focus:outline-none focus:border-[#00D9FF] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono text-[#A6A2C4] mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({...f, email: e.target.value}))}
                    placeholder="alex@example.com"
                    className="w-full rounded-xl border border-white/12 bg-[#08090D]/90 px-4 py-3 text-sm text-[#F5F3FF] placeholder:text-[#5C587A] focus:outline-none focus:border-[#00D9FF] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-mono text-[#A6A2C4] mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({...f, subject: e.target.value}))}
                  placeholder="Project collaboration or quick hello"
                  className="w-full rounded-xl border border-white/12 bg-[#08090D]/90 px-4 py-3 text-sm text-[#F5F3FF] placeholder:text-[#5C587A] focus:outline-none focus:border-[#00D9FF] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-mono text-[#A6A2C4] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm((f) => ({...f, message: e.target.value}))}
                  placeholder="Share what you're building or how we can collaborate..."
                  className="w-full rounded-xl border border-white/12 bg-[#08090D]/90 px-4 py-3 text-sm text-[#F5F3FF] placeholder:text-[#5C587A] focus:outline-none focus:border-[#00D9FF] transition-colors resize-y"
                />
              </div>

              {submitResult && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3.5 text-sm ${
                    submitResult.type === 'success'
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  <p>{submitResult.message}</p>
                  {submitResult.mode === 'recorded' && (
                    <a
                      href={mailtoDirectHref}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white underline underline-offset-4"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open in Email App</span>
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <a
                  href={`mailto:${PERSONAL_INFO.links.email}`}
                  className="text-xs font-mono text-[#8E89B0] hover:text-[#00D9FF] transition-colors"
                >
                  Prefer email? Open mailto link
                </a>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7857FF] to-[#5E3DF5] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 px-6 py-3 text-sm font-semibold text-[#F5F3FF] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_8px_26px_rgba(120,87,255,0.32)]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
