import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  PratikHead,
  PratikJoint,
  PratikLimb,
  PratikNameTag,
  PratikTorso,
} from './PratikStickman';

type CricketShot = 'cover-drive' | 'lofted-six' | 'pull-shot';

interface ShotTrajectory {
  id: CricketShot;
  label: string;
  caption: string;
  batReadyAngle: number;
  batSwingKeys: number[];
  ballX: number[];
  ballY: number[];
  ballScale: number[];
}

const CRICKET_SHOTS: Record<CricketShot, ShotTrajectory> = {
  'cover-drive': {
    id: 'cover-drive',
    label: 'Cover Drive',
    caption: 'Front-foot lean piercing the extra-cover gap',
    batReadyAngle: 12,
    batSwingKeys: [12, 24, -48, -32],
    ballX: [645, 455, 306, 520, 725],
    ballY: [256, 344, 326, 348, 326],
    ballScale: [0.56, 0.78, 0.96, 0.86, 0.68],
  },
  'lofted-six': {
    id: 'lofted-six',
    label: 'Lofted Six',
    caption: 'Clean extension launching high over long-on',
    batReadyAngle: 12,
    batSwingKeys: [12, 26, -78, -56],
    ballX: [645, 460, 308, 505, 742],
    ballY: [258, 344, 320, 152, 84],
    ballScale: [0.56, 0.78, 0.98, 0.9, 0.56],
  },
  'pull-shot': {
    id: 'pull-shot',
    label: 'Pull Shot',
    caption: 'Quick swivel whipping a short ball square',
    batReadyAngle: 16,
    batSwingKeys: [16, 30, -56, -38],
    ballX: [645, 480, 304, 155, 46],
    ballY: [252, 325, 298, 232, 194],
    ballScale: [0.56, 0.76, 0.96, 0.92, 0.74],
  },
};

export const CricketScene = memo(function CricketScene({
  paused = false,
}: {
  paused?: boolean;
}) {
  const reduced = useReducedMotion();
  const pauseAnim = Boolean(reduced) || paused;
  const [shot, setShot] = useState<CricketShot>('lofted-six');
  const [deliverySeq, setDeliverySeq] = useState(1);
  const [phase, setPhase] = useState<'ready' | 'bowling' | 'struck'>('ready');
  const [runs, setRuns] = useState(0);
  const timersRef = useRef<number[]>([]);

  const activeShot = CRICKET_SHOTS[shot];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const bowlDelivery = useCallback(
    (chosenShot?: CricketShot) => {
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
    },
    [clearTimers, shot]
  );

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
          viewBox="0 0 800 420"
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

          <rect width="800" height="420" fill="url(#cr-sunset)" />
          <path d="M0 240 Q400 198 800 240 L800 282 L0 282 Z" fill="#0B1B14" />

          <g opacity="0.9">
            <rect x="155" y="72" width="7" height="148" fill="#1F2937" />
            <rect x="137" y="61" width="44" height="16" rx="3" fill="#FDE68A" />
            <rect x="640" y="72" width="7" height="148" fill="#1F2937" />
            <rect x="622" y="61" width="44" height="16" rx="3" fill="#FDE68A" />
          </g>

          <rect x="0" y="275" width="800" height="145" fill="#0E5A36" />

          <motion.ellipse
            cx="400"
            cy="350"
            rx="360"
            ry="62"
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

          {/* Striker Stumps */}
          <g stroke="#FDE047" strokeWidth="3.6" strokeLinecap="round">
            <line x1="208" y1="366" x2="208" y2="322" />
            <line x1="216" y1="368" x2="216" y2="324" />
            <line x1="224" y1="370" x2="224" y2="326" />
            <line x1="206" y1="322" x2="226" y2="326" strokeWidth="2.2" stroke="#FEF08A" />
          </g>

          {/* Far Bowler Stumps */}
          <g stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" opacity="0.85">
            <line x1="654" y1="302" x2="654" y2="278" />
            <line x1="659" y1="302" x2="659" y2="278" />
            <line x1="664" y1="302" x2="664" y2="278" />
          </g>

          <ellipse cx="268" cy="380" rx="34" ry="7.5" fill="#052113" opacity="0.55" />

          {/* PRATIK THE HEALTHY BATSMAN (Hip anchored at 266, 326) */}
          <motion.g
            animate={reduced ? {x: 266, y: 326} : isSwinging ? {x: 274, y: 326} : {x: 266, y: 326}}
            transition={{duration: 0.24, ease: 'easeOut'}}
          >
            <PratikNameTag x={0} y={-92} accent="#FBBF24" theme="dark" />

            {/* Back & Front Batting Legs with Pads */}
            <PratikLimb d="M -5 0 L -15 26 L -18 51" stroke="#F8FAFC" width={7.2} />
            <PratikLimb d="M 6 0 L 18 24 L 24 52" stroke="#F8FAFC" width={7.2} />
            <rect x="-22" y="23" width="12" height="28" rx="4.5" fill="#FFFDF5" stroke="#171626" strokeWidth="1.7" />
            <rect x="13" y="23" width="12" height="28" rx="4.5" fill="#FFFDF5" stroke="#171626" strokeWidth="1.7" />

            {/* Unified Upper Body (Torso + Locked Arms + Bat + Head pivoted at Hip (0,0)) */}
            <PratikJoint
              x={0}
              y={0}
              angle={isSwinging ? 10 : 3}
              transition={{duration: 0.25, ease: 'easeOut'}}
              reduced={pauseAnim}
            >
              <PratikTorso accentColor="#F59E0B" theme="dark" />

              {/* Shoulder Pivot (4, -32): Both arms, gloves, and bat rotate TOGETHER around exact shoulder socket */}
              <PratikJoint
                x={4}
                y={-32}
                angle={isSwinging ? activeShot.batSwingKeys : activeShot.batReadyAngle}
                transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
                reduced={pauseAnim}
              >
                {/* Back Arm (shoulder -> elbow -> bat top hand) */}
                <PratikLimb d="M -3 0 L 12 12 L 22 14" stroke="#E2E8F0" width={6.2} />
                {/* Front Arm (shoulder -> elbow -> bat bottom hand) */}
                <PratikLimb d="M 3 1 L 16 14 L 23 21" stroke="#F8FAFC" width={6.4} />

                {/* Cricket Bat Handle + Willow Blade locked directly inside hands */}
                <rect
                  x="20.5"
                  y="7"
                  width="5.8"
                  height="22"
                  rx="2.6"
                  fill="#FDE68A"
                  stroke="#171626"
                  strokeWidth="1.4"
                />
                <rect
                  x="17"
                  y="27"
                  width="13.5"
                  height="46"
                  rx="3.5"
                  fill="#FFFDF5"
                  stroke="#D97706"
                  strokeWidth="2"
                />

                {/* Batting Gloves firmly gripping bat handle */}
                <rect x="19" y="10" width="9" height="8" rx="3.5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.6" />
                <rect x="19.5" y="18" width="9" height="8" rx="3.5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.6" />
              </PratikJoint>

              {/* Helmeted Head */}
              <PratikHead
                x={2}
                y={-58}
                mood={isSwinging ? 'excited' : 'focused'}
                facing="right"
                helmet
                accentColor="#F59E0B"
                reduced={pauseAnim}
              />
            </PratikJoint>
          </motion.g>

          {/* Bowled & Struck Cricket Ball */}
          <motion.g
            key={`cball-${deliverySeq}`}
            initial={{x: 645, y: 258, scale: 0.56}}
            animate={
              phase === 'ready' || reduced
                ? {x: 306, y: 344, scale: 0.92}
                : {x: activeShot.ballX, y: activeShot.ballY, scale: activeShot.ballScale}
            }
            transition={{duration: 1.45, times: [0, 0.26, 0.44, 0.72, 1], ease: [0.22, 1, 0.36, 1]}}
          >
            <circle cx="0" cy="0" r="10" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
            <path d="M-7 -3 Q0 1 7 -3" stroke="#FEF3C7" strokeWidth="1.4" fill="none" strokeDasharray="2 2" />
          </motion.g>

          {/* Sweet-Spot Contact Flash */}
          <AnimatePresence>
            {isSwinging && !reduced && (
              <motion.circle
                key={`spark-${deliverySeq}`}
                cx={306}
                cy={326}
                r="28"
                fill="none"
                stroke="#FDE047"
                strokeWidth="2.8"
                initial={{scale: 0.2, opacity: 0.95}}
                animate={{scale: 1.7, opacity: 0}}
                exit={{opacity: 0}}
                transition={{duration: 0.5, ease: 'easeOut'}}
                style={{transformOrigin: '50% 50%'}}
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
                className={`rounded-lg px-3 py-2 lg:px-2.5 lg:py-1.5 min-h-[44px] lg:min-h-[36px] text-[11px] font-medium active:scale-95 transition-[transform,border-color,background-color] cursor-pointer whitespace-nowrap shrink-0 ${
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
});
