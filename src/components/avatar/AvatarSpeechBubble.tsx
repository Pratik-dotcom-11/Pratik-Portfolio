import {memo, useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {AvatarInteractionControls} from './AvatarInteractionControls';
import {EASE_EDITORIAL, EASE_SMOOTH} from '../../lib/motion';

interface AvatarSpeechBubbleProps {
  messageKey: string;
  sectionLabel: string;
  speech: string;
  actionLabel?: string;
  onActionClick?: () => void;
  voiceSupported: boolean;
  voiceEnabled: boolean;
  isLoadingVoice: boolean;
  isSpeaking: boolean;
  voiceError: string | null;
  onReplay: () => void;
  onToggleVoice: () => void;
  onHideBubble: () => void;
  onDismiss: () => void;
}

export const AvatarSpeechBubble = memo(function AvatarSpeechBubble({
  messageKey,
  sectionLabel,
  speech,
  actionLabel,
  onActionClick,
  voiceSupported,
  voiceEnabled,
  isLoadingVoice,
  isSpeaking,
  voiceError,
  onReplay,
  onToggleVoice,
  onHideBubble,
  onDismiss,
}: AvatarSpeechBubbleProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isTyping, setIsTyping] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    const timer = window.setTimeout(() => {
      setIsTyping(false);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [messageKey, prefersReducedMotion]);

  return (
    <motion.div
      role="region"
      aria-label="Pratik guide message"
      aria-live="polite"
      initial={
        prefersReducedMotion
          ? {opacity: 0}
          : {opacity: 0, x: 14, y: 10, scale: 0.92}
      }
      animate={{opacity: 1, x: 0, y: 0, scale: 1}}
      exit={
        prefersReducedMotion
          ? {opacity: 0}
          : {
              opacity: 0,
              x: 10,
              y: 8,
              scale: 0.94,
              transition: {duration: 0.16, ease: EASE_SMOOTH},
            }
      }
      transition={
        prefersReducedMotion
          ? {duration: 0.1}
          : {
              type: 'spring',
              stiffness: 380,
              damping: 30,
              mass: 0.78,
              opacity: {duration: 0.2, ease: EASE_SMOOTH},
            }
      }
      className="pointer-events-auto relative origin-bottom-right sm:origin-right w-[min(328px,calc(100vw-1.5rem))] sm:w-[300px] lg:w-[324px] rounded-2xl border border-[#E7E9F1] bg-[#F7F8FC] shadow-[0_20px_46px_-12px_rgba(21,23,44,0.2),0_4px_16px_-4px_rgba(100,85,232,0.16)] overflow-visible transform-gpu will-change-[transform,opacity]"
    >
      {/* Self-drawing Electric Indigo top accent hairline originating from Pratik's side */}
      <motion.div
        key={`accent-${messageKey}`}
        aria-hidden="true"
        initial={prefersReducedMotion ? {scaleX: 1} : {scaleX: 0}}
        animate={{scaleX: 1}}
        transition={{duration: 0.45, delay: 0.06, ease: EASE_EDITORIAL}}
        className="h-[2.5px] w-full origin-right rounded-t-2xl bg-gradient-to-r from-[#6455E8] via-[#B6A7FF] to-[#3478F6]"
      />

      {/* Animated Directional Pointer Tail: Right on sm+, Bottom-Right on mobile */}
      <motion.span
        aria-hidden="true"
        initial={prefersReducedMotion ? false : {scale: 0, opacity: 0}}
        animate={{scale: 1, opacity: 1}}
        transition={{duration: 0.24, delay: 0.08, ease: EASE_EDITORIAL}}
        className="hidden sm:block absolute -right-[7px] bottom-7 h-3.5 w-3.5 rotate-45 border-r border-t border-[#E7E9F1] bg-[#F7F8FC]"
      />
      <motion.span
        aria-hidden="true"
        initial={prefersReducedMotion ? false : {scale: 0, opacity: 0}}
        animate={{scale: 1, opacity: 1}}
        transition={{duration: 0.24, delay: 0.08, ease: EASE_EDITORIAL}}
        className="block sm:hidden absolute -bottom-[7px] right-6 h-3.5 w-3.5 rotate-45 border-r border-b border-[#E7E9F1] bg-[#F7F8FC]"
      />

      <div className="px-3.5 sm:px-4 pt-3 pb-3.5">
        {/* Top Row: Clean unboxed metadata + compact interaction controls */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E7E9F1]">
          <motion.div
            key={`label-${sectionLabel}`}
            initial={prefersReducedMotion ? false : {opacity: 0, x: -6}}
            animate={{opacity: 1, x: 0}}
            transition={{duration: 0.26, ease: EASE_EDITORIAL}}
            className="flex items-center gap-1.5 min-w-0 text-xs"
          >
            <span className="font-semibold text-[#15172C] whitespace-nowrap">Pratik</span>
            <span aria-hidden="true" className="text-[#64748B]">
              ·
            </span>
            <span className="font-medium text-[#6455E8] truncate">{sectionLabel}</span>
          </motion.div>

          <AvatarInteractionControls
            voiceSupported={voiceSupported}
            voiceEnabled={voiceEnabled}
            isLoadingVoice={isLoadingVoice}
            isSpeaking={isSpeaking}
            onReplay={onReplay}
            onToggleVoice={onToggleVoice}
            onHideBubble={onHideBubble}
            onDismiss={onDismiss}
          />
        </div>

        {/* Speech Content Area with Brief Typing Indicator & Staggered Reveal */}
        <div className="mt-2.5 min-h-[46px] flex items-center">
          <AnimatePresence mode="wait">
            {isTyping ? (
              <motion.div
                key="typing"
                initial={{opacity: 0, y: 2}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -2}}
                transition={{duration: 0.14}}
                className="flex items-center gap-1.5 py-2"
                aria-label="Pratik is preparing a message"
              >
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="h-1.5 w-1.5 rounded-full bg-[#6455E8]"
                    animate={{y: [0, -3.5, 0], opacity: [0.45, 1, 0.45]}}
                    transition={{
                      duration: 0.56,
                      repeat: Infinity,
                      delay: dot * 0.11,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.p
                key={messageKey}
                initial={prefersReducedMotion ? {opacity: 1} : {opacity: 0, y: 5}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -4}}
                transition={{duration: prefersReducedMotion ? 0.08 : 0.24, ease: EASE_SMOOTH}}
                className="text-[13px] sm:text-[13.5px] leading-[1.58] text-[#15172C]"
              >
                {speech}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {voiceError && (
          <p className="mt-1.5 text-[11px] text-[#D6336C]" role="status">
            {voiceError}
          </p>
        )}

        {/* Optional Contextual Quick-Jump Action */}
        {actionLabel && onActionClick && (
          <motion.div
            key={`action-${messageKey}`}
            initial={prefersReducedMotion ? false : {opacity: 0, y: 4}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.28, delay: 0.12, ease: EASE_EDITORIAL}}
            className="mt-2 pt-1.5 border-t border-[#E7E9F1]/80 flex items-center justify-between gap-2"
          >
            <button
              type="button"
              onClick={onActionClick}
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#6455E8] hover:text-[#3478F6] active:scale-95 transition-[transform,color] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] rounded-lg px-2 py-2 -ml-2 min-h-[40px]"
            >
              <span>{actionLabel}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <span className="text-[11px] text-[#64748B] whitespace-nowrap">
              Tap Pratik to replay
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
});
