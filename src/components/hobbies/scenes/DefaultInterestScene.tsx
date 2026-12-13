import {motion, useReducedMotion} from 'motion/react';
import {HOBBY_SCENES, type HobbyId} from '../../../data/hobbiesData';
import {PratikHead, PratikLimb, PratikNameTag} from './PratikStickman';

interface DefaultInterestSceneProps {
  onSelectHobby: (id: HobbyId) => void;
}

export function DefaultInterestScene({onSelectHobby}: DefaultInterestSceneProps) {
  const reduced = useReducedMotion();

  return (
    <div className="relative flex-1 h-full w-full min-h-[380px] sm:min-h-[440px] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8F7FA] via-[#F1EEFF]/80 to-[#FDF0F5]/80 p-6 sm:p-10 text-center">
      {/* Subtle architectural concentric orbital rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute inset-0 m-auto h-[340px] w-[340px] sm:h-[420px] sm:w-[420px] opacity-55"
        fill="none"
      >
        <motion.circle
          cx="200"
          cy="200"
          r="112"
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
          r="166"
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
        {/* Pratik Stickman Greeting Stage */}
        <div className="relative h-36 w-44 flex items-center justify-center">
          <svg
            viewBox="0 0 180 155"
            className="h-full w-full overflow-visible"
            role="img"
            aria-label="Pratik stickman character waving hello"
          >
            {/* Ground shadow */}
            <motion.ellipse
              cx="90"
              cy="142"
              rx="26"
              ry="5"
              fill="#6455E8"
              opacity="0.16"
              animate={reduced ? undefined : {rx: [26, 22, 26], opacity: [0.16, 0.1, 0.16]}}
              transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
            />

            <PratikNameTag x={90} y={14} accent="#6455E8" theme="light" />

            {/* Subtle floating body bounce */}
            <motion.g
              animate={reduced ? undefined : {y: [0, -3.5, 0]}}
              transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
            >
              {/* Legs */}
              <PratikLimb d="M 88 98 L 78 120 L 74 139" stroke="#171626" width={4.8} halo={false} />
              <PratikLimb d="M 92 98 L 102 120 L 106 139" stroke="#171626" width={4.8} halo={false} />
              {/* Sneakers */}
              <path d="M 70 139 L 81 139" stroke="#6455E8" strokeWidth="5.2" strokeLinecap="round" />
              <path d="M 102 139 L 114 139" stroke="#6455E8" strokeWidth="5.2" strokeLinecap="round" />

              {/* Torso */}
              <PratikLimb d="M 90 62 L 90 98" stroke="#171626" width={5.4} halo={false} />
              {/* Signature Electric Indigo collar/scarf accent */}
              <path
                d="M 83 66 Q 90 73 97 66"
                fill="none"
                stroke="#6455E8"
                strokeWidth="4.5"
                strokeLinecap="round"
              />

              {/* Left relaxed arm */}
              <PratikLimb d="M 88 68 L 73 84 L 76 98" stroke="#171626" width={4.6} halo={false} />

              {/* Right waving arm */}
              <motion.g
                style={{transformOrigin: '92px 68px'}}
                animate={reduced ? undefined : {rotate: [0, -14, 10, -14, 0]}}
                transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
              >
                <PratikLimb d="M 92 68 L 112 58 L 122 40" stroke="#171626" width={4.6} halo={false} />
              </motion.g>

              {/* Head */}
              <PratikHead x={90} y={44} mood="happy" facing="right" reduced={Boolean(reduced)} />
            </motion.g>
          </svg>
        </div>

        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#6455E8]">
          Interactive Showcase
        </p>
        <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#171626]">
          Watch Pratik in Action
        </h3>
        <p className="mt-2.5 text-sm text-[#5F5D73] leading-[1.65]">
          Pick any interest on the left—or choose a scene below—to explore and interact with Pratik&apos;s animated stories.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {HOBBY_SCENES.map((hobby) => (
            <button
              key={hobby.id}
              type="button"
              onClick={() => onSelectHobby(hobby.id)}
              className="rounded-xl border border-[#E8E5EE] bg-white px-3 py-1.5 min-h-[38px] text-xs font-medium text-[#171626] hover:border-[#6455E8] hover:text-[#6455E8] transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
            >
              {hobby.title}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
