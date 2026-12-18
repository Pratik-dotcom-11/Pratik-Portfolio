import {memo, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {MessageSquare} from 'lucide-react';
import {
  AVATAR_POSE_ASSETS,
  type AvatarAnimationState,
} from '../../data/avatarConfig';
import {AvatarAnimation} from './AvatarAnimation';
import {AvatarSpeechBubble} from './AvatarSpeechBubble';
import {EASE_SMOOTH} from '../../lib/motion';

interface PersonalAvatarProps {
  visible: boolean;
  isDismissed: boolean;
  isBubbleOpen: boolean;
  animationState: AvatarAnimationState;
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
  clickPulseCount: number;
  onAvatarClick: () => void;
  onReplay: () => void;
  onToggleVoice: () => void;
  onToggleBubble: () => void;
  onDismiss: () => void;
  onRestore: () => void;
}

export const PersonalAvatar = memo(function PersonalAvatar({
  visible,
  isDismissed,
  isBubbleOpen,
  animationState,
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
  clickPulseCount,
  onAvatarClick,
  onReplay,
  onToggleVoice,
  onToggleBubble,
  onDismiss,
  onRestore,
}: PersonalAvatarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [thumbError, setThumbError] = useState(false);

  if (!visible) return null;

  return (
    <aside
      aria-label="Personal portfolio guide"
      className="pointer-events-none fixed bottom-3 right-3 sm:bottom-5 sm:right-5 lg:bottom-6 lg:right-6 z-40 max-w-[calc(100vw-1.5rem)]"
    >
      <AnimatePresence mode="wait">
        {isDismissed ? (
          <motion.button
            key="avatar-launcher"
            type="button"
            onClick={onRestore}
            aria-label="Open Pratik portfolio guide"
            title="Meet Pratik — Portfolio Guide"
            initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.9, y: 10}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={
              prefersReducedMotion
                ? {opacity: 0}
                : {
                    opacity: 0,
                    scale: 0.9,
                    y: 10,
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
                    mass: 0.75,
                    opacity: {duration: 0.18, ease: EASE_SMOOTH},
                  }
            }
            whileTap={prefersReducedMotion ? undefined : {scale: 0.94}}
            className="pointer-events-auto group flex items-center gap-2 rounded-2xl border border-[#E7E9F1] bg-white/96 p-1.5 pr-3.5 min-h-[48px] shadow-[0_12px_30px_-8px_rgba(21,23,44,0.18)] hover:border-[#6455E8]/50 transition-[transform,border-color,box-shadow] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] transform-gpu will-change-[transform,opacity]"
          >
            <span className="h-9 w-9 overflow-hidden rounded-xl border border-[#6455E8]/30 bg-[#F1EEFF] shrink-0 flex items-center justify-center">
              {thumbError ? (
                <span className="font-display text-xs font-semibold text-[#6455E8]">PG</span>
              ) : (
                <img
                  src={AVATAR_POSE_ASSETS.idle}
                  alt="Pratik avatar"
                  loading="eager"
                  decoding="async"
                  onError={() => setThumbError(true)}
                  className="h-full w-full object-cover object-top"
                />
              )}
            </span>
            <span className="text-xs font-semibold text-[#15172C] group-hover:text-[#6455E8] transition-colors whitespace-nowrap">
              Guide
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="avatar-active-guide"
            initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 14, scale: 0.95}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={
              prefersReducedMotion
                ? {opacity: 0}
                : {
                    opacity: 0,
                    y: 10,
                    scale: 0.96,
                    transition: {duration: 0.16, ease: EASE_SMOOTH},
                  }
            }
            transition={
              prefersReducedMotion
                ? {duration: 0.1}
                : {
                    type: 'spring',
                    stiffness: 360,
                    damping: 30,
                    mass: 0.78,
                    opacity: {duration: 0.2, ease: EASE_SMOOTH},
                  }
            }
            className="flex flex-col items-end sm:flex-row sm:items-end gap-2.5 sm:gap-3.5 transform-gpu will-change-[transform,opacity]"
          >
            {/* Contextual Speech Bubble */}
            <AnimatePresence>
              {isBubbleOpen && (
                <AvatarSpeechBubble
                  key="avatar-speech-bubble"
                  messageKey={messageKey}
                  sectionLabel={sectionLabel}
                  speech={speech}
                  actionLabel={actionLabel}
                  onActionClick={onActionClick}
                  voiceSupported={voiceSupported}
                  voiceEnabled={voiceEnabled}
                  isLoadingVoice={isLoadingVoice}
                  isSpeaking={isSpeaking}
                  voiceError={voiceError}
                  onReplay={onReplay}
                  onToggleVoice={onToggleVoice}
                  onHideBubble={onToggleBubble}
                  onDismiss={onDismiss}
                />
              )}
            </AnimatePresence>

            {/* Avatar Stage + Bubble Toggle Control */}
            <div className="pointer-events-auto relative flex items-center gap-2 sm:gap-2.5">
              {!isBubbleOpen && (
                <motion.button
                  type="button"
                  onClick={onToggleBubble}
                  aria-label="Show Pratik's guide message"
                  title="Show message"
                  initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.88, x: 6}}
                  animate={{opacity: 1, scale: 1, x: 0}}
                  transition={
                    prefersReducedMotion
                      ? {duration: 0.1}
                      : {type: 'spring', stiffness: 380, damping: 28, mass: 0.72}
                  }
                  whileTap={prefersReducedMotion ? undefined : {scale: 0.92}}
                  className="mb-2.5 sm:mb-3 inline-flex h-11 w-11 lg:h-10 lg:w-10 shrink-0 items-center justify-center rounded-2xl border border-[#E7E9F1] bg-white text-[#6455E8] shadow-[0_8px_20px_-4px_rgba(21,23,44,0.16)] hover:border-[#6455E8]/60 hover:bg-[#F7F8FC] active:scale-95 transition-[transform,border-color,background-color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] transform-gpu"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              )}

              <AvatarAnimation
                animationState={animationState}
                isSpeaking={isSpeaking}
                isBubbleOpen={isBubbleOpen}
                clickPulseCount={clickPulseCount}
                paused={isDismissed}
                onAvatarClick={onAvatarClick}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
});
