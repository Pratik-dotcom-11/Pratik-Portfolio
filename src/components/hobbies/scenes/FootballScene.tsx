import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  PratikHead,
  PratikJoint,
  PratikLimb,
  PratikNameTag,
  PratikTorso,
} from './PratikStickman';

type ShotType = 'top-corner' | 'low-drive' | 'free-kick';

interface ShotSpec {
  id: ShotType;
  label: string;
  caption: string;
  ballX: number[];
  ballY: number[];
  shadowX: number[];
  shadowY: number[];
  targetX: number;
  targetY: number;
}

const SHOTS: Record<ShotType, ShotSpec> = {
  'top-corner': {
    id: 'top-corner',
    label: 'Top Corner',
    caption: 'Curled top-bins strike right past the keeper',
    ballX: [272, 420, 588],
    ballY: [370, 232, 236],
    shadowX: [272, 420, 588],
    shadowY: [388, 355, 316],
    targetX: 588,
    targetY: 236,
  },
  'low-drive': {
    id: 'low-drive',
    label: 'Low Drive',
    caption: 'Crisp laced daisy-cutter inside the far post',
    ballX: [272, 450, 636],
    ballY: [370, 344, 304],
    shadowX: [272, 450, 636],
    shadowY: [388, 358, 316],
    targetX: 636,
    targetY: 304,
  },
  'free-kick': {
    id: 'free-kick',
    label: 'Free Kick',
    caption: 'Swerving whip dipping cleanly under the crossbar',
    ballX: [272, 435, 622],
    ballY: [370, 188, 242],
    shadowX: [272, 445, 622],
    shadowY: [388, 346, 316],
    targetX: 622,
    targetY: 242,
  },
};

export const FootballScene = memo(function FootballScene({
  paused = false,
}: {
  paused?: boolean;
}) {
  const reduced = useReducedMotion();
  const pauseAnim = Boolean(reduced) || paused;
  const [shotType, setShotType] = useState<ShotType>('top-corner');
  const [kickSeq, setKickSeq] = useState(1);
  const [phase, setPhase] = useState<'ready' | 'kicking' | 'goal'>('ready');
  const [goals, setGoals] = useState(0);
  const timersRef = useRef<number[]>([]);

  const activeShot = SHOTS[shotType];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const triggerKick = useCallback(
    (nextShot?: ShotType) => {
      if (nextShot) setShotType(nextShot);
      clearTimers();
      setPhase('kicking');
      setKickSeq((n) => n + 1);

      const tGoal = window.setTimeout(() => {
        setPhase('goal');
        setGoals((g) => g + 1);
      }, 820);
      const tReset = window.setTimeout(() => {
        setPhase('ready');
      }, 2400);

      timersRef.current.push(tGoal, tReset);
    },
    [clearTimers]
  );

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      triggerKick('top-corner');
    }, 450);

    return () => {
      window.clearTimeout(initialTimer);
      clearTimers();
    };
  }, [clearTimers, triggerKick]);

  const isKicking = phase === 'kicking';
  const isGoal = phase === 'goal';

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#081221] via-[#0E2438] to-[#062617]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-emerald-100/85">
        <p className="font-medium">Tap the pitch or pick a shot for Pratik</p>
        <span className="font-semibold tabular-nums text-emerald-300">Goals: {goals}</span>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="0 0 800 430"
          className="w-full h-full max-h-[290px] sm:max-h-[310px] cursor-pointer"
          preserveAspectRatio="xMidYMid meet"
          onClick={() => triggerKick()}
          role="img"
          aria-label="Pratik stickman footballer kicking a football toward a floodlit stadium goal"
        >
          <defs>
            <linearGradient id="fb-turf" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F5132" />
              <stop offset="100%" stopColor="#062B19" />
            </linearGradient>
            <linearGradient id="fb-beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="fb-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path d="M0 245 Q400 185 800 245 L800 295 L0 295 Z" fill="#0B1829" opacity="0.88" />

          {/* Floodlight Towers */}
          <g>
            <rect x="118" y="55" width="8" height="170" fill="#1E293B" />
            <rect x="94" y="42" width="56" height="22" rx="4" fill="#334155" />
            <rect x="674" y="55" width="8" height="170" fill="#1E293B" />
            <rect x="650" y="42" width="56" height="22" rx="4" fill="#334155" />

            <polygon points="122,64 25,420 430,420" fill="url(#fb-beam)" opacity="0.42" />
            <polygon points="678,64 370,420 775,420" fill="url(#fb-beam)" opacity="0.42" />
            <circle cx="122" cy="53" r="32" fill="url(#fb-glow)" />
            <circle cx="678" cy="53" r="32" fill="url(#fb-glow)" />
          </g>

          {/* Emerald Pitch Ground */}
          <path d="M0 285 L800 285 L800 430 L0 430 Z" fill="url(#fb-turf)" />
          <g opacity="0.14" fill="#34D399">
            <polygon points="90,285 160,285 95,430 0,430" />
            <polygon points="240,285 310,285 280,430 190,430" />
            <polygon points="390,285 460,285 465,430 375,430" />
            <polygon points="540,285 610,285 660,430 560,430" />
          </g>

          {/* Self-Drawing Pitch Lines */}
          <g fill="none" stroke="#E2F8EE" strokeWidth="2.2" strokeLinecap="round" opacity="0.82">
            <motion.path
              d="M55 412 L145 298 L695 298 L755 412 Z"
              initial={{pathLength: 0}}
              animate={{pathLength: 1}}
              transition={{duration: 0.9, ease: [0.16, 1, 0.3, 1]}}
            />
            <motion.path
              d="M475 316 L668 316 L704 374 L440 374 Z"
              initial={{pathLength: 0}}
              animate={{pathLength: 1}}
              transition={{duration: 0.8, delay: 0.25}}
            />
          </g>

          {/* Goal Frame & Net */}
          <motion.g
            animate={
              isGoal && !reduced
                ? {scaleX: [1, 1.03, 0.99, 1], x: [0, 3, -1, 0]}
                : {scaleX: 1, x: 0}
            }
            transition={{duration: 0.45}}
            style={{transformOrigin: '50% 50%'}}
          >
            <path d="M 548 214 L 575 198 L 692 198 L 670 214" stroke="#94A3B8" strokeWidth="1.8" fill="none" />
            <path
              d="M 575 198 L 575 302 L 692 302 L 692 198"
              stroke="#CBD5E1"
              strokeWidth="1.3"
              strokeDasharray="4 4"
              fill="#0F172A"
              fillOpacity="0.22"
            />
            <path
              d="M 548 316 L 548 214 L 670 214 L 670 316"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </motion.g>

          {/* Keeper Silhouette */}
          <motion.g
            animate={
              pauseAnim
                ? {x: 610, y: 280}
                : isGoal
                  ? {x: shotType === 'top-corner' ? 625 : 590, y: 292, rotate: -22}
                  : {x: [604, 616, 604], y: 282, rotate: 0}
            }
            transition={
              isGoal
                ? {duration: 0.35}
                : pauseAnim
                  ? {duration: 0.2}
                  : {duration: 2.2, repeat: Infinity, ease: 'easeInOut'}
            }
            opacity="0.72"
          >
            <circle cx="0" cy="-18" r="7" fill="#38BDF8" />
            <path d="M 0 -11 L 0 12 M -14 -4 L 0 -6 L 14 -4 M -7 30 L 0 12 L 7 30" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </motion.g>

          {/* Pratik Ground Shadow */}
          <ellipse cx="206" cy="390" rx="34" ry="8" fill="#03130B" opacity="0.55" />

          {/* PRATIK THE HEALTHY FOOTBALLER (Hip anchored at 206, 332) */}
          <motion.g
            animate={
              reduced
                ? {x: 206, y: 332}
                : isGoal
                  ? {x: 208, y: [332, 318, 332, 322, 332]}
                  : isKicking
                    ? {x: 212, y: 332}
                    : {x: 206, y: 332}
            }
            transition={
              isGoal
                ? {duration: 0.85, ease: 'easeOut'}
                : {duration: 0.25, ease: 'easeOut'}
            }
          >
            <PratikNameTag x={0} y={-92} accent="#34D399" theme="dark" />

            {/* Planted Left Supporting Leg anchored at (-5, 0) */}
            <PratikLimb d="M -5 0 L -15 28 L -18 54" stroke="#F8FAFC" width={7.2} />
            <path d="M -23 55 L -9 55" stroke="#34D399" strokeWidth="6.8" strokeLinecap="round" />

            {/* Articulated Right Kicking Leg pivoted cleanly at hip (5, 0) */}
            <PratikJoint
              x={5}
              y={0}
              angle={isKicking ? [6, 32, -46, -24] : isGoal ? 0 : 8}
              transition={{duration: 0.42, ease: [0.22, 1, 0.36, 1]}}
              reduced={pauseAnim}
            >
              <PratikLimb d="M 0 0 L 12 26 L 20 50" stroke="#F8FAFC" width={7.2} />
              <path d="M 16 51 L 30 49" stroke="#34D399" strokeWidth="6.8" strokeLinecap="round" />
            </PratikJoint>

            {/* Unified Upper Body (Torso + Arms + Head pivoted cleanly at hip (0, 0)) */}
            <PratikJoint
              x={0}
              y={0}
              angle={isKicking ? [-8, 8, 4] : isGoal ? 0 : 4}
              transition={{duration: 0.38, ease: 'easeOut'}}
              reduced={pauseAnim}
            >
              <PratikTorso accentColor="#34D399" theme="dark" />

              {/* Left Balance Arm locked to left shoulder (-9, -32) */}
              <PratikJoint
                x={-9}
                y={-32}
                angle={isGoal ? 128 : isKicking ? [18, -16, 12] : 16}
                transition={{duration: 0.35}}
                reduced={pauseAnim}
              >
                <PratikLimb d="M 0 0 L -16 14 L -24 6" stroke="#F8FAFC" width={6.4} />
                <circle cx="-25" cy="5" r="3.6" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.6" />
              </PratikJoint>

              {/* Right Arm locked to right shoulder (9, -32) */}
              <PratikJoint
                x={9}
                y={-32}
                angle={isGoal ? -128 : isKicking ? [-14, 24, 10] : -12}
                transition={{duration: 0.35}}
                reduced={pauseAnim}
              >
                <PratikLimb d="M 0 0 L 16 14 L 24 6" stroke="#F8FAFC" width={6.4} />
                <circle cx="25" cy="5" r="3.6" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.6" />
              </PratikJoint>

              {/* Head */}
              <PratikHead
                x={1}
                y={-58}
                mood={isGoal ? 'excited' : isKicking ? 'focused' : 'happy'}
                facing="right"
                accentColor="#34D399"
                reduced={pauseAnim}
              />
            </PratikJoint>
          </motion.g>

          {/* Football Shadow */}
          <motion.ellipse
            key={`shadow-${kickSeq}`}
            cx={272}
            cy={388}
            rx={15}
            ry={4.5}
            fill="#03130B"
            opacity="0.55"
            animate={
              phase === 'ready' || reduced
                ? {cx: 272, cy: 388, rx: 15, opacity: 0.55}
                : {cx: activeShot.shadowX, cy: activeShot.shadowY, rx: [15, 10, 7], opacity: [0.55, 0.2, 0.48]}
            }
            transition={{duration: 0.78, delay: 0.14, ease: [0.22, 1, 0.36, 1]}}
          />

          {/* Football */}
          <motion.g
            key={`ball-${kickSeq}`}
            initial={{x: 272, y: 370, rotate: 0, scale: 1}}
            animate={
              phase === 'ready' || reduced
                ? {x: 272, y: 370, rotate: 0, scale: 1}
                : {x: activeShot.ballX, y: activeShot.ballY, rotate: [0, 340, 720], scale: [1, 0.9, 0.72]}
            }
            transition={{duration: 0.78, delay: 0.14, ease: [0.22, 1, 0.36, 1]}}
          >
            <circle cx="0" cy="0" r="16.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
            <polygon points="0,-6 5.5,-2 3.4,4.8 -3.4,4.8 -5.5,-2" fill="#171626" />
            <path
              d="M0,-6 L0,-16 M5.5,-2 L15,-4.5 M3.4,4.8 L10.5,12 M-3.4,4.8 L-10.5,12 M-5.5,-2 L-15,-4.5"
              stroke="#171626"
              strokeWidth="1.5"
            />
          </motion.g>

          <AnimatePresence>
            {isGoal && !reduced && (
              <motion.circle
                key={`burst-${kickSeq}`}
                cx={activeShot.targetX}
                cy={activeShot.targetY}
                r="28"
                fill="none"
                stroke="#34D399"
                strokeWidth="2.6"
                initial={{scale: 0.25, opacity: 0.95}}
                animate={{scale: 1.8, opacity: 0}}
                exit={{opacity: 0}}
                transition={{duration: 0.65, ease: 'easeOut'}}
                style={{transformOrigin: '50% 50%'}}
              />
            )}
          </AnimatePresence>
        </svg>
      </div>

      {/* Bottom Interactive Dock */}
      <div className="border-t border-white/10 bg-[#051510]/65 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="text-left">
          <p className="font-display text-xs sm:text-sm font-semibold text-white">
            {isGoal ? 'Goal! Clean Finish' : `Pratik · ${activeShot.label}`}
          </p>
          <p className="text-[11px] text-emerald-100/75 leading-snug">{activeShot.caption}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SHOTS) as ShotType[]).map((key) => {
            const item = SHOTS[key];
            const active = shotType === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => triggerKick(key)}
                className={`rounded-lg px-3 py-2 lg:px-2.5 lg:py-1.5 min-h-[44px] lg:min-h-[36px] text-[11px] font-medium active:scale-95 transition-[transform,border-color,background-color] cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#34D399] text-[#052315] font-semibold shadow-sm'
                    : 'bg-white/10 text-emerald-50 border border-white/15 hover:border-emerald-300/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});
