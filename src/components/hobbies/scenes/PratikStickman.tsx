import {motion} from 'motion/react';

export type PratikMood = 'happy' | 'focused' | 'vibing' | 'excited' | 'thoughtful';

interface PratikHeadProps {
  x?: number;
  y?: number;
  mood?: PratikMood;
  facing?: 'right' | 'left';
  earphones?: boolean;
  helmet?: boolean;
  accentColor?: string;
  reduced?: boolean;
}

/**
 * Consistent expressive head for Pratik across every interactive showcase:
 * tousled hair silhouette, blinking/mood-aware eyes, optional earphones or cricket visor.
 */
export function PratikHead({
  x = 0,
  y = 0,
  mood = 'happy',
  facing = 'right',
  earphones = false,
  helmet = false,
  accentColor = '#6455E8',
  reduced = false,
}: PratikHeadProps) {
  const dir = facing === 'right' ? 1 : -1;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Head sphere */}
      <circle
        cx="0"
        cy="0"
        r="16.5"
        fill="#FFFDF9"
        stroke="#171626"
        strokeWidth="2.6"
      />

      {/* Signature tousled hair silhouette */}
      {!helmet ? (
        <path
          d={
            facing === 'right'
              ? 'M -16 -3 C -17 -16, -6 -22, 4 -20 C 11 -19, 17 -14, 16 -5 C 12 -11, 5 -12, -2 -10 C -7 -9, -12 -7, -16 -3 Z'
              : 'M 16 -3 C 17 -16, 6 -22, -4 -20 C -11 -19, -17 -14, -16 -5 C -12 -11, -5 -12, 2 -10 C 7 -9, 12 -7, 16 -3 Z'
          }
          fill="#171626"
        />
      ) : (
        /* Cricket batting helmet with front peak & grill hint */
        <g>
          <path
            d={
              facing === 'right'
                ? 'M -17 -2 C -18 -18, -3 -23, 8 -19 C 16 -16, 18 -9, 17 -4 L 24 -3 L 17 0 C 12 -6, -8 -7, -17 -2 Z'
                : 'M 17 -2 C 18 -18, 3 -23, -8 -19 C -16 -16, -18 -9, -17 -4 L -24 -3 L -17 0 C -12 -6, 8 -7, 17 -2 Z'
            }
            fill={accentColor}
            stroke="#171626"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d={facing === 'right' ? 'M 14 2 L 21 7 L 12 10' : 'M -14 2 L -21 7 L -12 10'}
            fill="none"
            stroke="#334155"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Expressive eyes */}
      {mood === 'vibing' ? (
        <g stroke="#171626" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d={`M ${dir * 2 - 4} -2 Q ${dir * 2 - 1} -5 ${dir * 2 + 2} -2`} />
          <path d={`M ${dir * 7 - 2} -2 Q ${dir * 7 + 1} -5 ${dir * 7 + 4} -2`} />
        </g>
      ) : (
        <motion.g
          animate={reduced ? undefined : {scaleY: [1, 1, 0.15, 1, 1]}}
          transition={{duration: 4.2, repeat: Infinity, times: [0, 0.88, 0.92, 0.96, 1]}}
          style={{transformOrigin: '0px -2px'}}
        >
          <circle cx={dir * 3 - 2} cy="-2" r="1.9" fill="#171626" />
          <circle cx={dir * 8 + 1} cy="-2" r="1.9" fill="#171626" />
        </motion.g>
      )}

      {/* Mouth / expression */}
      {mood === 'excited' && (
        <path
          d={`M ${dir * 3 - 2} 5 Q ${dir * 5} 10 ${dir * 8 + 1} 5 Z`}
          fill="#171626"
        />
      )}
      {mood === 'happy' && (
        <path
          d={`M ${dir * 3 - 2} 5.5 Q ${dir * 5.5} 9 ${dir * 8.5} 5.2`}
          fill="none"
          stroke="#171626"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      )}
      {(mood === 'focused' || mood === 'thoughtful') && (
        <path
          d={`M ${dir * 3 - 1} 6 Q ${dir * 5.5} 7.2 ${dir * 8} 6`}
          fill="none"
          stroke="#171626"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
      {mood === 'vibing' && (
        <path
          d={`M ${dir * 2.5 - 1} 5.2 Q ${dir * 5.5} 8.8 ${dir * 9} 4.8`}
          fill="none"
          stroke="#171626"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}

      {/* Earphones + headband / wires */}
      {earphones && (
        <g>
          <path
            d="M -17 -1 C -18 -20, 18 -20, 17 -1"
            fill="none"
            stroke={accentColor}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <rect
            x="-20.5"
            y="-5"
            width="6.5"
            height="12"
            rx="3.2"
            fill={accentColor}
            stroke="#171626"
            strokeWidth="1.8"
          />
          <rect
            x="14"
            y="-5"
            width="6.5"
            height="12"
            rx="3.2"
            fill={accentColor}
            stroke="#171626"
            strokeWidth="1.8"
          />
          {/* Subtle earphone cord curving down */}
          <path
            d="M -17 7 C -19 19, -8 24, -4 30"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
}

interface PratikLimbProps {
  d: string;
  stroke?: string;
  width?: number;
  halo?: boolean;
}

/**
 * Rounded stickman limb with optional soft dark halo so Pratik reads cleanly over any scenery.
 */
export function PratikLimb({
  d,
  stroke = '#F8FAFC',
  width = 5.4,
  halo = true,
}: PratikLimbProps) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {halo && (
        <path d={d} stroke="#0B1020" strokeOpacity="0.42" strokeWidth={width + 3.4} />
      )}
      <path d={d} stroke={stroke} strokeWidth={width} />
    </g>
  );
}

interface PratikNameTagProps {
  x: number;
  y: number;
  accent?: string;
  theme?: 'dark' | 'light';
}

/**
 * Clean architectural callout identifying Pratik in each showcase without pill clutter.
 */
export function PratikNameTag({
  x,
  y,
  accent = '#B6A7FF',
  theme = 'dark',
}: PratikNameTagProps) {
  const textColor = theme === 'dark' ? '#F8FAFC' : '#171626';
  const lineColor = theme === 'dark' ? accent : '#6455E8';

  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      <line
        x1="0"
        y1="14"
        x2="0"
        y2="4"
        stroke={lineColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="0" cy="14" r="2.2" fill={lineColor} />
      <text
        x="0"
        y="-2"
        textAnchor="middle"
        fill={textColor}
        fontSize="12"
        fontWeight="600"
        style={{
          fontFamily: "'Bricolage Grotesque', system-ui, sans-serif",
          letterSpacing: '0.04em',
        }}
      >
        Pratik
      </text>
    </g>
  );
}
