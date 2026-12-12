import {motion, useReducedMotion} from 'motion/react';
import {MousePointerClick} from 'lucide-react';
import {HOBBY_SCENES, type HobbyId} from '../../../data/hobbiesData';

interface DefaultInterestSceneProps {
  onSelectHobby: (id: HobbyId) => void;
}

export function DefaultInterestScene({onSelectHobby}: DefaultInterestSceneProps) {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-full w-full min-h-[380px] sm:min-h-[440px] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8F7FA] via-[#F1EEFF]/80 to-[#FDF0F5]/80 p-6 sm:p-10 text-center">
      {/* Subtle architectural concentric orbital rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute inset-0 m-auto h-[340px] w-[340px] sm:h-[420px] sm:w-[420px] opacity-60"
        fill="none"
      >
        <motion.circle
          cx="200"
          cy="200"
          r="110"
          stroke="#B6A7FF"
          strokeWidth="1"
          strokeDasharray="4 6"
          animate={reduced ? undefined : {rotate: 360}}
          transition={{duration: 36, repeat: Infinity, ease: 'linear'}}
          style={{transformOrigin: '200px 200px'}}
        />
        <motion.circle
          cx="200"
          cy="200"
          r="165"
          stroke="#6455E8"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="8 8"
          animate={reduced ? undefined : {rotate: -360}}
          transition={{duration: 48, repeat: Infinity, ease: 'linear'}}
          style={{transformOrigin: '200px 200px'}}
        />
      </svg>

      <motion.div
        initial={{opacity: 0, scale: 0.95}}
        animate={{opacity: 1, scale: 1}}
        transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
        className="relative z-10 max-w-md flex flex-col items-center"
      >
        <div className="h-14 w-14 rounded-2xl border border-[#B6A7FF]/60 bg-white shadow-[0_14px_30px_-10px_rgba(100,85,232,0.28)] flex items-center justify-center">
          <MousePointerClick className="h-6 w-6 text-[#6455E8]" aria-hidden="true" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#6455E8]">
          Interactive Showcase
        </p>
        <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#171626]">
          Select an Interest to Explore
        </h3>
        <p className="mt-3 text-sm text-[#5F5D73] leading-[1.65]">
          Click any bar on the left—or choose a quick preview below—to reveal its custom animated scene.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {HOBBY_SCENES.map((hobby) => (
            <button
              key={hobby.id}
              type="button"
              onClick={() => onSelectHobby(hobby.id)}
              className="rounded-xl border border-[#E8E5EE] bg-white px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#171626] hover:border-[#6455E8] hover:text-[#6455E8] transition-colors cursor-pointer shadow-xs"
            >
              {hobby.title}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
