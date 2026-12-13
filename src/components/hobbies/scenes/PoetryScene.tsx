import {useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {Feather} from 'lucide-react';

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
    id: 'horizons',
    title: 'Open Roads',
    lines: [
      'We gather miles the way a poem breathes—',
      'In fleeting skies and stories left beneath.',
    ],
    note: 'Verse II · On wandering',
  },
  {
    id: 'cadence',
    title: 'Rhythm',
    lines: [
      'Not every truth arrives in structured proof;',
      'Some linger softly in a sunlit roof.',
    ],
    note: 'Verse III · On perspective',
  },
];

const MOTES = [
  {x: 130, y: 120, r: 2.5, delay: 0},
  {x: 240, y: 85, r: 2, delay: 0.8},
  {x: 560, y: 110, r: 3, delay: 0.4},
  {x: 680, y: 165, r: 2.2, delay: 1.2},
  {x: 175, y: 310, r: 2, delay: 1.6},
  {x: 645, y: 315, r: 2.6, delay: 0.6},
];

export function PoetryScene() {
  const reduced = useReducedMotion();
  const [stanzaIdx, setStanzaIdx] = useState(0);
  const activeStanza = STANZAS[stanzaIdx];

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-[#191024]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Interactive poetry showcase with warm ambient candlelight glow, flowing calligraphic ink strokes, and clickable verse stanzas"
      >
        <defs>
          <linearGradient id="po-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#170E22" />
            <stop offset="55%" stopColor="#261534" />
            <stop offset="100%" stopColor="#1D1226" />
          </linearGradient>
          <radialGradient id="po-glow" cx="50%" cy="46%" r="48%">
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.28" />
            <stop offset="48%" stopColor="#F59E0B" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#191024" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="po-ink" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>
        </defs>

        <rect width="800" height="480" fill="url(#po-bg)" />
        <circle cx="400" cy="220" r="250" fill="url(#po-glow)" />

        {/* Subtle Notebook Ruled Guides */}
        <g stroke="#F9A8D4" strokeOpacity="0.06" strokeWidth="1">
          {[115, 165, 215, 265, 315, 365].map((y) => (
            <line key={y} x1="90" y1={y} x2="710" y2={y} />
          ))}
        </g>

        {/* Self-Drawing Calligraphic Ink Flourishes */}
        <motion.path
          d="M150 112 C230 82, 315 128, 400 105 C485 82, 570 128, 650 102"
          fill="none"
          stroke="url(#po-ink)"
          strokeOpacity="0.6"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={{pathLength: 0}}
          animate={{pathLength: 1}}
          transition={{duration: 1.35, ease: [0.16, 1, 0.3, 1]}}
        />
        <motion.path
          d="M210 344 C290 364, 345 332, 400 348 C455 364, 515 332, 595 346"
          fill="none"
          stroke="url(#po-ink)"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{pathLength: 0}}
          animate={{pathLength: 1}}
          transition={{duration: 1.35, delay: 0.25, ease: [0.16, 1, 0.3, 1]}}
        />

        {/* Animated Fountain Nib / Quill Crest */}
        <motion.g
          animate={
            reduced
              ? undefined
              : {
                  y: [0, -5, 0],
                  rotate: [-2, 2, -2],
                }
          }
          transition={{duration: 4.4, repeat: Infinity, ease: 'easeInOut'}}
          style={{transformOrigin: '400px 92px'}}
        >
          <path
            d="M400 58 L414 88 L400 106 L386 88 Z"
            fill="#FDE68A"
            fillOpacity="0.22"
            stroke="#FDE68A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="400" y1="58" x2="400" y2="85" stroke="#FDE68A" strokeWidth="1.3" />
          <circle cx="400" cy="86" r="2.2" fill="#F472B6" />
        </motion.g>

        {/* Warm Floating Ink & Candlelight Motes */}
        {MOTES.map((m, idx) => (
          <motion.circle
            key={idx}
            cx={m.x}
            cy={m.y}
            r={m.r}
            fill={idx % 2 === 0 ? '#FDE68A' : '#F9A8D4'}
            animate={
              reduced
                ? {opacity: 0.55}
                : {
                    y: [0, -24, 0],
                    opacity: [0.2, 0.85, 0.2],
                  }
            }
            transition={{
              duration: 4 + idx * 0.45,
              repeat: Infinity,
              delay: m.delay,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>

      {/* Interactive Poetry Verse Card & Stanza Switcher */}
      <div className="relative z-10 flex h-full min-h-[320px] sm:min-h-[410px] flex-col justify-between p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-300/25 bg-[#191024]/75 px-3 py-1 text-[11px] font-medium text-pink-200 backdrop-blur-none">
            <Feather className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span>Choose a stanza to read</span>
          </span>
        </div>

        <div className="my-auto mx-auto max-w-lg text-center px-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStanza.id}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.32, ease: [0.16, 1, 0.3, 1]}}
              className="rounded-2xl border border-white/12 bg-[#1B1128]/72 px-5 py-5 sm:px-7 sm:py-6 backdrop-blur-none shadow-[0_20px_50px_-15px_rgba(0,0,0,0.55)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200/85">
                {activeStanza.title}
              </p>
              <blockquote className="mt-3 font-cursive text-xl sm:text-2xl text-pink-100 leading-relaxed">
                &ldquo;{activeStanza.lines[0]}
                <br />
                {activeStanza.lines[1]}&rdquo;
              </blockquote>
              <p className="mt-3 text-xs text-purple-200/75">{activeStanza.note}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {STANZAS.map((stanza, idx) => (
            <button
              key={stanza.id}
              type="button"
              onClick={() => setStanzaIdx(idx)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                idx === stanzaIdx
                  ? 'bg-gradient-to-r from-[#D6336C] to-[#9333EA] text-white font-semibold shadow-sm'
                  : 'bg-[#191024]/75 text-pink-100/85 border border-white/15 hover:border-pink-300/45'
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
