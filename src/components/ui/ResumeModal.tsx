import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  Check,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {EASE_SMOOTH} from '../../lib/motion';
import {lockBodyScroll} from '../../lib/scrollLock';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const RESUME_PDF_URL = '/assets/aistudio/Pratik_Ghosh_Resume_2__7ed7c9dd.pdf';
export const RESUME_DOWNLOAD_NAME = 'Pratik_Ghosh_Resume.pdf';

export async function downloadResumePdf(): Promise<void> {
  try {
    const response = await fetch(RESUME_PDF_URL);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = RESUME_DOWNLOAD_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  } catch {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = RESUME_PDF_URL;
    fallbackLink.download = RESUME_DOWNLOAD_NAME;
    document.body.appendChild(fallbackLink);
    fallbackLink.click();
    document.body.removeChild(fallbackLink);
  }
}

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export const ResumeModal = memo(function ResumeModal({
  open,
  onClose,
}: ResumeModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const pagesContainerRef = useRef<HTMLDivElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const [loading, setLoading] = useState(false);
  const [renderFailed, setRenderFailed] = useState(false);
  const [pageCount, setPageCount] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [openSettled, setOpenSettled] = useState(false);

  // Manage body scroll lock, focus restoration, and Escape key
  useEffect(() => {
    if (!open) {
      setOpenSettled(false);
      return;
    }

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockBodyScroll();

    const raf = requestAnimationFrame(() => {
      closeButtonRef.current?.focus({preventScroll: true});
    });

    const settleTimer = window.setTimeout(
      () => setOpenSettled(true),
      prefersReducedMotion ? 0 : 190
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      window.removeEventListener('keydown', onKeyDown);
      unlockScroll();
      const prev = lastFocusedRef.current;
      if (prev && document.contains(prev)) {
        prev.focus({preventScroll: true});
      }
    };
  }, [open, onClose, prefersReducedMotion]);

  // Load PDF document once when modal opens
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setLoading(true);
    setRenderFailed(false);
    setZoom(1);
    setDownloaded(false);

    const loadingTask = pdfjsLib.getDocument({url: RESUME_PDF_URL});

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          doc.cleanup();
          return;
        }
        pdfDocRef.current = doc;
        setPageCount(doc.numPages);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setRenderFailed(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      loadingTask.destroy().catch(() => {});
      if (pdfDocRef.current) {
        pdfDocRef.current.cleanup();
        pdfDocRef.current = null;
      }
    };
  }, [open]);

  // Render crisp high-DPI PDF pages once popup entrance animation has settled
  useEffect(() => {
    if (!open || !openSettled || loading || renderFailed) return;
    const doc = pdfDocRef.current;
    const container = pagesContainerRef.current;
    if (!doc || !container) return;

    let cancelled = false;
    const renderTasks: Array<{cancel: () => void}> = [];

    const renderAllPages = async () => {
      container.innerHTML = '';
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const scrollParent = container.parentElement;
      const availableWidth = scrollParent ? scrollParent.clientWidth - 32 : container.clientWidth;
      const containerWidth = Math.max(260, availableWidth);
      const targetCssWidth = Math.min(820, containerWidth) * zoom;

      for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
        if (cancelled) return;
        const page = await doc.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({scale: 1});
        const fitScale = targetCssWidth / baseViewport.width;
        const viewport = page.getViewport({scale: fitScale * dpr});

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(baseViewport.width * fitScale)}px`;
        canvas.style.height = `${Math.floor(baseViewport.height * fitScale)}px`;
        canvas.className =
          'block mx-auto rounded-lg bg-white shadow-[0_12px_36px_-10px_rgba(23,22,38,0.22)] ring-1 ring-[#E8E5EE]';
        canvas.setAttribute('aria-label', `Resume page ${pageNum} of ${doc.numPages}`);

        const ctx = canvas.getContext('2d');
        if (!ctx) continue;

        container.appendChild(canvas);

        const task = page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        });
        renderTasks.push(task);

        try {
          await task.promise;
        } catch {
          if (cancelled) return;
        }
      }
    };

    renderAllPages().catch(() => {
      if (!cancelled) setRenderFailed(true);
    });

    return () => {
      cancelled = true;
      for (const task of renderTasks) {
        try {
          task.cancel();
        } catch {
          // Ignore already completed render tasks
        }
      }
    };
  }, [open, openSettled, loading, renderFailed, zoom]);

  const handleDownload = useCallback(async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadResumePdf();
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2600);
    } finally {
      setDownloading(false);
    }
  }, [downloading]);

  const adjustZoom = useCallback((delta: number) => {
    setZoom((prev) => Math.max(0.75, Math.min(1.6, Math.round((prev + delta) * 100) / 100)));
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: {duration: prefersReducedMotion ? 0.08 : 0.18, ease: EASE_SMOOTH},
          }}
          transition={{duration: prefersReducedMotion ? 0.08 : 0.2, ease: EASE_SMOOTH}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171626]/65 backdrop-blur-xs p-2.5 sm:p-5 will-change-[opacity] transform-gpu"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-dialog-title"
            data-resume-modal="true"
            initial={
              prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96, y: 14}
            }
            animate={
              prefersReducedMotion ? {opacity: 1} : {opacity: 1, scale: 1, y: 0}
            }
            exit={
              prefersReducedMotion
                ? {opacity: 0}
                : {
                    opacity: 0,
                    scale: 0.97,
                    y: 8,
                    transition: {duration: 0.18, ease: EASE_SMOOTH},
                  }
            }
            transition={
              prefersReducedMotion
                ? {duration: 0.1}
                : {
                    type: 'spring',
                    stiffness: 360,
                    damping: 32,
                    mass: 0.78,
                    opacity: {duration: 0.18, ease: EASE_SMOOTH},
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl h-[90dvh] flex-col overflow-hidden rounded-2xl border border-[#E8E5EE] bg-white shadow-[0_36px_90px_-18px_rgba(23,22,38,0.42)] transform-gpu will-change-[transform,opacity]"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E8E5EE] bg-white px-4 py-3 sm:px-6 sm:py-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B6A7FF]/45 bg-gradient-to-br from-[#F1EEFF] to-[#FDF0F5] text-[#6455E8]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="resume-dialog-title"
                    className="font-display text-base sm:text-lg font-semibold text-[#171626] truncate"
                  >
                    Pratik Ghosh — Resume
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#5F5D73] truncate">
                    PDF Preview{pageCount > 1 ? ` · ${pageCount} pages` : ' · 1 page'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Zoom Controls (Desktop & Tablet) */}
                {!renderFailed && (
                  <div className="hidden md:flex items-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] p-0.5">
                    <button
                      type="button"
                      onClick={() => adjustZoom(-0.15)}
                      disabled={zoom <= 0.75}
                      aria-label="Zoom out"
                      className="inline-flex h-10 w-10 lg:h-8 lg:w-8 items-center justify-center rounded-lg text-[#5F5D73] hover:bg-white hover:text-[#171626] disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <span className="px-2 text-xs font-semibold tabular-nums text-[#171626] min-w-[44px] text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustZoom(0.15)}
                      disabled={zoom >= 1.6}
                      aria-label="Zoom in"
                      className="inline-flex h-10 w-10 lg:h-8 lg:w-8 items-center justify-center rounded-lg text-[#5F5D73] hover:bg-white hover:text-[#171626] disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Primary Download Button (Desktop & Tablet top bar) */}
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white transition-[transform,filter] cursor-pointer shadow-[0_10px_22px_-6px_rgba(214,51,108,0.34)]"
                >
                  {downloaded ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Downloaded</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>{downloading ? 'Downloading...' : 'Download PDF'}</span>
                    </>
                  )}
                </button>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex h-11 w-11 lg:h-10 lg:w-10 items-center justify-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] hover:text-[#171626] hover:border-[#6455E8]/45 active:scale-95 transition-[transform,border-color,color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable PDF Document Preview Stage */}
            <div className="relative flex-1 overflow-auto bg-[#F1F0F6] p-3 sm:p-6">
              {loading && (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#6455E8]" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#5F5D73]">Loading resume preview...</p>
                </div>
              )}

              {renderFailed ? (
                <iframe
                  src={`${RESUME_PDF_URL}#view=FitH&navpanes=0`}
                  title="Pratik Ghosh Resume PDF Preview"
                  className="h-full min-h-[520px] w-full rounded-xl border border-[#E8E5EE] bg-white"
                />
              ) : (
                <div
                  ref={pagesContainerRef}
                  className={`min-w-full w-max flex flex-col items-center gap-4 ${
                    loading ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  } transition-opacity duration-200`}
                />
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E5EE] bg-white px-4 py-3 sm:px-6 shrink-0">
              <a
                href={RESUME_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-white active:scale-[0.98] px-3.5 py-2.5 min-h-[44px] text-xs font-medium text-[#171626] transition-[transform,border-color,background-color]"
              >
                <span>Open Full PDF</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="inline-flex sm:hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white transition-[transform,filter] cursor-pointer shadow-[0_8px_18px_-4px_rgba(214,51,108,0.34)]"
                >
                  {downloaded ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Downloaded</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{downloading ? 'Saving...' : 'Download PDF'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="hidden sm:inline-flex items-center rounded-xl border border-[#E8E5EE] bg-white hover:bg-[#F8F7FA] active:scale-[0.98] px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#5F5D73] hover:text-[#171626] transition-[transform,background-color,color] cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
