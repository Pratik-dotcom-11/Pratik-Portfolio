import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {PratikHead, PratikLimb, PratikNameTag} from './PratikStickman';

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
    ballX: [270, 415, 588],
    ballY: [370, 232, 236],
    shadowX: [270, 415, 588],
    shadowY: [388, 355, 316],
    targetX: 588,
    targetY: 236,
  },
  'low-drive': {
    id: 'low-drive',
    label: 'Low Drive',
    caption: 'Crisp laced daisy-cutter inside the far post',
    ballX: [270, 450, 636],
    ballY: [370, 344, 304],
    shadowX: [270, 450, 636],
    shadowY: [388, 358, 316],
    targetX: 636,
    targetY: 304,
  },
  'free-kick': {
    id: 'free-kick',
    label: 'Free Kick',
    caption: 'Swerving whip dipping cleanly under the crossbar',
    ballX: [270, 435, 622],
    ballY: [370, 188, 242],
    shadowX: [270, 445, 622],
    shadowY: [388, 346, 316],
    targetX: 622,
    targetY: 242,
  },
};

export function FootballScene() {
  const reduced = useReducedMotion();
  const [shotType, setShotType] = useState<ShotType>('top-corner');
  const [kickSeq, setKickSeq] = useState(1);
  const [phase, setPhase] = useState<'ready' | 'kicking' | 'goal'>('ready');
  const [goals, setGoals] = useState(0);
  const timersRef = useRef<number[]>([]);

  const activeShot = SHOTS[shotType];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const triggerKick = (nextShot?: ShotType) => {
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
  };

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      triggerKick('top-corner');
    }, 450);

    return () => {
      window.clearTimeout(initialTimer);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isKicking = phase === 'kicking';
  const isGoal = phase === 'goal';

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#081221] via-[#0E2438] to-[#062617]">
      {/* Top Hint Bar */}
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-emerald-100/85">
        <p className="font-medium">Tap the pitch or pick a shot for Pratik</p>
        <span className="font-semibold tabular-nums text-emerald-300">Goals: {goals}</span>
      </div>

      {/* Uncropped Animated Stage */}
      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="0 20 800 410"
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
          <path d="M0 285 L800 285 L800 440 L0 440 Z" fill="url(#fb-turf)" />
          <g opacity="0.14" fill="#34D399">
            <polygon points="90,285 160,285 95,440 0,440" />
            <polygon points="240,285 310,285 280,440 190,440" />
            <polygon points="390,285 460,285 465,440 375,440" />
            <polygon points="540,285 610,285 660,440 560,440" />
          </g>

          {/* Self-Drawing Pitch Lines */}
          <g fill="none" stroke="#E2F8EE" strokeWidth="2.2" strokeLinecap="round" opacity="0.82">
            <motion.path
              d="M55 418 L145 298 L695 298 L755 418 Z"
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
            style={{transformOrigin: '560px 316px'}}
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
              reduced
                ? {x: 610, y: 280}
                : isGoal
                  ? {x: shotType === 'top-corner' ? 625 : 590, y: 292, rotate: -22}
                  : {x: [604, 616, 604], y: 282, rotate: 0}
            }
            transition={isGoal ? {duration: 0.35} : {duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
            style={{transformOrigin: '610px 282px'}}
            opacity="0.72"
          >
            <circle cx="0" cy="-18" r="7" fill="#38BDF8" />
            <path d="M 0 -11 L 0 12 M -14 -4 L 0 -6 L 14 -4 M -7 30 L 0 12 L 7 30" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </motion.g>

          {/* Pratik Ground Shadow */}
          <ellipse cx="206" cy="390" rx="34" ry="8" fill="#03130B" opacity="0.55" />

          {/* PRATIK THE FOOTBALLER */}
          <motion.g
            animate={
              reduced
                ? {x: 0, y: 0}
                : isGoal
                  ? {y: [0, -14, 0, -10, 0]}
                  : isKicking
                    ? {x: [0, 8, 4]}
                    : {y: [0, -2, 0]}
            }
            transition={
              isGoal
                ? {duration: 0.9, ease: 'easeOut'}
                : isKicking
                  ? {duration: 0.36, ease: 'easeOut'}
                  : {duration: 2.2, repeat: Infinity, ease: 'easeInOut'}
            }
          >
            <PratikNameTag x={202} y={248} accent="#34D399" theme="dark" />
            <PratikLimb d="M 198 332 L 186 360 L 182 387" stroke="#F8FAFC" width={5.6} />
            <path d="M 178 387 L 191 387" stroke="#34D399" strokeWidth="6" strokeLinecap="round" />

            <motion.g
              style={{transformOrigin: '204px 332px'}}
              animate={
                reduced
                  ? {rotate: -12}
                  : isKicking
                    ? {rotate: [34, -52, -32]}
                    : isGoal
                      ? {rotate: 0}
                      : {rotate: [8, 2, 8]}
              }
              transition={{duration: 0.36, ease: [0.22, 1, 0.36, 1]}}
            >
              <PratikLimb d="M 204 332 L 222 356 L 236 376" stroke="#F8FAFC" width={5.6} />
              <path d="M 233 376 L 246 373" stroke="#34D399" strokeWidth="6.4" strokeLinecap="round" />
            </motion.g>

            <motion.g
              style={{transformOrigin: '201px 332px'}}
              animate={
                reduced
                  ? {rotate: 6}
                  : isKicking
                    ? {rotate: [-14, 10, 4]}
                    : isGoal
                      ? {rotate: 0}
                      : {rotate: 5}
              }
              transition={{duration: 0.38}}
            >
              <PratikLimb d="M 201 292 L 201 332" stroke="#F8FAFC" width={6} />
              <path d="M 196 300 L 206 300" stroke="#34D399" strokeWidth="5" strokeLinecap="round" />

              <motion.g
                style={{transformOrigin: '198px 298px'}}
                animate={isGoal ? {rotate: 52} : isKicking ? {rotate: [28, -22, 10]} : {rotate: 8}}
                transition={{duration: 0.35}}
              >
                <PratikLimb d="M 198 298 L 176 308 L 166 296" stroke="#F8FAFC" width={5} />
              </motion.g>

              <motion.g
                style={{transformOrigin: '204px 298px'}}
                animate={isGoal ? {rotate: -52} : isKicking ? {rotate: [-16, 26, 12]} : {rotate: 0}}
                transition={{duration: 0.35}}
              >
                <PratikLimb d="M 204 298 L 223 310 L 233 298" stroke="#F8FAFC" width={5} />
              </motion.g>

              <PratikHead
                x={203}
                y={272}
                mood={isGoal ? 'excited' : isKicking ? 'focused' : 'happy'}
                facing="right"
                accentColor="#34D399"
                reduced={Boolean(reduced)}
              />
            </motion.g>
          </motion.g>

          {/* Football Shadow */}
          <motion.ellipse
            key={`shadow-${kickSeq}`}
            cx={270}
            cy={388}
            rx={15}
            ry={4.5}
            fill="#03130B"
            opacity="0.55"
            animate={
              phase === 'ready' || reduced
                ? {cx: 270, cy: 388, rx: 15, opacity: 0.55}
                : {cx: activeShot.shadowX, cy: activeShot.shadowY, rx: [15, 10, 7], opacity: [0.55, 0.2, 0.48]}
            }
            transition={{duration: 0.78, delay: 0.14, ease: [0.22, 1, 0.36, 1]}}
          />

          {/* Football */}
          <motion.g
            key={`ball-${kickSeq}`}
            initial={{x: 270, y: 370, rotate: 0, scale: 1}}
            animate={
              phase === 'ready' || reduced
                ? {x: 270, y: 370, rotate: 0, scale: 1}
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
                style={{transformOrigin: `${activeShot.targetX}px ${activeShot.targetY}px`}}
              />
            )}
          </AnimatePresence>
        </svg>
      </div>

      {/* Bottom Interactive Dock (never covers SVG) */}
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
                className={`rounded-lg px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
}
