import {motion, useReducedMotion} from 'motion/react';

const EQ_BARS = [
  0.35, 0.55, 0.85, 0.62, 0.92, 0.48, 0.76, 0.98, 0.65, 0.42, 0.88, 0.72, 0.52, 0.95,
  0.74, 0.58, 0.91, 0.46, 0.79, 0.63, 0.86, 0.5, 0.7, 0.4,
];

const PARTICLES = [
  {x: 140, y: 310, r: 4, delay: 0},
  {x: 230, y: 340, r: 3, delay: 0.5},
  {x: 340, y: 290, r: 5, delay: 1.1},
  {x: 470, y: 325, r: 3.5, delay: 0.3},
  {x: 590, y: 300, r: 4.5, delay: 0.8},
  {x: 675, y: 335, r: 3, delay: 1.4},
];

export function MusicScene() {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-gradient-to-br from-[#16102B] via-[#21153F] to-[#120D24]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Animated violet and lavender equalizer bars, expanding audio waveforms, and rhythmic floating particles"
      >
        <defs>
          <radialGradient id="mus-glow" cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor="#B6A7FF" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#6455E8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#120D24" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mus-bar" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#6455E8" />
            <stop offset="55%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#E9D5FF" />
          </linearGradient>
        </defs>

        <circle cx="400" cy="215" r="240" fill="url(#mus-glow)" />

        {/* Expanding Concentric Audio Waveform Rings */}
        {[0, 1, 2].map((ring) => (
          <motion.circle
            key={ring}
            cx="400"
            cy="205"
            r="65"
            fill="none"
            stroke="#B6A7FF"
            strokeWidth="1.6"
            initial={{scale: 0.65, opacity: 0.7}}
            animate={
              reduced
                ? {scale: 1 + ring * 0.45, opacity: 0.25}
                : {scale: [0.6, 2.3], opacity: [0.65, 0]}
            }
            transition={{
              duration: 3.2,
              repeat: Infinity,
              delay: ring * 1.05,
              ease: 'easeOut',
            }}
            style={{transformOrigin: '400px 205px'}}
          />
        ))}

        {/* Layered Flowing Sine Waveforms */}
        <motion.path
          d="M0 210 Q100 145 200 210 T400 210 T600 210 T800 210"
          fill="none"
          stroke="#B6A7FF"
          strokeOpacity="0.55"
          strokeWidth="2"
          animate={
            reduced
              ? undefined
              : {
                  d: [
                    'M0 210 Q100 145 200 210 T400 210 T600 210 T800 210',
                    'M0 210 Q100 275 200 210 T400 210 T600 210 T800 210',
                    'M0 210 Q100 145 200 210 T400 210 T600 210 T800 210',
                  ],
                }
          }
          transition={{duration: 2.8, repeat: Infinity, ease: 'easeInOut'}}
        />
        <motion.path
          d="M0 220 Q100 275 200 220 T400 220 T600 220 T800 220"
          fill="none"
          stroke="#6455E8"
          strokeOpacity="0.7"
          strokeWidth="2.4"
          animate={
            reduced
              ? undefined
              : {
                  d: [
                    'M0 220 Q100 275 200 220 T400 220 T600 220 T800 220',
                    'M0 220 Q100 165 200 220 T400 220 T600 220 T800 220',
                    'M0 220 Q100 275 200 220 T400 220 T600 220 T800 220',
                  ],
                }
          }
          transition={{duration: 3.4, repeat: Infinity, ease: 'easeInOut'}}
        />

        {/* Central Animated 24-Bar Equalizer */}
        <g>
          {EQ_BARS.map((heightRatio, i) => {
            const x = 148 + i * 21.5;
            const maxH = 128 * heightRatio;
            return (
              <motion.rect
                key={i}
                x={x}
                y={260 - maxH}
                width="12"
                height={maxH}
                rx="6"
                fill="url(#mus-bar)"
                animate={
                  reduced
                    ? undefined
                    : {
                        scaleY: [0.32, 1, 0.45, 0.9, 0.32],
                      }
                }
                transition={{
                  duration: 1.15 + (i % 5) * 0.16,
                  repeat: Infinity,
                  delay: i * 0.04,
                  ease: 'easeInOut',
                }}
                style={{transformOrigin: `${x + 6}px 260px`}}
              />
            );
          })}
        </g>

        {/* Rhythmic Rising Lavender Particles */}
        {PARTICLES.map((pt, i) => (
          <motion.circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={pt.r}
            fill="#E9D5FF"
            animate={
              reduced
                ? {opacity: 0.65}
                : {
                    y: [0, -140],
                    opacity: [0, 0.85, 0],
                    scale: [0.7, 1.2, 0.5],
                  }
            }
            transition={{
              duration: 3.2,
              repeat: Infinity,
              delay: pt.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </svg>
    </div>
  );
}
