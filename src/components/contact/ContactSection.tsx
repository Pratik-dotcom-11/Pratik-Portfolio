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

const DECORATIVE_ACCENTS = [
  {top: '14%', left: '7%', size: 8, color: '#B6A7FF'},
  {top: '30%', left: '20%', size: 6, color: '#D6336C'},
  {top: '74%', left: '11%', size: 7, color: '#059669'},
  {top: '18%', right: '12%', size: 8, color: '#F59E0B'},
  {top: '64%', right: '8%', size: 6, color: '#6455E8'},
  {top: '86%', right: '24%', size: 7, color: '#D6336C'},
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
      className="relative py-16 sm:py-24 lg:py-36 border-t border-[#E8E5EE] overflow-hidden bg-gradient-to-b from-[#F8F7FA] via-[#FDF0F5]/80 to-[#F1EEFF]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 65% 55% at 22% 20%, rgba(182,167,255,0.34), transparent 70%), radial-gradient(ellipse 55% 48% at 82% 85%, rgba(253,215,229,0.52), transparent 70%)',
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
        <motion.div
          initial={{opacity: 0, y: 18}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.15}}
          transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        >
          {/* Left Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#D6336C] mb-3">
              Contact
            </p>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-semibold tracking-[-0.025em] text-[#171626] leading-[1.06]">
              Have an Idea? Let&apos;s{' '}
              <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                Build Something.
              </em>
            </h2>
            <p className="mt-6 text-base text-[#5F5D73] leading-[1.7]">
              I&apos;m always interested in connecting with developers, exploring interesting ideas,
              and collaborating on meaningful projects.
            </p>

            {/* Direct Channels */}
            <div className="mt-8 sm:mt-10 space-y-4">
              <div className="rounded-2xl border border-[#E8E5EE] bg-white p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 hover:border-[#6455E8]/45 transition-all shadow-[0_14px_34px_-14px_rgba(23,22,38,0.14)]">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#5F5D73]">Email</p>
                  <a
                    href={`mailto:${PERSONAL_INFO.links.email}`}
                    className="mt-1 block text-xs sm:text-base font-semibold text-[#171626] hover:text-[#6455E8] transition-colors truncate"
                  >
                    {PERSONAL_INFO.links.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-[#F1EEFF] px-3 sm:px-3.5 py-2 min-h-[40px] text-xs font-medium text-[#171626] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a
                  href={PERSONAL_INFO.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl border border-[#E8E5EE] bg-white hover:border-[#D6336C]/50 hover:-translate-y-0.5 p-5 flex items-center justify-between transition-all group shadow-[0_14px_34px_-14px_rgba(23,22,38,0.14)] hover:shadow-[0_20px_42px_-14px_rgba(214,51,108,0.18)]"
                >
                  <div>
                    <p className="text-xs font-medium text-[#5F5D73]">LinkedIn</p>
                    <p className="mt-1 text-sm font-semibold text-[#171626] group-hover:text-[#D6336C] transition-colors">
                      Pratik Ghosh
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 text-[#5F5D73] group-hover:text-[#D6336C] transition-colors"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={PERSONAL_INFO.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl border border-[#E8E5EE] bg-white hover:border-[#6455E8]/50 hover:-translate-y-0.5 p-5 flex items-center justify-between transition-all group shadow-[0_14px_34px_-14px_rgba(23,22,38,0.14)] hover:shadow-[0_20px_42px_-14px_rgba(100,85,232,0.18)]"
                >
                  <div>
                    <p className="text-xs font-medium text-[#5F5D73]">GitHub</p>
                    <p className="mt-1 text-sm font-semibold text-[#171626] group-hover:text-[#6455E8] transition-colors">
                      Pratik-dotcom-11
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 text-[#5F5D73] group-hover:text-[#6455E8] transition-colors"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-8 space-y-5 shadow-[0_28px_70px_-18px_rgba(23,22,38,0.18),0_10px_28px_-10px_rgba(214,51,108,0.10)]"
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
                    className="block text-xs font-semibold text-[#171626] mb-2"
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
                    className="w-full rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] px-4 py-3 text-base sm:text-sm text-[#171626] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#6455E8] focus:ring-2 focus:ring-[#6455E8]/15 transition-all"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#171626] mb-2"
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
                    className="w-full rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] px-4 py-3 text-base sm:text-sm text-[#171626] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#6455E8] focus:ring-2 focus:ring-[#6455E8]/15 transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-[#171626] mb-2"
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
                  className="w-full rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] px-4 py-3 text-base sm:text-sm text-[#171626] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#6455E8] focus:ring-2 focus:ring-[#6455E8]/15 transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#171626] mb-2"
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
                  className="w-full rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] px-4 py-3 text-base sm:text-sm text-[#171626] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#6455E8] focus:ring-2 focus:ring-[#6455E8]/15 transition-all resize-y"
                />
              </div>

              {submitResult && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3.5 text-sm ${
                    submitResult.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  <p>{submitResult.message}</p>
                  {submitResult.mode === 'recorded' && (
                    <a
                      href={mailtoDirectHref}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6455E8] underline underline-offset-4"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open in Email App</span>
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 pt-1">
                <a
                  href={`mailto:${PERSONAL_INFO.links.email}`}
                  className="text-center sm:text-left text-xs font-medium text-[#5F5D73] hover:text-[#D6336C] transition-colors py-1"
                >
                  Prefer email? Open mailto link
                </a>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.98] disabled:opacity-60 px-6 py-3 min-h-[46px] text-sm font-semibold text-white transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_12px_26px_-6px_rgba(214,51,108,0.34),0_6px_14px_-4px_rgba(100,85,232,0.24)]"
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
