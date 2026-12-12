import {motion, useReducedMotion} from 'motion/react';

export function FootballScene() {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-gradient-to-b from-[#081221] via-[#0E2438] to-[#0D2E20]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Animated stadium floodlights illuminating a football pitch with an animated football"
      >
        <defs>
          <linearGradient id="fb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#070E1A" />
            <stop offset="55%" stopColor="#122B4A" />
            <stop offset="100%" stopColor="#0D3B26" />
          </linearGradient>
          <linearGradient id="fb-turf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F5132" />
            <stop offset="100%" stopColor="#062B19" />
          </linearGradient>
          <linearGradient id="fb-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="fb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Stadium Sky */}
        <rect width="800" height="480" fill="url(#fb-sky)" />

        {/* Stadium Silhouette Tiers */}
        <path
          d="M0 245 Q400 185 800 245 L800 295 L0 295 Z"
          fill="#0B1829"
          opacity="0.92"
        />

        {/* Floodlight Towers */}
        <g>
          <rect x="128" y="60" width="8" height="165" fill="#1E293B" />
          <rect x="104" y="46" width="56" height="22" rx="4" fill="#334155" />
          <rect x="664" y="60" width="8" height="165" fill="#1E293B" />
          <rect x="640" y="46" width="56" height="22" rx="4" fill="#334155" />

          {/* Sweeping Animated Floodlight Cones */}
          <motion.polygon
            points="132,68 40,420 430,420"
            fill="url(#fb-beam)"
            initial={{opacity: 0}}
            animate={reduced ? {opacity: 0.45} : {opacity: [0.15, 0.55, 0.4]}}
            transition={{duration: 1.4, ease: 'easeOut'}}
          />
          <motion.polygon
            points="668,68 370,420 760,420"
            fill="url(#fb-beam)"
            initial={{opacity: 0}}
            animate={reduced ? {opacity: 0.45} : {opacity: [0.15, 0.55, 0.4]}}
            transition={{duration: 1.4, delay: 0.2, ease: 'easeOut'}}
          />

          {/* Floodlight Bulb Glints */}
          <motion.circle
            cx="132"
            cy="57"
            r="34"
            fill="url(#fb-glow)"
            initial={{scale: 0.4, opacity: 0}}
            animate={{scale: 1, opacity: 0.9}}
            transition={{duration: 0.8, ease: 'easeOut'}}
          />
          <motion.circle
            cx="668"
            cy="57"
            r="34"
            fill="url(#fb-glow)"
            initial={{scale: 0.4, opacity: 0}}
            animate={{scale: 1, opacity: 0.9}}
            transition={{duration: 0.8, delay: 0.15, ease: 'easeOut'}}
          />
        </g>

        {/* Emerald Pitch Ground */}
        <path d="M0 285 L800 285 L800 480 L0 480 Z" fill="url(#fb-turf)" />
        {/* Alternating Mowed Grass Stripes */}
        <g opacity="0.16" fill="#34D399">
          <polygon points="100,285 170,285 110,480 10,480" />
          <polygon points="250,285 320,285 295,480 205,480" />
          <polygon points="400,285 470,285 480,480 390,480" />
          <polygon points="550,285 620,285 675,480 575,480" />
        </g>

        {/* Self-Drawing Pitch Lines */}
        <g fill="none" stroke="#E2F8EE" strokeWidth="2.4" strokeLinecap="round" opacity="0.88">
          <motion.path
            d="M80 445 L175 298 L625 298 L720 445 Z"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 1.1, ease: [0.16, 1, 0.3, 1]}}
          />
          <motion.line
            x1="400"
            y1="298"
            x2="400"
            y2="445"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 0.7, delay: 0.35, ease: 'easeOut'}}
          />
          <motion.ellipse
            cx="400"
            cy="366"
            rx="68"
            ry="26"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 0.9, delay: 0.5, ease: 'easeOut'}}
          />
          <motion.path
            d="M140 342 L225 342 L212 396 L112 396"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 0.8, delay: 0.65, ease: 'easeOut'}}
          />
          <motion.path
            d="M660 342 L575 342 L588 396 L688 396"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 0.8, delay: 0.65, ease: 'easeOut'}}
          />
        </g>

        {/* Goal Frame */}
        <g stroke="#F8FAFC" strokeWidth="2.6" fill="none" opacity="0.9">
          <path d="M582 298 L582 252 L662 252 L662 298" />
          <path d="M582 252 L600 242 L676 242 L662 252" strokeWidth="1.5" opacity="0.6" />
          <path d="M600 242 L600 288 L676 288 L676 242" strokeDasharray="3 3" strokeWidth="1.2" opacity="0.45" />
        </g>

        {/* Animated Ball Shadow */}
        <motion.ellipse
          cx="220"
          cy="392"
          rx="18"
          ry="5.5"
          fill="#03130B"
          opacity="0.55"
          animate={
            reduced
              ? undefined
              : {
                  cx: [210, 395, 616],
                  cy: [392, 376, 304],
                  rx: [18, 12, 8],
                  opacity: [0.55, 0.25, 0.5],
                }
          }
          transition={{duration: 2.6, repeat: Infinity, repeatDelay: 0.9, ease: [0.22, 1, 0.36, 1]}}
        />

        {/* Animated Curving Football */}
        <motion.g
          style={{transformOrigin: '0px 0px'}}
          animate={
            reduced
              ? {x: 400, y: 345}
              : {
                  x: [210, 395, 616],
                  y: [368, 250, 276],
                  rotate: [0, 320, 720],
                  scale: [1.05, 0.92, 0.72],
                }
          }
          transition={{duration: 2.6, repeat: Infinity, repeatDelay: 0.9, ease: [0.22, 1, 0.36, 1]}}
        >
          <circle cx="0" cy="0" r="19" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <polygon points="0,-7 6.5,-2.2 4,5.5 -4,5.5 -6.5,-2.2" fill="#171626" />
          <path d="M0,-7 L0,-18 M6.5,-2.2 L17,-5 M4,5.5 L12,14 M-4,5.5 L-12,14 M-6.5,-2.2 L-17,-5" stroke="#171626" strokeWidth="1.6" />
        </motion.g>
      </svg>
    </div>
  );
}
