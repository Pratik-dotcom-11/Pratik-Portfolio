import {memo, useEffect, useState} from 'react';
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
    x: number[];
    y: number[];
    rotate: number[];
    scale: number[];
    duration: number;
    shadowScale: number[];
    shadowOpacity: number[];
  }
> = {
  idle: {
    x: [0, 1.5, 0, -1.5, 0],
    y: [0, -6.5, -1.5, -5, 0],
    rotate: [0, 1.1, 0, -1.1, 0],
    scale: [1, 1.018, 1.004, 1.014, 1],
    duration: 4.6,
    shadowScale: [1, 0.84, 0.96, 0.88, 1],
    shadowOpacity: [0.22, 0.12, 0.19, 0.14, 0.22],
  },
  greeting: {
    x: [0, -2, 2, -1, 0],
    y: [0, -9, -1, -6.5, 0],
    rotate: [0, -4, 3.2, -2, 0],
    scale: [1, 1.045, 1.01, 1.03, 1],
    duration: 2.35,
    shadowScale: [1, 0.78, 0.96, 0.84, 1],
    shadowOpacity: [0.24, 0.1, 0.2, 0.13, 0.24],
  },
  talking: {
    x: [0, 1.2, -1.2, 0.8, 0],
    y: [0, -5.5, -1, -4, 0],
    rotate: [0, 2, -1.5, 1.4, 0],
    scale: [1, 1.03, 1.005, 1.022, 1],
    duration: 2.1,
    shadowScale: [1, 0.86, 0.97, 0.9, 1],
    shadowOpacity: [0.22, 0.13, 0.2, 0.15, 0.22],
  },
  explaining: {
    x: [0, -1.5, 1, 0],
    y: [0, -6.5, -1.5, 0],
    rotate: [0, -2.6, 1.6, 0],
    scale: [1, 1.03, 1.005, 1],
    duration: 2.5,
    shadowScale: [1, 0.84, 0.95, 1],
    shadowOpacity: [0.22, 0.12, 0.19, 0.22],
  },
  pointing: {
    x: [0, -2.5, -0.5, 0],
    y: [0, -7, -1.5, 0],
    rotate: [0, -3.2, -1.4, 0],
    scale: [1, 1.035, 1.01, 1],
    duration: 2.45,
    shadowScale: [1, 0.82, 0.94, 1],
    shadowOpacity: [0.22, 0.12, 0.18, 0.22],
  },
  presenting: {
    x: [0, -2, 1.5, 0],
    y: [0, -7.5, -2, 0],
    rotate: [0, -2.8, 1.2, 0],
    scale: [1, 1.035, 1.008, 1],
    duration: 2.6,
    shadowScale: [1, 0.82, 0.95, 1],
    shadowOpacity: [0.22, 0.11, 0.18, 0.22],
  },
  thinking: {
    x: [0, 1.5, -1, 0],
    y: [0, -5, -2, 0],
    rotate: [0, 3.4, 1.6, 0],
    scale: [1, 1.015, 1.004, 1],
    duration: 3.6,
    shadowScale: [1, 0.88, 0.95, 1],
    shadowOpacity: [0.2, 0.13, 0.18, 0.2],
  },
  celebrating: {
    x: [0, -2.5, 2.5, -1, 0],
    y: [0, -10.5, -2, -7, 0],
    rotate: [0, -3.5, 3.2, -1.5, 0],
    scale: [1, 1.06, 1.01, 1.04, 1],
    duration: 1.95,
    shadowScale: [1, 0.72, 0.95, 0.8, 1],
    shadowOpacity: [0.24, 0.09, 0.2, 0.12, 0.24],
  },
  'waving-goodbye': {
    x: [0, 2, -2, 1, 0],
    y: [0, -8, -1.5, -5.5, 0],
    rotate: [0, 3.6, -3, 2, 0],
    scale: [1, 1.035, 1.005, 1.02, 1],
    duration: 2.35,
    shadowScale: [1, 0.8, 0.96, 0.86, 1],
    shadowOpacity: [0.23, 0.11, 0.2, 0.14, 0.23],
  },
};

export const AvatarAnimation = memo(function AvatarAnimation({
  animationState,
  isSpeaking,
  isBubbleOpen,
  clickPulseCount,
  paused = false,
  onAvatarClick,
}: AvatarAnimationProps) {
  const prefersReducedMotion = useReducedMotion();
  const [loadedUrls, setLoadedUrls] = useState<Record<string, boolean>>({});
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [displaySrc, setDisplaySrc] = useState<string>(() => AVATAR_POSE_ASSETS[animationState]);
  const [baseSrc, setBaseSrc] = useState<string>(() => AVATAR_POSE_ASSETS[animationState]);
  const [finePointer, setFinePointer] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : false
  );
  const [docHidden, setDocHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    const syncVisibility = () => setDocHidden(document.hidden);
    mq.addEventListener('change', sync);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      mq.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  // Preload and decode all 6 pose assets eagerly so switches never flash blank
  useEffect(() => {
    let cancelled = false;

    for (const url of UNIQUE_AVATAR_PRELOAD_URLS) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;

      const markLoaded = () => {
        if (cancelled) return;
        setLoadedUrls((prev) => (prev[url] ? prev : {...prev, [url]: true}));
      };

      if (img.complete && img.naturalWidth > 0) {
        markLoaded();
      } else {
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(markLoaded);
          } else {
            markLoaded();
          }
        };
        img.onerror = () => {
          if (!cancelled) {
            setFailedUrls((prev) => (prev[url] ? prev : {...prev, [url]: true}));
          }
        };
      }
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const poseSrc = AVATAR_POSE_ASSETS[animationState];

  // Keep showing the currently loaded pose until the newly requested pose has finished loading/decoding
  useEffect(() => {
    if (loadedUrls[poseSrc]) {
      setDisplaySrc(poseSrc);
      return;
    }
    if (!loadedUrls[displaySrc]) {
      const firstReady = UNIQUE_AVATAR_PRELOAD_URLS.find((u) => loadedUrls[u]);
      if (firstReady) {
        setDisplaySrc(firstReady);
        setBaseSrc(firstReady);
      }
    }
  }, [poseSrc, loadedUrls, displaySrc]);

  // Promote baseSrc only after the 200ms cross-fade settles so combined opacity is always 100%
  useEffect(() => {
    if (!loadedUrls[displaySrc] || baseSrc === displaySrc) return;
    const timer = window.setTimeout(() => {
      setBaseSrc(displaySrc);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [displaySrc, baseSrc, loadedUrls]);

  const anyLoaded = UNIQUE_AVATAR_PRELOAD_URLS.some((u) => loadedUrls[u]);
  const allFailed = UNIQUE_AVATAR_PRELOAD_URLS.every((u) => failedUrls[u]);
  const choreography = STATE_MOTION[animationState];
  const shouldAnimate = !prefersReducedMotion && !paused && !docHidden;

  return (
    <div className="relative flex flex-col items-center justify-center select-none pb-2.5 sm:pb-3">
      {/* Subtle Ambient Soft Glow Aura Behind Avatar */}
      {shouldAnimate && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -m-2.5 rounded-full"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(100,85,232,0.22) 0%, rgba(182,167,255,0.14) 48%, transparent 74%)',
          }}
          animate={{
            scale: isSpeaking ? [0.96, 1.14, 0.96] : [0.94, 1.06, 0.94],
            opacity: isSpeaking ? [0.65, 1, 0.65] : [0.45, 0.78, 0.45],
          }}
          transition={{
            duration: isSpeaking ? 1.8 : 3.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Subtle speaking / interactive energy ring */}
      {shouldAnimate && (isSpeaking || animationState === 'greeting' || animationState === 'celebrating') && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 bottom-2.5 sm:bottom-3 -m-1.5 rounded-[28px] sm:rounded-[34px] border border-[#6455E8]/40"
          initial={{scale: 0.94, opacity: 0.55}}
          animate={{scale: [0.96, 1.12, 1.2], opacity: [0.48, 0.2, 0]}}
          transition={{duration: 2.2, repeat: Infinity, ease: 'easeOut'}}
        />
      )}

      {/* One-shot click feedback ripple */}
      <AnimatePresence>
        {shouldAnimate && clickPulseCount > 0 && (
          <motion.span
            key={clickPulseCount}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 bottom-2.5 sm:bottom-3 -m-1 rounded-[26px] sm:rounded-[32px] border-2 border-[#6455E8]/65"
            initial={{scale: 0.9, opacity: 0.9}}
            animate={{scale: 1.26, opacity: 0}}
            exit={{opacity: 0}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
          />
        )}
      </AnimatePresence>

      {/* Interactive 3D Character Floating Stage Button */}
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
                x: choreography.x,
                y: choreography.y,
                rotate: choreography.rotate,
                scale: choreography.scale,
              }
            : {x: 0, y: 0, rotate: 0, scale: 1}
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
        whileHover={prefersReducedMotion || !finePointer ? undefined : {scale: 1.06, y: -5}}
        whileTap={prefersReducedMotion ? undefined : {scale: 0.94, y: 0}}
        className="group relative h-[60px] w-[60px] sm:h-[84px] sm:w-[84px] lg:h-[104px] lg:w-[104px] rounded-[22px] sm:rounded-[28px] lg:rounded-[32px] p-[2.5px] bg-gradient-to-br from-[#6455E8] via-[#B6A7FF] to-[#3478F6] shadow-[0_14px_34px_-8px_rgba(100,85,232,0.38),0_4px_12px_-2px_rgba(21,23,44,0.14)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8FC] will-change-transform"
      >
        <div className="relative h-full w-full overflow-hidden rounded-[20px] sm:rounded-[26px] lg:rounded-[30px] bg-[#F7F8FC]">
          {/* Base monogram placeholder visible only before any image loads or if all fail */}
          <div
            aria-hidden={anyLoaded && !allFailed}
            className="absolute inset-0 z-0 flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F1EEFF] to-[#E7E9F1] font-display text-lg sm:text-2xl font-semibold text-[#6455E8]"
          >
            PG
          </div>

          {/* Permanently mounted pose stack — zero unmount/remount blanks on mobile or desktop */}
          {!allFailed &&
            UNIQUE_AVATAR_PRELOAD_URLS.map((url) => {
              const isLoaded = Boolean(loadedUrls[url]);
              const isActive = url === displaySrc && isLoaded;
              const isBase = url === baseSrc && !failedUrls[url];
              return (
                <img
                  key={url}
                  src={url}
                  alt={
                    url === displaySrc
                      ? `Pratik Ghosh 3D guide avatar (${animationState})`
                      : ''
                  }
                  aria-hidden={url !== displaySrc}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  onLoad={() =>
                    setLoadedUrls((prev) => (prev[url] ? prev : {...prev, [url]: true}))
                  }
                  onError={() =>
                    setFailedUrls((prev) => (prev[url] ? prev : {...prev, [url]: true}))
                  }
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top ${
                    isActive
                      ? 'z-10 opacity-100 transition-opacity duration-200 ease-out'
                      : isBase
                        ? 'z-[5] opacity-100'
                        : 'z-0 opacity-0'
                  }`}
                />
              );
            })}

          {/* Subtle studio rim sheen on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[20px] sm:rounded-[26px] lg:rounded-[30px] ring-1 ring-inset ring-white/60 transition-opacity duration-200 group-hover:ring-[#6455E8]/40"
          />

          {/* Compact voice wave micro-indicator only while actively speaking */}
          {isSpeaking && (
            <div
              aria-hidden="true"
              className="absolute bottom-1.5 right-1.5 flex items-end gap-[2px] rounded-md bg-white/95 px-1.5 py-1 shadow-xs border border-[#E7E9F1]"
            >
              {[0, 1, 2].map((bar) => (
                <motion.span
                  key={bar}
                  className="h-[10px] w-[2.5px] origin-bottom rounded-full bg-[#6455E8]"
                  animate={
                    prefersReducedMotion || !shouldAnimate
                      ? {scaleY: 0.7}
                      : {scaleY: [0.4, 1, 0.5, 0.9, 0.4]}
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

      {/* Dynamic Counter-Breathing Ground Shadow (anchors physical levitation depth) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 h-3.5 w-12 sm:w-16 lg:w-[78px] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(closest-side, rgba(21,23,44,0.85) 0%, rgba(21,23,44,0.36) 56%, transparent 100%)',
        }}
        animate={
          shouldAnimate
            ? {
                scaleX: choreography.shadowScale,
                opacity: choreography.shadowOpacity,
              }
            : {scaleX: 1, opacity: 0.18}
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
      />
    </div>
  );
});
