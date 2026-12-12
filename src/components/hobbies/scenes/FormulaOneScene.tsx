import {motion, useReducedMotion} from 'motion/react';

export function FormulaOneScene() {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-[#0B0C10]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Animated Formula 1 racing circuit drawing itself with speeding racing car silhouette and crimson speed trails"
      >
        <defs>
          <linearGradient id="f1-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0A0B0F" />
            <stop offset="60%" stopColor="#14161F" />
            <stop offset="100%" stopColor="#1D1216" />
          </linearGradient>
          <linearGradient id="f1-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="50%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="f1-trail" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0" />
            <stop offset="65%" stopColor="#EF4444" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FCA5A5" stopOpacity="1" />
          </linearGradient>
        </defs>

        <rect width="800" height="480" fill="url(#f1-bg)" />

        {/* Subtle Brushed Telemetry Grid */}
        <g stroke="#FFFFFF" strokeOpacity="0.045" strokeWidth="1">
          {[120, 240, 360, 480, 600, 720].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="480" />
          ))}
          {[100, 200, 300, 400].map((y) => (
            <line key={y} x1="0" y1={y} x2="800" y2={y} />
          ))}
        </g>

        {/* Self-Drawing Racing Circuit Track */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Outer tarmac ribbon */}
          <motion.path
            d="M110 295 C100 180, 220 110, 360 140 C480 165, 535 90, 650 115 C740 135, 745 250, 650 285 C540 325, 450 250, 330 295 C235 330, 120 365, 110 295 Z"
            stroke="#272A36"
            strokeWidth="26"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 1.25, ease: [0.16, 1, 0.3, 1]}}
          />
          {/* Red & White Apex Kerbs */}
          <motion.path
            d="M110 295 C100 180, 220 110, 360 140 C480 165, 535 90, 650 115 C740 135, 745 250, 650 285 C540 325, 450 250, 330 295 C235 330, 120 365, 110 295 Z"
            stroke="#DC2626"
            strokeWidth="3.5"
            strokeDasharray="14 14"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 1.35, delay: 0.2, ease: 'easeOut'}}
          />
          {/* Crisp Metallic Racing Line */}
          <motion.path
            d="M110 295 C100 180, 220 110, 360 140 C480 165, 535 90, 650 115 C740 135, 745 250, 650 285 C540 325, 450 250, 330 295 C235 330, 120 365, 110 295 Z"
            stroke="url(#f1-metal)"
            strokeWidth="2"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 1.4, delay: 0.35, ease: 'easeOut'}}
          />
        </g>

        {/* Speed Blur Lines Across Foreground Tarmac */}
        {!reduced &&
          [0, 1, 2, 3].map((idx) => (
            <motion.line
              key={idx}
              x1="-220"
              y1={362 + idx * 22}
              x2="80"
              y2={362 + idx * 22}
              stroke="url(#f1-trail)"
              strokeWidth={idx === 1 ? '3' : '1.6'}
              animate={{x: [0, 1020]}}
              transition={{
                duration: 0.95 + idx * 0.18,
                repeat: Infinity,
                delay: idx * 0.2,
                ease: 'linear',
              }}
            />
          ))}

        {/* Sleek Open-Wheel F1 Car Silhouette Moving Across Lower Track */}
        <motion.g
          animate={
            reduced
              ? {x: 340, y: 378}
              : {
                  x: [-260, 880],
                  y: [386, 372],
                }
          }
          transition={{duration: 2.3, repeat: Infinity, repeatDelay: 0.45, ease: [0.4, 0, 0.2, 1]}}
        >
          {/* Rear Crimson Wake */}
          <path d="M-190 22 L15 22 L15 28 L-190 24 Z" fill="url(#f1-trail)" />
          {/* Rear Wing */}
          <path d="M8 2 L24 2 L20 26 L12 26 Z" fill="#DC2626" />
          {/* Main Metallic Carbon Chassis */}
          <path
            d="M18 18 L75 14 L118 8 L168 18 L228 24 L232 30 L18 30 Z"
            fill="#1E293B"
            stroke="#CBD5E1"
            strokeWidth="1.4"
          />
          {/* Crimson Livery Trim & Halo */}
          <path d="M46 21 L195 24 L180 28 L42 26 Z" fill="#EF4444" />
          <path d="M115 11 Q136 6 150 17" fill="none" stroke="#EF4444" strokeWidth="2.4" />
          {/* Front Wing */}
          <path d="M214 26 L246 29 L244 33 L210 33 Z" fill="#E2E8F0" />
          {/* Rear & Front Pirelli-style Tires */}
          <circle cx="48" cy="30" r="14" fill="#090A0D" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="48" cy="30" r="6" fill="#DC2626" />
          <circle cx="192" cy="30" r="13" fill="#090A0D" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="192" cy="30" r="5.5" fill="#DC2626" />
        </motion.g>
      </svg>
    </div>
  );
}
