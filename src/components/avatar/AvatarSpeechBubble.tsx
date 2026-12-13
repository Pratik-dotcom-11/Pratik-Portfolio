import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {AvatarInteractionControls} from './AvatarInteractionControls';
import {EASE_EDITORIAL} from '../../lib/motion';

interface AvatarSpeechBubbleProps {
  messageKey: string;
  sectionLabel: string;
  speech: string;
  actionLabel?: string;
  onActionClick?: () => void;
  voiceSupported: boolean;
  voiceEnabled: boolean;
  isSpeaking: boolean;
  onReplay: () => void;
  onToggleVoice: () => void;
  onHideBubble: () => void;
  onDismiss: () => void;
}

export function AvatarSpeechBubble({
  messageKey,
  sectionLabel,
  speech,
  actionLabel,
  onActionClick,
  voiceSupported,
  voiceEnabled,
  isSpeaking,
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
    }, 320);

    return () => window.clearTimeout(timer);
  }, [messageKey, prefersReducedMotion]);

  return (
    <motion.div
      role="region"
      aria-label="Pratik guide message"
      aria-live="polite"
      initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 10, scale: 0.96}}
      animate={{opacity: 1, y: 0, scale: 1}}
      exit={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 8, scale: 0.96}}
      transition={{duration: 0.28, ease: EASE_EDITORIAL}}
      className="relative w-[min(300px,calc(100vw-2rem))] sm:w-[290px] lg:w-[318px] rounded-2xl border border-[#E7E9F1] bg-[#F7F8FC] shadow-[0_18px_42px_-12px_rgba(21,23,44,0.18),0_4px_14px_-4px_rgba(100,85,232,0.14)] overflow-visible"
    >
      {/* Subtle Electric Indigo top accent hairline */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full rounded-t-2xl bg-gradient-to-r from-[#6455E8] via-[#B6A7FF] to-[#3478F6]"
      />

      {/* Directional Pointer Tail: Right on sm+, Bottom-Right on mobile */}
      <span
        aria-hidden="true"
        className="hidden sm:block absolute -right-[7px] bottom-6 h-3.5 w-3.5 rotate-45 border-r border-t border-[#E7E9F1] bg-[#F7F8FC]"
      />
      <span
        aria-hidden="true"
        className="block sm:hidden absolute -bottom-[7px] right-6 h-3.5 w-3.5 rotate-45 border-r border-b border-[#E7E9F1] bg-[#F7F8FC]"
      />

      <div className="px-4 pt-3 pb-3.5">
        {/* Top Row: Clean unboxed metadata + compact interaction controls */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E7E9F1]">
          <div className="flex items-center gap-1.5 min-w-0 text-xs">
            <span className="font-semibold text-[#15172C] whitespace-nowrap">Pratik</span>
            <span aria-hidden="true" className="text-[#64748B]">
              ·
            </span>
            <span className="font-medium text-[#6455E8] truncate">{sectionLabel}</span>
          </div>

          <AvatarInteractionControls
            voiceSupported={voiceSupported}
            voiceEnabled={voiceEnabled}
            isSpeaking={isSpeaking}
            onReplay={onReplay}
            onToggleVoice={onToggleVoice}
            onHideBubble={onHideBubble}
            onDismiss={onDismiss}
          />
        </div>

        {/* Speech Content Area with Brief Typing Indicator */}
        <div className="mt-2.5 min-h-[46px] flex items-center">
          <AnimatePresence mode="wait">
            {isTyping ? (
              <motion.div
                key="typing"
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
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
                      duration: 0.6,
                      repeat: Infinity,
                      delay: dot * 0.12,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.p
                key={messageKey}
                initial={prefersReducedMotion ? {opacity: 1} : {opacity: 0, y: 4}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0}}
                transition={{duration: 0.24, ease: EASE_EDITORIAL}}
                className="text-[13px] sm:text-[13.5px] leading-[1.58] text-[#15172C]"
              >
                {speech}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Optional Contextual Quick-Jump Action */}
        {actionLabel && onActionClick && (
          <div className="mt-2.5 pt-2 border-t border-[#E7E9F1]/80 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onActionClick}
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#6455E8] hover:text-[#3478F6] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] rounded-md py-0.5"
            >
              <span>{actionLabel}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <span className="text-[11px] text-[#64748B] whitespace-nowrap">
              Click Pratik to replay
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
