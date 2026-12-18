import {memo} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {HOBBY_SCENES, type HobbyId} from '../../../data/hobbiesData';
import {
  PratikHead,
  PratikJoint,
  PratikLimb,
  PratikNameTag,
  PratikTorso,
} from './PratikStickman';

interface DefaultInterestSceneProps {
  onSelectHobby: (id: HobbyId) => void;
  paused?: boolean;
}

export const DefaultInterestScene = memo(function DefaultInterestScene({
  onSelectHobby,
  paused = false,
}: DefaultInterestSceneProps) {
  const reduced = useReducedMotion();
  const pauseAnim = Boolean(reduced) || paused;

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
          animate={pauseAnim ? undefined : {rotate: 360}}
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
          animate={pauseAnim ? undefined : {rotate: -360}}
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
        <div className="relative h-40 w-44 flex items-center justify-center">
          <svg
            viewBox="0 0 180 172"
            className="h-full w-full overflow-visible"
            role="img"
            aria-label="Pratik stickman character waving hello"
          >
            {/* Ground shadow */}
            <motion.ellipse
              cx="90"
              cy="156"
              rx="28"
              ry="5.5"
              fill="#6455E8"
              opacity="0.16"
              style={{transformOrigin: '90px 156px'}}
              animate={pauseAnim ? undefined : {scaleX: [1, 0.86, 1], opacity: [0.16, 0.11, 0.16]}}
              transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
            />

            <PratikNameTag x={90} y={10} accent="#6455E8" theme="light" />

            <g transform="translate(90, 108)">
              <motion.g
                animate={pauseAnim ? undefined : {y: [0, -3, 0]}}
                transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
              >
                {/* Healthy Legs */}
                <PratikLimb d="M -4.5 0 L -11 22 L -13 44" stroke="#1E1D33" width={6.8} halo={false} />
                <PratikLimb d="M 4.5 0 L 11 22 L 13 44" stroke="#1E1D33" width={6.8} halo={false} />
                {/* Sneakers */}
                <path d="M -18 45 L -7 45" stroke="#6455E8" strokeWidth="6.4" strokeLinecap="round" />
                <path d="M 8 45 L 19 45" stroke="#6455E8" strokeWidth="6.4" strokeLinecap="round" />

                {/* Healthy Athletic Torso */}
                <PratikTorso accentColor="#6455E8" theme="light" />

                {/* Left Relaxed Arm anchored at shoulder (-9, -32) */}
                <PratikLimb d="M -9 -32 L -21 -14 L -18 2" stroke="#1E1D33" width={6.2} halo={false} />
                <circle cx="-18" cy="3" r="3.4" fill="#FFFDF9" stroke="#171626" strokeWidth="1.6" />

                {/* Right Waving Arm anchored cleanly at shoulder (9, -32) */}
                <PratikJoint
                  x={9}
                  y={-32}
                  angle={[0, -14, 6, -14, 0]}
                  transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
                  reduced={pauseAnim}
                >
                  <PratikLimb d="M 0 0 L 17 -10 L 25 -26" stroke="#1E1D33" width={6.2} halo={false} />
                  <circle cx="25" cy="-27" r="3.6" fill="#FFFDF9" stroke="#171626" strokeWidth="1.6" />
                </PratikJoint>

                {/* Head */}
                <PratikHead x={0} y={-58} mood="happy" facing="right" reduced={pauseAnim} />
              </motion.g>
            </g>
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

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {HOBBY_SCENES.map((hobby) => (
            <button
              key={hobby.id}
              type="button"
              onClick={() => onSelectHobby(hobby.id)}
              className="rounded-xl border border-[#E8E5EE] bg-white px-3.5 py-2 min-h-[44px] text-xs font-medium text-[#171626] hover:border-[#6455E8] hover:text-[#6455E8] active:scale-[0.97] transition-[transform,border-color,color] cursor-pointer shadow-xs whitespace-nowrap shrink-0"
            >
              {hobby.title}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
});
