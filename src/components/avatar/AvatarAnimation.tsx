import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  AVATAR_POSE_ASSETS,
  UNIQUE_AVATAR_PRELOAD_URLS,
  type AvatarAnimationState,
} from '../../data/avatarConfig';

interface AvatarAnimationProps {
  animationState: AvatarAnimationState;
  isSpeaking: boolean;
  isBubbleOpen: boolean;
  clickPulseCount: number;
  paused?: boolean;
  onAvatarClick: () => void;
}

const STATE_MOTION: Record<
  AvatarAnimationState,
  {
    y: number[];
    rotate: number[];
    scale: number[];
    duration: number;
  }
> = {
  idle: {
    y: [0, -3.5, 0],
    rotate: [0, 0.8, 0, -0.8, 0],
    scale: [1, 1.01, 1],
    duration: 4.2,
  },
  greeting: {
    y: [0, -6, 0, -4, 0],
    rotate: [0, -3.5, 3, -2, 0],
    scale: [1, 1.035, 1.01, 1.025, 1],
    duration: 2.1,
  },
  talking: {
    y: [0, -3, 0, -2, 0],
    rotate: [0, 1.8, -1.2, 1.2, 0],
    scale: [1, 1.025, 1, 1.02, 1],
    duration: 1.85,
  },
  explaining: {
    y: [0, -3.5, 0],
    rotate: [0, -2.2, 1.5, 0],
    scale: [1, 1.025, 1],
    duration: 2.2,
  },
  pointing: {
    y: [0, -4, 0],
    rotate: [0, -2.8, -1.2, 0],
    scale: [1, 1.03, 1],
    duration: 2.3,
  },
  presenting: {
    y: [0, -4.5, 0],
    rotate: [0, -2.5, 1, 0],
    scale: [1, 1.03, 1],
    duration: 2.4,
  },
  thinking: {
    y: [0, -2.5, 0],
    rotate: [0, 3.2, 1.5, 0],
    scale: [1, 1.01, 1],
    duration: 3.4,
  },
  celebrating: {
    y: [0, -8, -1, -5, 0],
    rotate: [0, -3, 3, -1.5, 0],
    scale: [1, 1.055, 1.01, 1.035, 1],
    duration: 1.75,
  },
  'waving-goodbye': {
    y: [0, -5.5, 0, -3.5, 0],
    rotate: [0, 3.5, -3, 2, 0],
    scale: [1, 1.03, 1],
    duration: 2.1,
  },
};

export function AvatarAnimation({
  animationState,
  isSpeaking,
  isBubbleOpen,
  clickPulseCount,
  paused = false,
  onAvatarClick,
}: AvatarAnimationProps) {
  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);

  // Preload all 6 consistent poses once so state switches are zero-flicker
  useEffect(() => {
    for (const url of UNIQUE_AVATAR_PRELOAD_URLS) {
      const img = new Image();
      img.src = url;
    }
  }, []);

  const poseSrc = AVATAR_POSE_ASSETS[animationState];
  const choreography = STATE_MOTION[animationState];
  const shouldAnimate = !prefersReducedMotion && !paused;

  return (
    <div className="relative flex items-center justify-center select-none">
      {/* Subtle speaking / interactive energy ring */}
      {shouldAnimate && (isSpeaking || animationState === 'greeting' || animationState === 'celebrating') && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-[28px] sm:rounded-[34px] border border-[#6455E8]/35"
          initial={{scale: 0.94, opacity: 0.55}}
          animate={{scale: [0.96, 1.12, 1.18], opacity: [0.45, 0.2, 0]}}
          transition={{duration: 2.2, repeat: Infinity, ease: 'easeOut'}}
        />
      )}

      {/* One-shot click feedback ripple */}
      <AnimatePresence>
        {shouldAnimate && clickPulseCount > 0 && (
          <motion.span
            key={clickPulseCount}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-[26px] sm:rounded-[32px] border-2 border-[#6455E8]/60"
            initial={{scale: 0.9, opacity: 0.85}}
            animate={{scale: 1.24, opacity: 0}}
            exit={{opacity: 0}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
          />
        )}
      </AnimatePresence>

      {/* Interactive 3D Character Stage Button */}
      <motion.button
        type="button"
        onClick={onAvatarClick}
        aria-label={
          isBubbleOpen
            ? 'Pratik portfolio guide — click to replay introduction'
            : 'Pratik portfolio guide — click to open section guide'
        }
        title="Click Pratik to replay section guide"
        animate={
          shouldAnimate
            ? {
                y: choreography.y,
                rotate: choreography.rotate,
                scale: choreography.scale,
              }
            : {y: 0, rotate: 0, scale: 1}
        }
        transition={
          shouldAnimate
            ? {
                duration: choreography.duration,
                repeat: Infinity,
                ease: 'easeInOut',
              }
            : {duration: 0.2}
        }
        whileHover={prefersReducedMotion ? undefined : {scale: 1.055, y: -3}}
        whileTap={prefersReducedMotion ? undefined : {scale: 0.94}}
        className="group relative h-[60px] w-[60px] sm:h-[84px] sm:w-[84px] lg:h-[104px] lg:w-[104px] rounded-[22px] sm:rounded-[28px] lg:rounded-[32px] p-[2.5px] bg-gradient-to-br from-[#6455E8] via-[#B6A7FF] to-[#3478F6] shadow-[0_14px_34px_-8px_rgba(100,85,232,0.38),0_4px_12px_-2px_rgba(21,23,44,0.14)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8FC] will-change-transform"
      >
        <div className="relative h-full w-full overflow-hidden rounded-[20px] sm:rounded-[26px] lg:rounded-[30px] bg-[#F7F8FC]">
          {imageError ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F1EEFF] to-[#E7E9F1] font-display text-lg sm:text-2xl font-semibold text-[#6455E8]">
              PG
            </div>
          ) : (
            <AnimatePresence mode="sync" initial={false}>
              <motion.img
                key={poseSrc}
                src={poseSrc}
                alt={`Pratik Ghosh 3D guide avatar (${animationState})`}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImageError(true)}
                initial={prefersReducedMotion ? {opacity: 1} : {opacity: 0, scale: 1.04}}
                animate={{opacity: 1, scale: 1}}
                exit={prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.98}}
                transition={{duration: 0.26, ease: [0.16, 1, 0.3, 1]}}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            </AnimatePresence>
          )}

          {/* Subtle studio rim sheen on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[26px] lg:rounded-[30px] ring-1 ring-inset ring-white/60 transition-opacity duration-200 group-hover:ring-[#6455E8]/40"
          />

          {/* Compact voice wave micro-indicator only while actively speaking */}
          {isSpeaking && (
            <div
              aria-hidden="true"
              className="absolute bottom-1.5 right-1.5 flex items-end gap-[2px] rounded-md bg-white/92 px-1.5 py-1 shadow-xs border border-[#E7E9F1]"
            >
              {[0, 1, 2].map((bar) => (
                <motion.span
                  key={bar}
                  className="w-[2.5px] rounded-full bg-[#6455E8]"
                  animate={
                    prefersReducedMotion
                      ? {height: 7}
                      : {height: [4, 10, 5, 9, 4]}
                  }
                  transition={{
                    duration: 0.75 + bar * 0.14,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </motion.button>
    </div>
  );
}
