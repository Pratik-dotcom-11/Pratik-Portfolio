import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Download, ExternalLink, FileText, Mail, X} from 'lucide-react';
import {PERSONAL_INFO} from '../../data/portfolioData';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

interface ResumeStatus {
  available: boolean;
  url: string | null;
  filename: string;
}

export function ResumeModal({open, onClose}: ResumeModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<ResumeStatus | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });
    let cancelled = false;
    setChecking(true);

    fetch('/api/resume/status')
      .then((res) => res.json())
      .then((data: ResumeStatus) => {
        if (cancelled) return;
        setStatus(data);
        if (data.available && data.url) {
          const link = document.createElement('a');
          link.href = data.url;
          link.download = data.filename || 'Pratik_Ghosh_Resume.pdf';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus({available: false, url: null, filename: 'Pratik_Ghosh_Resume.pdf'});
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const mailtoSubject = encodeURIComponent('Resume Request — Pratik Ghosh');
  const mailtoBody = encodeURIComponent(
    'Hi Pratik,\n\nI visited your developer portfolio and would like to request your latest resume.\n\nBest regards,'
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.16}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171626]/55 backdrop-blur-sm p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-dialog-title"
            initial={{opacity: 0, scale: 0.96, y: 10}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.96, y: 10}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E8E5EE] bg-white p-5 sm:p-8 shadow-[0_32px_80px_-18px_rgba(23,22,38,0.28)]"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume dialog"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] hover:text-[#171626] hover:border-[#6455E8]/45 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl border border-[#B6A7FF]/45 bg-gradient-to-br from-[#F1EEFF] to-[#FDF0F5] flex items-center justify-center text-[#6455E8] shadow-sm">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="resume-dialog-title"
                  className="font-display text-xl font-semibold text-[#171626]"
                >
                  Resume &amp; Profile
                </h3>
                <p className="text-xs text-[#5F5D73]">Pratik Ghosh · Kolkata</p>
              </div>
            </div>

            {checking ? (
              <p className="mt-6 text-sm text-[#5F5D73]">
                Checking resume document availability...
              </p>
            ) : status?.available && status.url ? (
              <div className="mt-6 space-y-4">
                <p className="text-sm text-[#5F5D73] leading-relaxed">
                  Your download for <span className="font-medium text-[#171626]">{status.filename}</span>{' '}
                  has started. You can also open or download it directly below.
                </p>
                <a
                  href={status.url}
                  download={status.filename}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 px-5 py-3 text-sm font-semibold text-white transition-all shadow-[0_10px_24px_-6px_rgba(100,85,232,0.32)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download {status.filename}</span>
                </a>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                <p className="text-sm text-[#5F5D73] leading-relaxed">
                  A verified PDF resume file has not been uploaded to this portfolio yet. Rather
                  than generating an unverified document, you can request my current resume directly
                  via email or review my live repositories and profile below.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${PERSONAL_INFO.links.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 px-4 py-3 text-xs sm:text-sm font-semibold text-white transition-all shadow-[0_10px_24px_-6px_rgba(100,85,232,0.3)]"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Request Resume by Email</span>
                  </a>

                  <a
                    href={PERSONAL_INFO.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#D6336C]/45 hover:bg-white px-4 py-3 text-xs sm:text-sm font-medium text-[#171626] transition-colors shadow-xs"
                  >
                    <span>LinkedIn Profile</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#D6336C]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
