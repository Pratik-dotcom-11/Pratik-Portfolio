import {useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {PratikHead, PratikLimb, PratikNameTag} from './PratikStickman';

type VibeMode = 'lofi' | 'indie' | 'synth';

interface VibeSpec {
  id: VibeMode;
  label: string;
  caption: string;
  speed: number;
  accent: string;
  secondary: string;
}

const VIBES: Record<VibeMode, VibeSpec> = {
  lofi: {
    id: 'lofi',
    label: 'Lo-Fi Focus',
    caption: 'Warm late-night beats while sketching ideas and code',
    speed: 1,
    accent: '#8B5CF6',
    secondary: '#C4B5FD',
  },
  indie: {
    id: 'indie',
    label: 'Indie Acoustic',
    caption: 'Easy guitar chords and quiet evening melodies',
    speed: 1.25,
    accent: '#38BDF8',
    secondary: '#BAE6FD',
  },
  synth: {
    id: 'synth',
    label: 'Upbeat Synth',
    caption: 'High-tempo rhythms keeping the momentum flowing',
    speed: 0.65,
    accent: '#EC4899',
    secondary: '#F9A8D4',
  },
};

const EQ_BARS = [
  0.35, 0.58, 0.86, 0.62, 0.92, 0.48, 0.78, 0.98, 0.64, 0.44, 0.88, 0.72, 0.54, 0.95,
  0.74, 0.58, 0.9, 0.46, 0.8, 0.63,
];

const NOTES = [
  {x: 332, y: 205, glyph: '♪', delay: 0},
  {x: 472, y: 192, glyph: '♫', delay: 0.7},
  {x: 312, y: 252, glyph: '♫', delay: 1.4},
  {x: 492, y: 244, glyph: '♪', delay: 2.0},
];

export function MusicScene() {
  const reduced = useReducedMotion();
  const [vibe, setVibe] = useState<VibeMode>('lofi');
  const active = VIBES[vibe];

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#16102B] via-[#21153F] to-[#120D24]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-purple-100/85">
        <p className="font-medium">Click the stage or pick a listening mood</p>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="90 95 620 315"
          className="w-full h-full max-h-[290px] sm:max-h-[310px] cursor-pointer"
          preserveAspectRatio="xMidYMid meet"
          onClick={() => {
            const order: VibeMode[] = ['lofi', 'indie', 'synth'];
            setVibe(order[(order.indexOf(vibe) + 1) % order.length]);
          }}
          role="img"
          aria-label="Pratik stickman wearing earphones nodding his head and listening to animated equalizer music waves"
        >
          <defs>
            <radialGradient id="mus-glow" cx="50%" cy="48%" r="52%">
              <stop offset="0%" stopColor={active.accent} stopOpacity="0.45" />
              <stop offset="55%" stopColor="#6455E8" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#120D24" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="400" cy="235" r="245" fill="url(#mus-glow)" />

          {[0, 1, 2].map((ring) => (
            <motion.circle
              key={`${vibe}-${ring}`}
              cx="400"
              cy="224"
              r="54"
              fill="none"
              stroke={active.secondary}
              strokeWidth="1.5"
              initial={{scale: 0.6, opacity: 0.65}}
              animate={
                reduced
                  ? {scale: 1 + ring * 0.45, opacity: 0.25}
                  : {scale: [0.6, 2.3], opacity: [0.65, 0]}
              }
              transition={{
                duration: 2.8 * active.speed,
                repeat: Infinity,
                delay: ring * 0.9 * active.speed,
                ease: 'easeOut',
              }}
              style={{transformOrigin: '400px 224px'}}
            />
          ))}

          <g opacity="0.48">
            {EQ_BARS.map((ratio, i) => {
              const x = 135 + i * 27;
              const maxH = 116 * ratio;
              return (
                <motion.rect
                  key={`${vibe}-eq-${i}`}
                  x={x}
                  y={346 - maxH}
                  width="13"
                  height={maxH}
                  rx="6.5"
                  fill={i % 2 === 0 ? active.accent : active.secondary}
                  animate={reduced ? undefined : {scaleY: [0.3, 1, 0.45, 0.9, 0.3]}}
                  transition={{
                    duration: (0.95 + (i % 4) * 0.16) * active.speed,
                    repeat: Infinity,
                    delay: i * 0.04,
                    ease: 'easeInOut',
                  }}
                  style={{transformOrigin: `${x + 6.5}px 346px`}}
                />
              );
            })}
          </g>

          <motion.path
            d="M0 326 Q100 288 200 326 T400 326 T600 326 T800 326"
            fill="none"
            stroke={active.secondary}
            strokeOpacity="0.45"
            strokeWidth="2"
            animate={
              reduced
                ? undefined
                : {
                    d: [
                      'M0 326 Q100 288 200 326 T400 326 T600 326 T800 326',
                      'M0 326 Q100 364 200 326 T400 326 T600 326 T800 326',
                      'M0 326 Q100 288 200 326 T400 326 T600 326 T800 326',
                    ],
                  }
            }
            transition={{duration: 2.2 * active.speed, repeat: Infinity, ease: 'easeInOut'}}
          />

          <ellipse cx="400" cy="368" rx="38" ry="8" fill="#090514" opacity="0.65" />

          <g>
            <PratikNameTag x={400} y={168} accent={active.secondary} theme="dark" />
            <PratikLimb d="M 392 308 L 380 338 L 376 364" stroke="#F8FAFC" width={5.6} />
            <path d="M 368 364 L 382 364" stroke={active.accent} strokeWidth="6" strokeLinecap="round" />

            <PratikLimb d="M 408 308 L 420 338 L 424 364" stroke="#F8FAFC" width={5.6} />
            <motion.path
              d="M 420 364 L 436 364"
              stroke={active.accent}
              strokeWidth="6"
              strokeLinecap="round"
              style={{transformOrigin: '422px 364px'}}
              animate={reduced ? undefined : {rotate: [0, -16, 0]}}
              transition={{duration: 0.68 * active.speed, repeat: Infinity, ease: 'easeInOut'}}
            />

            <motion.g
              style={{transformOrigin: '400px 308px'}}
              animate={reduced ? undefined : {rotate: [-3, 3, -3], y: [0, 2.5, 0]}}
              transition={{duration: 1.36 * active.speed, repeat: Infinity, ease: 'easeInOut'}}
            >
              <PratikLimb d="M 400 256 L 400 308" stroke="#F8FAFC" width={6} />
              <rect x="383" y="290" width="12" height="17" rx="3" fill="#1E1B4B" stroke={active.secondary} strokeWidth="1.5" />
              <PratikLimb d="M 396 264 L 372 252 L 378 224" stroke="#F8FAFC" width={4.8} />
              <PratikLimb d="M 404 264 L 426 284 L 418 304" stroke="#F8FAFC" width={4.8} />

              <motion.g
                style={{transformOrigin: '400px 245px'}}
                animate={reduced ? undefined : {rotate: [-7, 7, -7], y: [0, 3, 0]}}
                transition={{duration: 0.68 * active.speed, repeat: Infinity, ease: 'easeInOut'}}
              >
                <PratikHead
                  x={400}
                  y={224}
                  mood="vibing"
                  facing="right"
                  earphones
                  accentColor={active.accent}
                  reduced={Boolean(reduced)}
                />
              </motion.g>
            </motion.g>
          </g>

          {NOTES.map((note, idx) => (
            <motion.text
              key={`${vibe}-note-${idx}`}
              x={note.x}
              y={note.y}
              fill={idx % 2 === 0 ? active.secondary : '#FDE68A'}
              fontSize="20"
              fontWeight="700"
              animate={reduced ? {opacity: 0.7} : {y: [0, -44], opacity: [0, 0.95, 0], rotate: [-8, 10]}}
              transition={{duration: 2.6 * active.speed, repeat: Infinity, delay: note.delay, ease: 'easeOut'}}
            >
              {note.glyph}
            </motion.text>
          ))}
        </svg>
      </div>

      <div className="border-t border-white/10 bg-[#100B20]/72 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="text-left">
          <p className="font-display text-xs sm:text-sm font-semibold text-white">
            Pratik · {active.label}
          </p>
          <p className="text-[11px] text-purple-100/75 leading-snug">{active.caption}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(VIBES) as VibeMode[]).map((key) => {
            const item = VIBES[key];
            const selected = vibe === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setVibe(key)}
                className={`rounded-lg px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#8B5CF6] text-white font-semibold shadow-sm'
                    : 'bg-white/10 text-purple-100 border border-white/15 hover:border-purple-300/50'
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
