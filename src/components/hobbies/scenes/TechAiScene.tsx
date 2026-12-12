import {motion, useReducedMotion} from 'motion/react';

const NODES = [
  {x: 165, y: 120, color: '#6455E8'},
  {x: 625, y: 118, color: '#B6A7FF'},
  {x: 145, y: 345, color: '#38BDF8'},
  {x: 650, y: 342, color: '#D6336C'},
  {x: 270, y: 235, color: '#B6A7FF'},
  {x: 530, y: 235, color: '#6455E8'},
];

export function TechAiScene() {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-gradient-to-br from-[#0F1024] via-[#171636] to-[#1E1938]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Animated AI core, connected neural network nodes, and floating digital code interfaces"
      >
        <defs>
          <radialGradient id="ai-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8B7DFF" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#6455E8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0F1024" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Central Radiant Bloom */}
        <motion.circle
          cx="400"
          cy="235"
          r="180"
          fill="url(#ai-core-glow)"
          animate={reduced ? undefined : {scale: [0.92, 1.08, 0.92], opacity: [0.75, 1, 0.75]}}
          transition={{duration: 4.2, repeat: Infinity, ease: 'easeInOut'}}
          style={{transformOrigin: '400px 235px'}}
        />

        {/* Connected Network Edge Pulses */}
        <g strokeLinecap="round">
          {NODES.map((node, i) => (
            <g key={i}>
              <line
                x1="400"
                y1="235"
                x2={node.x}
                y2={node.y}
                stroke="#B6A7FF"
                strokeOpacity="0.24"
                strokeWidth="1.6"
              />
              {!reduced && (
                <motion.line
                  x1="400"
                  y1="235"
                  x2={node.x}
                  y2={node.y}
                  stroke={node.color}
                  strokeWidth="2"
                  strokeDasharray="10 34"
                  animate={{strokeDashoffset: [44, 0]}}
                  transition={{
                    duration: 1.8 + (i % 3) * 0.4,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              )}
              <motion.circle
                cx={node.x}
                cy={node.y}
                r="7"
                fill={node.color}
                initial={{scale: 0}}
                animate={reduced ? {scale: 1} : {scale: [0.85, 1.18, 0.85]}}
                transition={{duration: 2.2, delay: i * 0.14, repeat: Infinity, ease: 'easeInOut'}}
                style={{transformOrigin: `${node.x}px ${node.y}px`}}
              />
            </g>
          ))}
        </g>

        {/* Central Rotating AI Geometric Core */}
        <motion.g
          animate={reduced ? undefined : {rotate: 360}}
          transition={{duration: 24, repeat: Infinity, ease: 'linear'}}
          style={{transformOrigin: '400px 235px'}}
        >
          <circle
            cx="400"
            cy="235"
            r="68"
            fill="none"
            stroke="#B6A7FF"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="8 6"
          />
          <polygon
            points="400,185 443,210 443,260 400,285 357,260 357,210"
            fill="#6455E8"
            fillOpacity="0.25"
            stroke="#C4B5FD"
            strokeWidth="2"
          />
        </motion.g>

        <motion.polygon
          points="400,206 425,235 400,264 375,235"
          fill="#FFFFFF"
          fillOpacity="0.92"
          animate={reduced ? undefined : {scale: [0.94, 1.08, 0.94]}}
          transition={{duration: 2.6, repeat: Infinity, ease: 'easeInOut'}}
          style={{transformOrigin: '400px 235px'}}
        />

        {/* Floating Code & Interface Cards */}
        <motion.g
          initial={{opacity: 0, y: 18}}
          animate={reduced ? {opacity: 1, y: 0} : {opacity: 1, y: [0, -8, 0]}}
          transition={{duration: 4.5, repeat: Infinity, ease: 'easeInOut'}}
        >
          <rect
            x="92"
            y="84"
            width="150"
            height="72"
            rx="12"
            fill="#1D1B3A"
            fillOpacity="0.9"
            stroke="#6455E8"
            strokeOpacity="0.6"
          />
          <rect x="108" y="102" width="48" height="6" rx="3" fill="#B6A7FF" />
          <rect x="108" y="118" width="96" height="5" rx="2.5" fill="#64748B" />
          <rect x="108" y="131" width="76" height="5" rx="2.5" fill="#38BDF8" fillOpacity="0.8" />
        </motion.g>

        <motion.g
          initial={{opacity: 0, y: -16}}
          animate={reduced ? {opacity: 1, y: 0} : {opacity: 1, y: [0, 9, 0]}}
          transition={{duration: 5, delay: 0.4, repeat: Infinity, ease: 'easeInOut'}}
        >
          <rect
            x="558"
            y="296"
            width="162"
            height="78"
            rx="12"
            fill="#1D1B3A"
            fillOpacity="0.9"
            stroke="#D6336C"
            strokeOpacity="0.55"
          />
          <circle cx="578" cy="316" r="4" fill="#34D399" />
          <rect x="590" y="313" width="68" height="6" rx="3" fill="#F8FAFC" />
          <rect x="574" y="332" width="122" height="6" rx="3" fill="#6455E8" fillOpacity="0.7" />
          <rect x="574" y="346" width="92" height="6" rx="3" fill="#B6A7FF" fillOpacity="0.6" />
        </motion.g>
      </svg>
    </div>
  );
}
