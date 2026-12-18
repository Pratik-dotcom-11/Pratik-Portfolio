import {memo, useCallback, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
  PratikHead,
  PratikJoint,
  PratikLimb,
  PratikNameTag,
  PratikTorso,
} from './PratikStickman';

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

const VIBE_ORDER: VibeMode[] = ['lofi', 'indie', 'synth'];

const EQ_BARS = [
  0.35, 0.58, 0.86, 0.62, 0.92, 0.48, 0.78, 0.98, 0.64, 0.44, 0.88, 0.72, 0.54, 0.95,
  0.74, 0.58, 0.9, 0.46, 0.8, 0.63,
];

const NOTES = [
  {x: 332, y: 185, glyph: '♪', delay: 0},
  {x: 472, y: 172, glyph: '♫', delay: 0.7},
  {x: 312, y: 232, glyph: '♫', delay: 1.4},
  {x: 492, y: 224, glyph: '♪', delay: 2.0},
];

export const MusicScene = memo(function MusicScene({
  paused = false,
}: {
  paused?: boolean;
}) {
  const reduced = useReducedMotion();
  const pauseAnim = Boolean(reduced) || paused;
  const [vibe, setVibe] = useState<VibeMode>('lofi');
  const active = VIBES[vibe];

  const cycleVibe = useCallback(() => {
    setVibe((prev) => VIBE_ORDER[(VIBE_ORDER.indexOf(prev) + 1) % VIBE_ORDER.length]);
  }, []);

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#16102B] via-[#21153F] to-[#120D24]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-purple-100/85">
        <p className="font-medium">Click the stage or pick a listening mood</p>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="0 0 800 400"
          className="w-full h-full max-h-[290px] sm:max-h-[310px] cursor-pointer"
          preserveAspectRatio="xMidYMid meet"
          onClick={cycleVibe}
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

          <circle cx="400" cy="215" r="245" fill="url(#mus-glow)" />

          {[0, 1, 2].map((ring) => (
            <motion.circle
              key={`${vibe}-${ring}`}
              cx="400"
              cy="208"
              r="54"
              fill="none"
              stroke={active.secondary}
              strokeWidth="1.5"
              initial={{scale: 0.6, opacity: 0.65}}
              animate={
                pauseAnim
                  ? {scale: 1 + ring * 0.45, opacity: 0.25}
                  : {scale: [0.6, 2.3], opacity: [0.65, 0]}
              }
              transition={
                pauseAnim
                  ? {duration: 0.2}
                  : {
                      duration: 2.8 * active.speed,
                      repeat: Infinity,
                      delay: ring * 0.9 * active.speed,
                      ease: 'easeOut',
                    }
              }
              style={{transformOrigin: '50% 50%'}}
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
                  y={326 - maxH}
                  width="13"
                  height={maxH}
                  rx="6.5"
                  fill={i % 2 === 0 ? active.accent : active.secondary}
                  animate={pauseAnim ? {scaleY: 0.65} : {scaleY: [0.3, 1, 0.45, 0.9, 0.3]}}
                  transition={
                    pauseAnim
                      ? {duration: 0.2}
                      : {
                          duration: (0.95 + (i % 4) * 0.16) * active.speed,
                          repeat: Infinity,
                          delay: i * 0.04,
                          ease: 'easeInOut',
                        }
                  }
                  style={{transformOrigin: '50% 100%'}}
                />
              );
            })}
          </g>

          <motion.path
            d="M0 306 Q100 268 200 306 T400 306 T600 306 T800 306"
            fill="none"
            stroke={active.secondary}
            strokeOpacity="0.45"
            strokeWidth="2"
            animate={
              pauseAnim
                ? undefined
                : {
                    d: [
                      'M0 306 Q100 268 200 306 T400 306 T600 306 T800 306',
                      'M0 306 Q100 344 200 306 T400 306 T600 306 T800 306',
                      'M0 306 Q100 268 200 306 T400 306 T600 306 T800 306',
                    ],
                  }
            }
            transition={
              pauseAnim
                ? {duration: 0.2}
                : {duration: 2.2 * active.speed, repeat: Infinity, ease: 'easeInOut'}
            }
          />

          <ellipse cx="400" cy="348" rx="38" ry="8" fill="#090514" opacity="0.65" />

          {/* PRATIK LISTENING WITH EARPHONES (Hip anchored at 400, 290) */}
          <g transform="translate(400, 290)">
            <PratikNameTag x={0} y={-92} accent={active.secondary} theme="dark" />

            {/* Left Supporting Leg */}
            <PratikLimb d="M -5 0 L -14 28 L -18 54" stroke="#F8FAFC" width={7.2} />
            <path d="M -24 55 L -11 55" stroke={active.accent} strokeWidth="6.4" strokeLinecap="round" />

            {/* Right Leg + Beat-Tapping Foot locked at ankle (18, 55) */}
            <PratikLimb d="M 5 0 L 14 28 L 18 54" stroke="#F8FAFC" width={7.2} />
            <PratikJoint
              x={16}
              y={55}
              angle={[0, -14, 0]}
              transition={{duration: 0.68 * active.speed, repeat: Infinity, ease: 'easeInOut'}}
              reduced={pauseAnim}
            >
              <path d="M 0 0 L 15 0" stroke={active.accent} strokeWidth="6.4" strokeLinecap="round" />
            </PratikJoint>

            {/* Grooving Upper Body pivoted gently at hip (0, 0) */}
            <PratikJoint
              x={0}
              y={0}
              angle={[-2.5, 2.5, -2.5]}
              transition={{duration: 1.36 * active.speed, repeat: Infinity, ease: 'easeInOut'}}
              reduced={pauseAnim}
            >
              <PratikTorso accentColor={active.accent} theme="dark" />
              <rect x="-15" y="-14" width="11" height="16" rx="3" fill="#1E1B4B" stroke={active.secondary} strokeWidth="1.5" />

              {/* Left hand holding earphone cup, anchored to shoulder (-9, -32) */}
              <PratikLimb d="M -9 -32 L -28 -26 L -20 -55" stroke="#F8FAFC" width={6} />
              <circle cx="-20" cy="-56" r="3.4" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.5" />

              {/* Right relaxed arm anchored to shoulder (9, -32) */}
              <PratikLimb d="M 9 -32 L 24 -12 L 15 4" stroke="#F8FAFC" width={6} />
              <circle cx="15" cy="5" r="3.4" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.5" />

              {/* Head Nodding at exact neck pivot (0, -45) */}
              <PratikJoint
                x={0}
                y={-45}
                angle={[-5, 5, -5]}
                transition={{duration: 0.68 * active.speed, repeat: Infinity, ease: 'easeInOut'}}
                reduced={pauseAnim}
              >
                <PratikHead
                  x={0}
                  y={-13}
                  mood="vibing"
                  facing="right"
                  earphones
                  accentColor={active.accent}
                  reduced={pauseAnim}
                />
              </PratikJoint>
            </PratikJoint>
          </g>

          {NOTES.map((note, idx) => (
            <motion.text
              key={`${vibe}-note-${idx}`}
              x={note.x}
              y={note.y}
              fill={idx % 2 === 0 ? active.secondary : '#FDE68A'}
              fontSize="20"
              fontWeight="700"
              animate={pauseAnim ? {opacity: 0.7} : {y: [0, -44], opacity: [0, 0.95, 0], rotate: [-8, 10]}}
              transition={
                pauseAnim
                  ? {duration: 0.2}
                  : {duration: 2.6 * active.speed, repeat: Infinity, delay: note.delay, ease: 'easeOut'}
              }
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
                className={`rounded-lg px-3 py-2 lg:px-2.5 lg:py-1.5 min-h-[44px] lg:min-h-[36px] text-[11px] font-medium active:scale-95 transition-[transform,border-color,background-color] cursor-pointer whitespace-nowrap shrink-0 ${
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
});
