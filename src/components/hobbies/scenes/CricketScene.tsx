import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {PratikHead, PratikLimb, PratikNameTag} from './PratikStickman';

type CricketShot = 'cover-drive' | 'lofted-six' | 'pull-shot';

interface ShotTrajectory {
  id: CricketShot;
  label: string;
  caption: string;
  batStart: number;
  batSwing: number;
  ballX: number[];
  ballY: number[];
  ballScale: number[];
}

const CRICKET_SHOTS: Record<CricketShot, ShotTrajectory> = {
  'cover-drive': {
    id: 'cover-drive',
    label: 'Cover Drive',
    caption: 'Front-foot lean piercing the extra-cover gap',
    batStart: -22,
    batSwing: 58,
    ballX: [645, 455, 294, 520, 725],
    ballY: [256, 344, 320, 348, 326],
    ballScale: [0.56, 0.78, 0.96, 0.86, 0.68],
  },
  'lofted-six': {
    id: 'lofted-six',
    label: 'Lofted Six',
    caption: 'Clean extension launching high over long-on',
    batStart: -16,
    batSwing: 84,
    ballX: [645, 460, 294, 505, 742],
    ballY: [258, 344, 314, 152, 84],
    ballScale: [0.56, 0.78, 0.98, 0.9, 0.56],
  },
  'pull-shot': {
    id: 'pull-shot',
    label: 'Pull Shot',
    caption: 'Quick swivel whipping a short ball square',
    batStart: -45,
    batSwing: 45,
    ballX: [645, 480, 290, 155, 46],
    ballY: [252, 325, 292, 232, 194],
    ballScale: [0.56, 0.76, 0.96, 0.92, 0.74],
  },
};

export function CricketScene() {
  const reduced = useReducedMotion();
  const [shot, setShot] = useState<CricketShot>('lofted-six');
  const [deliverySeq, setDeliverySeq] = useState(1);
  const [phase, setPhase] = useState<'ready' | 'bowling' | 'struck'>('ready');
  const [runs, setRuns] = useState(0);
  const timersRef = useRef<number[]>([]);

  const activeShot = CRICKET_SHOTS[shot];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const bowlDelivery = (chosenShot?: CricketShot) => {
    const nextShot = chosenShot ?? shot;
    if (chosenShot) setShot(chosenShot);
    clearTimers();
    setPhase('bowling');
    setDeliverySeq((n) => n + 1);

    const tStrike = window.setTimeout(() => {
      setPhase('struck');
      setRuns((r) => r + (nextShot === 'lofted-six' ? 6 : 4));
    }, 640);

    const tReady = window.setTimeout(() => {
      setPhase('ready');
    }, 2200);

    timersRef.current.push(tStrike, tReady);
  };

  useEffect(() => {
    const init = window.setTimeout(() => {
      bowlDelivery('lofted-six');
    }, 450);

    return () => {
      window.clearTimeout(init);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isSwinging = phase === 'struck';

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#0E1915] via-[#122D21] to-[#081F15]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-amber-100/85">
        <p className="font-medium">Tap the pitch to bowl or pick a stroke</p>
        <span className="font-semibold tabular-nums text-amber-300">Runs: {runs}</span>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="0 40 800 390"
          className="w-full h-full max-h-[290px] sm:max-h-[310px] cursor-pointer"
          preserveAspectRatio="xMidYMid meet"
          onClick={() => bowlDelivery()}
          role="img"
          aria-label="Pratik stickman cricketer wearing helmet, holding a cricket bat and hitting a bowled cricket ball"
        >
          <defs>
            <radialGradient id="cr-sunset" cx="72%" cy="32%" r="48%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.44" />
              <stop offset="65%" stopColor="#D97706" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0D1512" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cr-pitch" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C8A977" />
              <stop offset="100%" stopColor="#A68757" />
            </linearGradient>
          </defs>

          <rect width="800" height="440" fill="url(#cr-sunset)" />
          <path d="M0 240 Q400 198 800 240 L800 282 L0 282 Z" fill="#0B1B14" />

          <g opacity="0.9">
            <rect x="155" y="72" width="7" height="148" fill="#1F2937" />
            <rect x="137" y="61" width="44" height="16" rx="3" fill="#FDE68A" />
            <rect x="640" y="72" width="7" height="148" fill="#1F2937" />
            <rect x="622" y="61" width="44" height="16" rx="3" fill="#FDE68A" />
          </g>

          <rect x="0" y="275" width="800" height="165" fill="#0E5A36" />

          <motion.ellipse
            cx="400"
            cy="355"
            rx="360"
            ry="68"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="10 6"
            initial={{pathLength: 0, opacity: 0}}
            animate={{pathLength: 1, opacity: 0.85}}
            transition={{duration: 1.0, ease: [0.16, 1, 0.3, 1]}}
          />

          <polygon points="180,368 680,295 706,322 225,402" fill="url(#cr-pitch)" opacity="0.94" />
          <line x1="210" y1="358" x2="275" y2="404" stroke="#FFFDF5" strokeWidth="2.4" strokeLinecap="round" />

          <g stroke="#FDE047" strokeWidth="3.6" strokeLinecap="round">
            <line x1="212" y1="366" x2="212" y2="322" />
            <line x1="220" y1="368" x2="220" y2="324" />
            <line x1="228" y1="370" x2="228" y2="326" />
            <line x1="210" y1="322" x2="230" y2="326" strokeWidth="2.2" stroke="#FEF08A" />
          </g>

          <g stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" opacity="0.85">
            <line x1="654" y1="302" x2="654" y2="278" />
            <line x1="659" y1="302" x2="659" y2="278" />
            <line x1="664" y1="302" x2="664" y2="278" />
          </g>

          <ellipse cx="268" cy="380" rx="34" ry="7.5" fill="#052113" opacity="0.55" />

          {/* PRATIK THE BATSMAN */}
          <motion.g
            animate={
              reduced ? {x: 0} : isSwinging ? {x: 10, y: -2} : {x: 0, y: [0, -2, 0]}
            }
            transition={
              isSwinging ? {duration: 0.25, ease: 'easeOut'} : {duration: 2.2, repeat: Infinity, ease: 'easeInOut'}
            }
          >
            <PratikNameTag x={265} y={240} accent="#FBBF24" theme="dark" />
            <PratikLimb d="M 259 326 L 250 354 L 245 377" stroke="#F8FAFC" width={5.6} />
            <PratikLimb d="M 271 326 L 284 352 L 291 378" stroke="#F8FAFC" width={5.6} />
            <rect x="242" y="348" width="11" height="28" rx="4" fill="#FFFDF5" stroke="#171626" strokeWidth="1.6" />
            <rect x="279" y="348" width="11" height="28" rx="4" fill="#FFFDF5" stroke="#171626" strokeWidth="1.6" />

            <PratikLimb d="M 265 286 L 265 326" stroke="#F8FAFC" width={6} />
            <path d="M 260 294 L 270 294" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />

            <motion.g
              style={{transformOrigin: '268px 294px'}}
              animate={
                reduced
                  ? {rotate: 16}
                  : isSwinging
                    ? {rotate: [activeShot.batStart, activeShot.batSwing]}
                    : {rotate: [activeShot.batStart, activeShot.batStart + 5, activeShot.batStart]}
              }
              transition={{duration: 0.28, ease: [0.22, 1, 0.36, 1]}}
            >
              <PratikLimb d="M 262 293 L 281 304 L 288 308" stroke="#F8FAFC" width={4.8} />
              <PratikLimb d="M 270 293 L 287 302 L 290 312" stroke="#F8FAFC" width={4.8} />
              <rect x="286" y="302" width="6.5" height="24" rx="3" fill="#FDE68A" stroke="#171626" strokeWidth="1.4" />
              <rect x="282" y="324" width="14.5" height="48" rx="3.5" fill="#FFFDF5" stroke="#D97706" strokeWidth="2" />
            </motion.g>

            <PratikHead
              x={267}
              y={267}
              mood={isSwinging ? 'excited' : 'focused'}
              facing="right"
              helmet
              accentColor="#F59E0B"
              reduced={Boolean(reduced)}
            />
          </motion.g>

          <motion.g
            key={`cball-${deliverySeq}`}
            initial={{x: 645, y: 258, scale: 0.56}}
            animate={
              phase === 'ready' || reduced
                ? {x: 298, y: 342, scale: 0.92}
                : {x: activeShot.ballX, y: activeShot.ballY, scale: activeShot.ballScale}
            }
            transition={{duration: 1.45, times: [0, 0.26, 0.44, 0.72, 1], ease: [0.22, 1, 0.36, 1]}}
          >
            <circle cx="0" cy="0" r="10" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
            <path d="M-7 -3 Q0 1 7 -3" stroke="#FEF3C7" strokeWidth="1.4" fill="none" strokeDasharray="2 2" />
          </motion.g>

          <AnimatePresence>
            {isSwinging && !reduced && (
              <motion.circle
                key={`spark-${deliverySeq}`}
                cx={296}
                cy={322}
                r="28"
                fill="none"
                stroke="#FDE047"
                strokeWidth="2.8"
                initial={{scale: 0.2, opacity: 0.95}}
                animate={{scale: 1.7, opacity: 0}}
                exit={{opacity: 0}}
                transition={{duration: 0.5, ease: 'easeOut'}}
                style={{transformOrigin: '296px 322px'}}
              />
            )}
          </AnimatePresence>
        </svg>
      </div>

      <div className="border-t border-white/10 bg-[#081710]/70 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="text-left">
          <p className="font-display text-xs sm:text-sm font-semibold text-white">
            {isSwinging
              ? shot === 'lofted-six'
                ? 'Six! Into the Stands'
                : 'Four! Cracked to the Fence'
              : `Pratik · ${activeShot.label}`}
          </p>
          <p className="text-[11px] text-amber-100/75 leading-snug">{activeShot.caption}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(CRICKET_SHOTS) as CricketShot[]).map((key) => {
            const item = CRICKET_SHOTS[key];
            const active = shot === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => bowlDelivery(key)}
                className={`rounded-lg px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-400 text-[#1F1603] font-semibold shadow-sm'
                    : 'bg-white/10 text-amber-50 border border-white/15 hover:border-amber-300/50'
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
