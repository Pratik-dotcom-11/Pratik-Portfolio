import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  PratikHead,
  PratikJoint,
  PratikLimb,
  PratikNameTag,
  PratikTorso,
} from './PratikStickman';

interface Stanza {
  id: string;
  title: string;
  lines: [string, string];
  note: string;
}

const STANZAS: Stanza[] = [
  {
    id: 'quiet-hours',
    title: 'Midnight Ink',
    lines: [
      'Between the quiet hum of code and dawn,',
      'A single line preserves what time moves on.',
    ],
    note: 'Verse I · On craft & stillness',
  },
  {
    id: 'kolkata-rain',
    title: 'Kolkata Rain',
    lines: [
      'On glistening tramlines and amber streetlamps wet,',
      'The monsoon writes the verses we forget.',
    ],
    note: 'Verse II · On city evenings',
  },
  {
    id: 'horizons',
    title: 'Open Roads',
    lines: [
      'We gather miles the way a poem breathes—',
      'In fleeting skies and stories left beneath.',
    ],
    note: 'Verse III · On wandering',
  },
];

const MOTES = [
  {x: 85, y: 55, r: 2.5, delay: 0},
  {x: 170, y: 35, r: 2, delay: 0.8},
  {x: 265, y: 48, r: 3, delay: 0.4},
  {x: 340, y: 80, r: 2.2, delay: 1.2},
];

export const PoetryScene = memo(function PoetryScene({
  paused = false,
}: {
  paused?: boolean;
}) {
  const reduced = useReducedMotion();
  const pauseAnim = Boolean(reduced) || paused;
  const [stanzaIdx, setStanzaIdx] = useState(0);
  const [isWriting, setIsWriting] = useState(false);
  const [inkSeq, setInkSeq] = useState(1);
  const timerRef = useRef<number | null>(null);

  const activeStanza = STANZAS[stanzaIdx];

  const selectStanza = useCallback((idx: number) => {
    setStanzaIdx(idx);
    setInkSeq((s) => s + 1);
    setIsWriting(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsWriting(false), 1250);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => selectStanza(0), 350);
    return () => {
      window.clearTimeout(t);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [selectStanza]);

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#170E22] via-[#261534] to-[#1D1226]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-pink-100/85">
        <p className="font-medium">Choose a stanza for Pratik to ink</p>
      </div>

      {/* Main Split Visual Stage */}
      <div className="relative flex-1 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 px-3 sm:px-5 py-2">
        <div className="sm:col-span-6 flex items-center justify-center">
          <svg
            viewBox="0 0 380 285"
            className="w-full max-w-[300px] sm:max-w-full h-auto max-h-[220px] sm:max-h-[285px]"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Pratik stickman seated at a candlelit desk writing poetry in an open notebook"
          >
            <defs>
              <radialGradient id="po-glow" cx="55%" cy="62%" r="52%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#F472B6" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#191024" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="195" cy="160" r="150" fill="url(#po-glow)" />

            {MOTES.map((m, idx) => (
              <motion.circle
                key={idx}
                cx={m.x}
                cy={m.y}
                r={m.r}
                fill={idx % 2 === 0 ? '#FDE68A' : '#F9A8D4'}
                animate={pauseAnim ? {opacity: 0.55} : {y: [0, -18, 0], opacity: [0.2, 0.85, 0.2]}}
                transition={
                  pauseAnim
                    ? {duration: 0.2}
                    : {duration: 4 + idx * 0.45, repeat: Infinity, delay: m.delay}
                }
              />
            ))}

            {/* Wooden Writing Desk */}
            <rect x="46" y="212" width="292" height="10" rx="5" fill="#3C234B" stroke="#F472B6" strokeOpacity="0.38" />
            <line x1="78" y1="222" x2="78" y2="274" stroke="#2D1A3B" strokeWidth="6" strokeLinecap="round" />
            <line x1="306" y1="222" x2="306" y2="274" stroke="#2D1A3B" strokeWidth="6" strokeLinecap="round" />

            {/* Warm Candle & Flame */}
            <g>
              <rect x="292" y="190" width="12" height="22" rx="2" fill="#FEF3C7" />
              <motion.path
                d="M 298 176 Q 303 184 298 189 Q 293 184 298 176 Z"
                fill="#FBBF24"
                animate={
                  pauseAnim
                    ? {scaleY: 1, opacity: 0.9}
                    : {scaleY: [1, 1.18, 0.94, 1], opacity: [0.88, 1, 0.85]}
                }
                transition={
                  pauseAnim ? {duration: 0.2} : {duration: 1.5, repeat: Infinity, ease: 'easeInOut'}
                }
                style={{transformOrigin: '50% 100%'}}
              />
              <circle cx="298" cy="182" r="24" fill="#FBBF24" opacity="0.18" />
            </g>

            {/* Open Notebook */}
            <g>
              <path d="M 184 210 L 272 210 L 264 200 L 192 200 Z" fill="#FFFDF5" stroke="#F472B6" strokeWidth="1.2" />
              <motion.path
                key={`ink-${inkSeq}`}
                d="M 200 205 Q 215 203 230 205 T 256 204"
                fill="none"
                stroke="#D6336C"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{pathLength: 0}}
                animate={{pathLength: 1}}
                transition={{duration: 1.0, ease: 'easeOut'}}
              />
            </g>

            {/* Study Chair */}
            <path
              d="M 76 142 L 74 204 L 118 204 M 96 204 L 96 266 M 80 266 L 114 266"
              fill="none"
              stroke="#5B3873"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* PRATIK WRITING POETRY (Hip anchored at 108, 196) */}
            <g transform="translate(108, 196)">
              <PratikNameTag x={10} y={-92} accent="#F472B6" theme="dark" />

              {/* Seated Legs */}
              <PratikLimb d="M 2 0 L 42 6 L 48 64" stroke="#F8FAFC" width={7} />
              <PratikLimb d="M -4 4 L 34 12 L 40 66" stroke="#E2E8F0" width={6.6} />
              <path d="M 38 66 L 58 66" stroke="#D6336C" strokeWidth="6.4" strokeLinecap="round" />

              {/* Leaning Torso + Locked Writing Arms + Head */}
              <PratikJoint x={0} y={0} angle={14} reduced={pauseAnim}>
                <PratikTorso accentColor="#D6336C" theme="dark" />

                {/* Left Arm resting on notebook margin */}
                <PratikLimb d="M -6 -32 L 32 -8 L 76 12" stroke="#E2E8F0" width={6} />
                <circle cx="78" cy="13" r="3.2" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.4" />

                {/* Right Writing Arm + Golden Fountain Pen anchored cleanly to shoulder (6, -32) */}
                <PratikJoint
                  x={6}
                  y={-32}
                  angle={isWriting ? [0, -4, 3, -4, 2, 0] : [0, -1.5, 0]}
                  transition={{
                    duration: isWriting ? 1.15 : 2.8,
                    repeat: isWriting ? 0 : Infinity,
                    ease: 'easeInOut',
                  }}
                  reduced={pauseAnim}
                >
                  <PratikLimb d="M 0 0 L 38 14 L 82 20" stroke="#F8FAFC" width={6.2} />
                  <circle cx="84" cy="20" r="3.4" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.5" />
                  <path d="M 85 21 L 104 2" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
                  <circle cx="85" cy="21" r="2.2" fill="#F472B6" />
                </PratikJoint>

                <PratikHead
                  x={2}
                  y={-58}
                  mood={isWriting ? 'focused' : 'thoughtful'}
                  facing="right"
                  accentColor="#D6336C"
                  reduced={pauseAnim}
                />
              </PratikJoint>
            </g>
          </svg>
        </div>

        {/* Right Verse Card */}
        <div className="sm:col-span-6 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStanza.id}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
              className="w-full rounded-2xl border border-white/15 bg-[#1B1128]/88 px-4 py-4 sm:px-5 sm:py-5 text-left shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200/90">
                {activeStanza.title}
              </p>
              <blockquote className="mt-2 font-cursive text-lg sm:text-xl text-pink-100 leading-relaxed">
                &ldquo;{activeStanza.lines[0]}
                <br />
                {activeStanza.lines[1]}&rdquo;
              </blockquote>
              <p className="mt-2 text-[11px] text-purple-200/75">{activeStanza.note}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Stanza Switcher Dock */}
      <div className="border-t border-white/10 bg-[#140B1F]/72 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <p className="text-[11px] text-pink-100/75">
          {isWriting ? 'Pratik is writing this stanza...' : 'Select a verse to watch Pratik ink it'}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {STANZAS.map((stanza, idx) => (
            <button
              key={stanza.id}
              type="button"
              onClick={() => selectStanza(idx)}
              className={`rounded-lg px-3 py-2 lg:px-2.5 lg:py-1.5 min-h-[44px] lg:min-h-[36px] text-[11px] font-medium active:scale-95 transition-[transform,border-color,background-color] cursor-pointer whitespace-nowrap shrink-0 ${
                idx === stanzaIdx
                  ? 'bg-gradient-to-r from-[#D6336C] to-[#9333EA] text-white font-semibold shadow-sm'
                  : 'bg-white/10 text-pink-100/90 border border-white/15 hover:border-pink-300/45'
              }`}
            >
              {stanza.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});
