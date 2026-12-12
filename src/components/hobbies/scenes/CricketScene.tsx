import {motion, useReducedMotion} from 'motion/react';

export function CricketScene() {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-gradient-to-b from-[#0E1915] via-[#122D21] to-[#081F15]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Animated cricket stadium oval with pitch lines, golden stumps, swinging bat, and moving cricket ball"
      >
        <defs>
          <linearGradient id="cr-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D1512" />
            <stop offset="55%" stopColor="#1E2D24" />
            <stop offset="100%" stopColor="#2A341C" />
          </linearGradient>
          <radialGradient id="cr-sunset" cx="72%" cy="32%" r="45%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#D97706" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0D1512" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cr-pitch" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C8A977" />
            <stop offset="100%" stopColor="#A68757" />
          </linearGradient>
        </defs>

        <rect width="800" height="480" fill="url(#cr-sky)" />
        <rect width="800" height="480" fill="url(#cr-sunset)" />

        {/* Distant Stadium Bowl & Floodlights */}
        <path d="M0 240 Q400 198 800 240 L800 282 L0 282 Z" fill="#0B1B14" />
        <g opacity="0.9">
          <rect x="190" y="75" width="7" height="145" fill="#1F2937" />
          <rect x="172" y="64" width="44" height="16" rx="3" fill="#FDE68A" />
          <rect x="605" y="75" width="7" height="145" fill="#1F2937" />
          <rect x="587" y="64" width="44" height="16" rx="3" fill="#FDE68A" />
        </g>

        {/* Emerald Outfield */}
        <rect x="0" y="275" width="800" height="205" fill="#0E5A36" />

        {/* Boundary Rope Oval Appearing */}
        <motion.ellipse
          cx="400"
          cy="376"
          rx="360"
          ry="84"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="3"
          strokeDasharray="10 6"
          initial={{pathLength: 0, opacity: 0}}
          animate={{pathLength: 1, opacity: 0.9}}
          transition={{duration: 1.2, ease: [0.16, 1, 0.3, 1]}}
        />

        {/* Center Pitch Strip & Crease Lines */}
        <motion.polygon
          points="345,296 455,296 496,444 304,444"
          fill="url(#cr-pitch)"
          initial={{opacity: 0, scaleY: 0.4}}
          animate={{opacity: 0.95, scaleY: 1}}
          transition={{duration: 0.75, ease: 'easeOut'}}
          style={{transformOrigin: '400px 444px'}}
        />
        <g stroke="#FFFDF5" strokeWidth="2.4" strokeLinecap="round">
          <motion.line
            x1="316"
            y1="414"
            x2="484"
            y2="414"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 0.65, delay: 0.35}}
          />
          <motion.line
            x1="336"
            y1="318"
            x2="464"
            y2="318"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 0.65, delay: 0.45}}
          />
        </g>

        {/* Non-striker & Striker Golden Stumps */}
        <g stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round">
          <line x1="393" y1="318" x2="393" y2="294" />
          <line x1="400" y1="318" x2="400" y2="294" />
          <line x1="407" y1="318" x2="407" y2="294" />
        </g>
        <motion.g
          stroke="#FDE047"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{y: 16, opacity: 0}}
          animate={{y: 0, opacity: 1}}
          transition={{duration: 0.6, delay: 0.4}}
        >
          <line x1="386" y1="416" x2="386" y2="364" />
          <line x1="400" y1="416" x2="400" y2="364" />
          <line x1="414" y1="416" x2="414" y2="364" />
          <line x1="384" y1="364" x2="416" y2="364" strokeWidth="2.5" stroke="#FEF08A" />
        </motion.g>

        {/* Animated Cricket Bat Swing Silhouette */}
        <motion.g
          style={{transformOrigin: '458px 318px'}}
          animate={
            reduced
              ? {rotate: -18}
              : {
                  rotate: [14, -46, 14],
                }
          }
          transition={{duration: 2.5, repeat: Infinity, repeatDelay: 0.7, ease: [0.22, 1, 0.36, 1]}}
        >
          {/* Handle */}
          <rect x="454" y="294" width="7" height="36" rx="3" fill="#FDE68A" />
          {/* Willow Blade */}
          <rect x="448" y="328" width="19" height="62" rx="4" fill="#F8FAFC" stroke="#D97706" strokeWidth="2" />
        </motion.g>

        {/* Animated Cricket Ball Trajectory */}
        <motion.g
          animate={
            reduced
              ? {x: 422, y: 368}
              : {
                  x: [396, 408, 434, 650],
                  y: [305, 396, 368, 250],
                  scale: [0.55, 0.85, 1, 0.8],
                }
          }
          transition={{duration: 2.5, repeat: Infinity, repeatDelay: 0.7, ease: [0.22, 1, 0.36, 1]}}
        >
          <circle cx="0" cy="0" r="10" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
          <path d="M-7 -4 Q0 0 7 -4" stroke="#FEF3C7" strokeWidth="1.4" fill="none" strokeDasharray="2 2" />
        </motion.g>

        {/* Warm Gold Impact Spark */}
        {!reduced && (
          <motion.circle
            cx="434"
            cy="368"
            r="26"
            fill="none"
            stroke="#FDE047"
            strokeWidth="2.5"
            animate={{scale: [0.2, 1.5], opacity: [0, 0.9, 0]}}
            transition={{duration: 2.5, repeat: Infinity, repeatDelay: 0.7, times: [0.42, 0.52, 0.7]}}
            style={{transformOrigin: '434px 368px'}}
          />
        )}
      </svg>
    </div>
  );
}
