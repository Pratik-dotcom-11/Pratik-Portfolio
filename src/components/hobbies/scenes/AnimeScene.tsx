import {motion, useReducedMotion} from 'motion/react';

const PETALS = [
  {x: 120, y: 70, size: 7, delay: 0, dur: 6.5},
  {x: 240, y: 40, size: 6, delay: 1.2, dur: 7.2},
  {x: 380, y: 90, size: 8, delay: 0.4, dur: 6.8},
  {x: 510, y: 50, size: 6.5, delay: 1.8, dur: 7.4},
  {x: 640, y: 80, size: 7.5, delay: 0.9, dur: 6.2},
  {x: 710, y: 120, size: 5.5, delay: 2.1, dur: 7.0},
  {x: 190, y: 150, size: 6, delay: 2.6, dur: 6.6},
  {x: 450, y: 130, size: 7, delay: 1.4, dur: 7.1},
];

export function AnimeScene() {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-[#24163D]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Original anime-inspired twilight landscape with glowing sunset, drifting clouds, silhouette overlook, and falling sakura petals"
      >
        <defs>
          <linearGradient id="an-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E143D" />
            <stop offset="45%" stopColor="#5D2A6E" />
            <stop offset="78%" stopColor="#D95378" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <radialGradient id="an-sun" cx="62%" cy="62%" r="36%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#D6336C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Twilight Sunset Sky */}
        <rect width="800" height="480" fill="url(#an-sky)" />
        <circle cx="496" cy="285" r="220" fill="url(#an-sun)" />

        {/* Subtle Twinkling Dusk Stars */}
        {[
          [110, 58],
          [220, 42],
          [340, 74],
          [490, 46],
          [670, 62],
          [735, 110],
        ].map(([cx, cy], idx) => (
          <motion.circle
            key={idx}
            cx={cx}
            cy={cy}
            r="1.8"
            fill="#FDE68A"
            animate={reduced ? {opacity: 0.7} : {opacity: [0.25, 0.95, 0.25]}}
            transition={{duration: 2.6 + idx * 0.4, repeat: Infinity, ease: 'easeInOut'}}
          />
        ))}

        {/* Slowly Drifting Painterly Clouds */}
        <motion.g
          animate={reduced ? undefined : {x: [-14, 18, -14]}}
          transition={{duration: 18, repeat: Infinity, ease: 'easeInOut'}}
          opacity="0.82"
        >
          <path
            d="M80 185 Q120 140 175 155 Q215 115 275 148 Q325 145 340 185 Z"
            fill="#F9A8D4"
            fillOpacity="0.45"
          />
          <path
            d="M470 160 Q510 110 570 125 Q620 82 685 128 Q735 125 755 168 Z"
            fill="#FDE68A"
            fillOpacity="0.55"
          />
        </motion.g>

        {/* Cinematic Diagonal Light Rays */}
        <motion.polygon
          points="496,285 90,480 280,480"
          fill="#FEF3C7"
          opacity="0.1"
          animate={reduced ? undefined : {opacity: [0.06, 0.14, 0.06]}}
          transition={{duration: 5, repeat: Infinity, ease: 'easeInOut'}}
        />

        {/* Layered Mountain Ridges */}
        <path
          d="M0 320 L140 260 L290 305 L440 248 L610 295 L800 250 L800 480 L0 480 Z"
          fill="#2D1942"
          opacity="0.8"
        />
        <path
          d="M0 355 Q190 300 410 345 T800 325 L800 480 L0 480 Z"
          fill="#1B102E"
        />

        {/* Foreground Hillside Overlook & Paper Lantern */}
        <path d="M0 382 Q240 348 540 392 L800 365 L800 480 L0 480 Z" fill="#110A20" />
        <g stroke="#110A20" strokeWidth="4" fill="none">
          <line x1="90" y1="366" x2="290" y2="372" />
          <line x1="120" y1="367" x2="120" y2="410" />
          <line x1="205" y1="369" x2="205" y2="415" />
          <line x1="275" y1="371" x2="275" y2="418" />
        </g>

        {/* Warm Swaying Paper Lantern */}
        <motion.g
          animate={reduced ? undefined : {rotate: [-3, 3, -3]}}
          transition={{duration: 4, repeat: Infinity, ease: 'easeInOut'}}
          style={{transformOrigin: '142px 245px'}}
        >
          <line x1="142" y1="220" x2="142" y2="255" stroke="#110A20" strokeWidth="2.5" />
          <ellipse cx="142" cy="272" rx="14" ry="18" fill="#F59E0B" />
          <ellipse cx="142" cy="272" rx="8" ry="12" fill="#FEF3C7" opacity="0.85" />
        </motion.g>

        {/* Silhouetted Blossom Branch */}
        <path
          d="M0 135 Q95 160 185 215 Q130 198 85 212 Q135 205 160 245"
          fill="none"
          stroke="#110A20"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Drifting Layered Sakura Petals */}
        {PETALS.map((petal, idx) => (
          <motion.ellipse
            key={idx}
            cx={petal.x}
            cy={petal.y}
            rx={petal.size}
            ry={petal.size * 0.55}
            fill={idx % 2 === 0 ? '#FBCFE8' : '#F9A8D4'}
            animate={
              reduced
                ? {opacity: 0.75}
                : {
                    x: [-30, 85],
                    y: [-20, 220],
                    rotate: [0, 240],
                    opacity: [0, 0.9, 0],
                  }
            }
            transition={{
              duration: petal.dur,
              repeat: Infinity,
              delay: petal.delay,
              ease: 'linear',
            }}
          />
        ))}
      </svg>
    </div>
  );
}
