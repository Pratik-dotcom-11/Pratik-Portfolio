import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  AudioLines,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {AvatarInteractionControls} from './AvatarInteractionControls';
import {EASE_EDITORIAL} from '../../lib/motion';
import type {VoicePlaybackStatus} from '../../lib/voicePlayer';

interface AvatarSpeechBubbleProps {
  messageKey: string;
  sectionLabel: string;
  speech: string;
  actionLabel?: string;
  onActionClick?: () => void;
  voiceSupported: boolean;
  playbackStatus: VoicePlaybackStatus;
  isMuted: boolean;
  voiceError: string | null;
  onPlayPause: () => void;
  onReplay: () => void;
  onToggleMute: () => void;
  onOpenVoiceStudio: () => void;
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
  playbackStatus,
  isMuted,
  voiceError,
  onPlayPause,
  onReplay,
  onToggleMute,
  onOpenVoiceStudio,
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
    }, 260);

    return () => window.clearTimeout(timer);
  }, [messageKey, prefersReducedMotion]);

  const isLoading = playbackStatus === 'loading';
  const isPlaying = playbackStatus === 'playing';
  const isPaused = playbackStatus === 'paused';

  const playButtonLabel = isLoading
    ? 'Preparing...'
    : isPlaying
      ? 'Pause'
      : isPaused
        ? 'Resume'
        : 'Play voice';

  return (
    <motion.div
      role="region"
      aria-label="Pratik guide message"
      aria-live="polite"
      initial={
        prefersReducedMotion
          ? {opacity: 0}
          : {opacity: 0, x: 18, y: 12, scale: 0.86, rotate: 1.4}
      }
      animate={{opacity: 1, x: 0, y: 0, scale: 1, rotate: 0}}
      exit={
        prefersReducedMotion
          ? {opacity: 0}
          : {opacity: 0, x: 14, y: 10, scale: 0.88, rotate: 1}
      }
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 26,
        mass: 0.85,
        opacity: {duration: 0.22, ease: EASE_EDITORIAL},
      }}
      className="pointer-events-auto relative origin-bottom-right sm:origin-right w-[min(324px,calc(100vw-2rem))] sm:w-[318px] lg:w-[342px] rounded-2xl border border-[#E7E9F1] bg-[#F7F8FC] shadow-[0_20px_46px_-12px_rgba(21,23,44,0.2),0_4px_16px_-4px_rgba(100,85,232,0.16)] overflow-visible will-change-transform"
    >
      {/* Self-drawing Electric Indigo top accent hairline */}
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

      <div className="px-4 pt-3 pb-3.5">
        {/* Top Row: Clean unboxed metadata + window actions */}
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
            onHideBubble={onHideBubble}
            onDismiss={onDismiss}
          />
        </div>

        {/* Always-visible captions alongside speech */}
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
                aria-label="Pratik is preparing a caption"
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
                initial={
                  prefersReducedMotion
                    ? {opacity: 1}
                    : {opacity: 0, y: 6, clipPath: 'inset(0% 0% 18% 0%)'}
                }
                animate={{opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)'}}
                exit={{opacity: 0, y: -4}}
                transition={{duration: 0.28, ease: EASE_EDITORIAL}}
                className="text-[13px] sm:text-[13.5px] leading-[1.58] text-[#15172C]"
              >
                {speech}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Voice Playback Transport Bar */}
        {voiceSupported && (
          <div
            className="mt-3 pt-2.5 border-t border-[#E7E9F1]/80 flex items-center justify-between gap-2"
            role="group"
            aria-label="Voice playback controls"
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPlayPause}
                aria-label={isLoading ? 'Cancel voice loading' : playButtonLabel}
                title={isLoading ? 'Click to cancel' : playButtonLabel}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 h-9 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                  isPlaying || isLoading
                    ? 'bg-[#6455E8] text-white hover:bg-[#5344D6]'
                    : 'bg-white border border-[#E7E9F1] text-[#15172C] hover:border-[#6455E8]/55 hover:text-[#6455E8]'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : isPlaying ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{playButtonLabel}</span>
              </button>

              <button
                type="button"
                onClick={onReplay}
                disabled={isLoading}
                aria-label="Replay introduction"
                title="Replay introduction"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E9F1] bg-white text-[#64748B] hover:text-[#6455E8] hover:border-[#6455E8]/45 disabled:opacity-45 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={isMuted}
                aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}
                title={isMuted ? 'Unmute voice' : 'Mute voice'}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                  isMuted
                    ? 'border-[#D6336C]/40 bg-[#FDF0F5] text-[#D6336C]'
                    : 'border-[#E7E9F1] bg-white text-[#64748B] hover:text-[#6455E8] hover:border-[#6455E8]/45'
                }`}
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenVoiceStudio}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E9F1] bg-white hover:border-[#6455E8]/50 hover:text-[#6455E8] px-2.5 h-9 text-xs font-medium text-[#5F5D73] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              title="Open Voice Studio to audition the full sample script"
            >
              <AudioLines className="h-3.5 w-3.5 text-[#6455E8]" aria-hidden="true" />
              <span>Voice Studio</span>
            </button>
          </div>
        )}

        {/* Graceful Audio Error Feedback */}
        {voiceError && (
          <div
            role="status"
            className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[#D6336C]/25 bg-[#FDF0F5] px-2.5 py-1.5 text-[11px] text-[#9E1C4B]"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{voiceError}</span>
            </span>
            <button
              type="button"
              onClick={onPlayPause}
              className="font-semibold underline underline-offset-2 hover:text-[#15172C] cursor-pointer whitespace-nowrap shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Optional Contextual Quick-Jump Action */}
        {actionLabel && onActionClick && (
          <motion.div
            key={`action-${messageKey}`}
            initial={prefersReducedMotion ? false : {opacity: 0, y: 4}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.28, delay: 0.12, ease: EASE_EDITORIAL}}
            className="mt-2.5 pt-2 border-t border-[#E7E9F1]/80 flex items-center justify-between gap-2"
          >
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
              {isMuted ? 'Audio muted' : isPlaying ? 'Speaking now' : 'Click Play to listen'}
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
