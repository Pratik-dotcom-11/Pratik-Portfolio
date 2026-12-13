import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {PratikHead, PratikLimb, PratikNameTag} from './PratikStickman';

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
  {x: 150, y: 120, r: 2.5, delay: 0},
  {x: 240, y: 95, r: 2, delay: 0.8},
  {x: 560, y: 110, r: 3, delay: 0.4},
  {x: 640, y: 165, r: 2.2, delay: 1.2},
];

export function PoetryScene() {
  const reduced = useReducedMotion();
  const [stanzaIdx, setStanzaIdx] = useState(0);
  const [isWriting, setIsWriting] = useState(false);
  const [inkSeq, setInkSeq] = useState(1);
  const timerRef = useRef<number | null>(null);

  const activeStanza = STANZAS[stanzaIdx];

  const selectStanza = (idx: number) => {
    setStanzaIdx(idx);
    setInkSeq((s) => s + 1);
    setIsWriting(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsWriting(false), 1250);
  };

  useEffect(() => {
    const t = window.setTimeout(() => selectStanza(0), 350);
    return () => {
      window.clearTimeout(t);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#170E22] via-[#261534] to-[#1D1226]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-pink-100/85">
        <p className="font-medium">Choose a stanza for Pratik to ink</p>
      </div>

      {/* Main Split Visual Stage: Pratik Writing on Left + Verse Card on Right (stacks cleanly on tiny screens) */}
      <div className="relative flex-1 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 px-3 sm:px-5 py-2">
        {/* Left/Center SVG Stage with Pratik Writing at His Desk */}
        <div className="sm:col-span-6 flex items-center justify-center">
          <svg
            viewBox="90 150 325 275"
            className="w-full max-w-[300px] sm:max-w-full h-auto max-h-[210px] sm:max-h-[285px]"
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

            <circle cx="255" cy="295" r="150" fill="url(#po-glow)" />

            {MOTES.map((m, idx) => (
              <motion.circle
                key={idx}
                cx={115 + (idx * 75)}
                cy={185 + (idx % 2) * 30}
                r={m.r}
                fill={idx % 2 === 0 ? '#FDE68A' : '#F9A8D4'}
                animate={reduced ? {opacity: 0.55} : {y: [0, -18, 0], opacity: [0.2, 0.85, 0.2]}}
                transition={{duration: 4 + idx * 0.45, repeat: Infinity, delay: m.delay}}
              />
            ))}

            {/* Wooden Writing Desk */}
            <rect x="112" y="346" width="286" height="10" rx="5" fill="#3C234B" stroke="#F472B6" strokeOpacity="0.38" />
            <line x1="145" y1="356" x2="145" y2="412" stroke="#2D1A3B" strokeWidth="6" strokeLinecap="round" />
            <line x1="365" y1="356" x2="365" y2="412" stroke="#2D1A3B" strokeWidth="6" strokeLinecap="round" />

            {/* Warm Candle & Flame */}
            <g>
              <rect x="352" y="324" width="12" height="22" rx="2" fill="#FEF3C7" />
              <motion.path
                d="M 358 310 Q 363 318 358 323 Q 353 318 358 310 Z"
                fill="#FBBF24"
                animate={reduced ? undefined : {scaleY: [1, 1.18, 0.94, 1], opacity: [0.88, 1, 0.85]}}
                transition={{duration: 1.5, repeat: Infinity, ease: 'easeInOut'}}
                style={{transformOrigin: '358px 323px'}}
              />
              <circle cx="358" cy="316" r="24" fill="#FBBF24" opacity="0.18" />
            </g>

            {/* Open Notebook */}
            <g>
              <path d="M 244 344 L 332 344 L 324 334 L 252 334 Z" fill="#FFFDF5" stroke="#F472B6" strokeWidth="1.2" />
              <motion.path
                key={`ink-${inkSeq}`}
                d="M 260 339 Q 275 337 290 339 T 316 338"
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
              d="M 134 274 L 132 336 L 176 336 M 154 336 L 154 398 M 138 398 L 172 398"
              fill="none"
              stroke="#5B3873"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* PRATIK WRITING POETRY */}
            <g>
              <PratikNameTag x={176} y={202} accent="#F472B6" theme="dark" />
              <PratikLimb d="M 162 326 L 204 332 L 210 394" stroke="#F8FAFC" width={5.4} />
              <PratikLimb d="M 156 330 L 196 338 L 202 396" stroke="#E2E8F0" width={5.2} />
              <path d="M 198 396 L 220 396" stroke="#D6336C" strokeWidth="5.8" strokeLinecap="round" />
              <PratikLimb d="M 160 328 L 180 266" stroke="#F8FAFC" width={5.8} />
              <path d="M 171 278 L 184 281" stroke="#D6336C" strokeWidth="4.8" strokeLinecap="round" />
              <PratikLimb d="M 176 274 L 212 316 L 248 338" stroke="#E2E8F0" width={4.6} />

              <motion.g
                style={{transformOrigin: '182px 276px'}}
                animate={
                  reduced
                    ? {rotate: 0}
                    : isWriting
                      ? {rotate: [0, -7, 4, -6, 3, 0]}
                      : {rotate: [0, -2, 0]}
                }
                transition={{
                  duration: isWriting ? 1.15 : 2.8,
                  repeat: isWriting ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
              >
                <PratikLimb d="M 182 276 L 222 316 L 268 336" stroke="#F8FAFC" width={4.8} />
                <path d="M 266 338 L 284 316" stroke="#FDE68A" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="266" cy="338" r="2" fill="#F472B6" />
              </motion.g>

              <PratikHead
                x={186}
                y={246}
                mood={isWriting ? 'focused' : 'thoughtful'}
                facing="right"
                accentColor="#D6336C"
                reduced={Boolean(reduced)}
              />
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
              className={`rounded-lg px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
}
