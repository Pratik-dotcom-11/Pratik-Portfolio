import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {MessageSquare} from 'lucide-react';
import {
  AVATAR_POSE_ASSETS,
  type AvatarAnimationState,
} from '../../data/avatarConfig';
import {AvatarAnimation} from './AvatarAnimation';
import {AvatarSpeechBubble} from './AvatarSpeechBubble';
import {EASE_EDITORIAL} from '../../lib/motion';
import type {VoicePlaybackStatus} from '../../lib/voicePlayer';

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
  playbackStatus: VoicePlaybackStatus;
  isMuted: boolean;
  voiceError: string | null;
  isSpeaking: boolean;
  clickPulseCount: number;
  onAvatarClick: () => void;
  onPlayPause: () => void;
  onReplay: () => void;
  onToggleMute: () => void;
  onOpenVoiceStudio: () => void;
  onToggleBubble: () => void;
  onDismiss: () => void;
  onRestore: () => void;
}

export function PersonalAvatar({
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
  playbackStatus,
  isMuted,
  voiceError,
  isSpeaking,
  clickPulseCount,
  onAvatarClick,
  onPlayPause,
  onReplay,
  onToggleMute,
  onOpenVoiceStudio,
  onToggleBubble,
  onDismiss,
  onRestore,
}: PersonalAvatarProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!visible) return null;

  return (
    <aside
      aria-label="Personal portfolio guide"
      className="pointer-events-none fixed bottom-4 right-4 sm:bottom-5 sm:right-5 lg:bottom-6 lg:right-6 z-40 max-w-[calc(100vw-2rem)]"
    >
      <AnimatePresence mode="wait">
        {isDismissed ? (
          <motion.button
            key="avatar-launcher"
            type="button"
            onClick={onRestore}
            aria-label="Open Pratik portfolio guide"
            title="Meet Pratik — Portfolio Guide"
            initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.85, y: 12}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.85, y: 12}}
            transition={{duration: 0.25, ease: EASE_EDITORIAL}}
            whileHover={prefersReducedMotion ? undefined : {scale: 1.06, y: -2}}
            whileTap={prefersReducedMotion ? undefined : {scale: 0.94}}
            className="pointer-events-auto group flex items-center gap-2 rounded-2xl border border-[#E7E9F1] bg-white/96 p-1.5 pr-3 shadow-[0_12px_30px_-8px_rgba(21,23,44,0.18)] hover:border-[#6455E8]/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
          >
            <span className="h-9 w-9 overflow-hidden rounded-xl border border-[#6455E8]/30 bg-[#F7F8FC] shrink-0">
              <img
                src={AVATAR_POSE_ASSETS.idle}
                alt="Pratik avatar"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </span>
            <span className="text-xs font-semibold text-[#15172C] group-hover:text-[#6455E8] transition-colors whitespace-nowrap">
              Guide
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="avatar-active-guide"
            initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 20, scale: 0.94}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 16, scale: 0.94}}
            transition={{duration: 0.36, ease: EASE_EDITORIAL}}
            className="flex flex-col items-end sm:flex-row sm:items-end gap-2.5 sm:gap-3.5"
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
                  playbackStatus={playbackStatus}
                  isMuted={isMuted}
                  voiceError={voiceError}
                  onPlayPause={onPlayPause}
                  onReplay={onReplay}
                  onToggleMute={onToggleMute}
                  onOpenVoiceStudio={onOpenVoiceStudio}
                  onHideBubble={onToggleBubble}
                  onDismiss={onDismiss}
                />
              )}
            </AnimatePresence>

            {/* Avatar Stage + Bubble Toggle Control */}
            <div className="pointer-events-auto relative flex items-end">
              {!isBubbleOpen && (
                <motion.button
                  type="button"
                  onClick={onToggleBubble}
                  aria-label="Show Pratik's guide message"
                  title="Show message"
                  initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.8}}
                  animate={{opacity: 1, scale: 1}}
                  whileHover={prefersReducedMotion ? undefined : {scale: 1.08}}
                  whileTap={prefersReducedMotion ? undefined : {scale: 0.94}}
                  className="absolute -top-2 -left-2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E7E9F1] bg-white text-[#6455E8] shadow-[0_8px_18px_-4px_rgba(21,23,44,0.18)] hover:border-[#6455E8]/60 hover:bg-[#F7F8FC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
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
}
