import {memo, useEffect, useRef, type ReactNode} from 'react';
import {animate, motion, useMotionValue, type ValueAnimationTransition} from 'motion/react';

export type PratikMood = 'happy' | 'focused' | 'vibing' | 'excited' | 'thoughtful';

interface PratikJointProps {
  x: number;
  y: number;
  angle: number | number[];
  transition?: ValueAnimationTransition;
  reduced?: boolean;
  children: ReactNode;
}

/**
 * Exact anatomical SVG joint pivot.
 * Translates to (x, y) and applies native SVG `rotate(deg)` around local (0, 0),
 * completely eliminating CSS `transform-box: fill-box` / `viewBox` drift so
 * hands, arms, bats, and legs stay locked to shoulders and hips at every frame.
 */
export const PratikJoint = memo(function PratikJoint({
  x,
  y,
  angle,
  transition,
  reduced = false,
  children,
}: PratikJointProps) {
  const initialAngle = Array.isArray(angle) ? angle[0] : angle;
  const rot = useMotionValue(initialAngle);
  const gRef = useRef<SVGGElement | null>(null);
  const transitionRef = useRef(transition);
  transitionRef.current = transition;

  const angleKey = Array.isArray(angle) ? angle.join(',') : String(angle);
  const transitionKey = JSON.stringify(transition ?? {});

  useEffect(() => {
    const unsub = rot.on('change', (deg) => {
      if (gRef.current) {
        gRef.current.setAttribute('transform', `rotate(${deg})`);
      }
    });
    return unsub;
  }, [rot]);

  useEffect(() => {
    const target = Array.isArray(angle) ? angle : angle;
    if (reduced) {
      rot.stop();
      const rest = Array.isArray(target) ? target[0] : target;
      rot.set(rest);
      if (gRef.current) {
        gRef.current.setAttribute('transform', `rotate(${rest})`);
      }
      return;
    }

    const controls = animate(rot, target, transitionRef.current);
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [angleKey, transitionKey, reduced, rot]);

  return (
    <g transform={`translate(${x}, ${y})`}>
      <g ref={gRef} transform={`rotate(${initialAngle})`}>
        {children}
      </g>
    </g>
  );
});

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
 * tousled hair silhouette, blinking/mood-aware eyes, optional earphones or cricket helmet.
 */
export const PratikHead = memo(function PratikHead({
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
        r="17"
        fill="#FFFDF9"
        stroke="#171626"
        strokeWidth="2.6"
      />

      {/* Signature tousled hair silhouette */}
      {!helmet ? (
        <path
          d={
            facing === 'right'
              ? 'M -16.5 -3 C -17.5 -16.5, -6 -22.5, 4.5 -20.5 C 11.5 -19.5, 17.5 -14, 16.5 -5 C 12 -11, 5 -12, -2 -10 C -7 -9, -12.5 -7, -16.5 -3 Z'
              : 'M 16.5 -3 C 17.5 -16.5, 6 -22.5, -4.5 -20.5 C -11.5 -19.5, -17.5 -14, -16.5 -5 C -12 -11, -5 -12, 2 -10 C 7 -9, 12.5 -7, 16.5 -3 Z'
          }
          fill="#171626"
        />
      ) : (
        <g>
          <path
            d={
              facing === 'right'
                ? 'M -17.5 -2 C -18.5 -18.5, -3 -23.5, 8.5 -19.5 C 16.5 -16, 18.5 -9, 17.5 -4 L 24.5 -3 L 17.5 0 C 12 -6, -8 -7, -17.5 -2 Z'
                : 'M 17.5 -2 C 18.5 -18.5, 3 -23.5, -8.5 -19.5 C -16.5 -16, -18.5 -9, -17.5 -4 L -24.5 -3 L -17.5 0 C -12 -6, 8 -7, 17.5 -2 Z'
            }
            fill={accentColor}
            stroke="#171626"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d={facing === 'right' ? 'M 14.5 2 L 21.5 7 L 12 10.5' : 'M -14.5 2 L -21.5 7 L -12 10.5'}
            fill="none"
            stroke="#334155"
            strokeWidth="1.9"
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
        <g transform="translate(0, -2)">
          <motion.g
            animate={reduced ? undefined : {scaleY: [1, 1, 0.15, 1, 1]}}
            transition={{duration: 4.2, repeat: Infinity, times: [0, 0.88, 0.92, 0.96, 1]}}
            style={{transformOrigin: '50% 50%'}}
          >
            <circle cx={dir * 3 - 2} cy="0" r="2" fill="#171626" />
            <circle cx={dir * 8 + 1} cy="0" r="2" fill="#171626" />
          </motion.g>
        </g>
      )}

      {/* Mouth */}
      {mood === 'excited' && (
        <path
          d={`M ${dir * 3 - 2} 5 Q ${dir * 5} 10.5 ${dir * 8 + 1} 5 Z`}
          fill="#171626"
        />
      )}
      {mood === 'happy' && (
        <path
          d={`M ${dir * 3 - 2} 5.5 Q ${dir * 5.5} 9.2 ${dir * 8.5} 5.2`}
          fill="none"
          stroke="#171626"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {(mood === 'focused' || mood === 'thoughtful') && (
        <path
          d={`M ${dir * 3 - 1} 6 Q ${dir * 5.5} 7.2 ${dir * 8} 6`}
          fill="none"
          stroke="#171626"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      )}
      {mood === 'vibing' && (
        <path
          d={`M ${dir * 2.5 - 1} 5.2 Q ${dir * 5.5} 9 ${dir * 9} 4.8`}
          fill="none"
          stroke="#171626"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}

      {/* Earphones + headband */}
      {earphones && (
        <g>
          <path
            d="M -17.5 -1 C -18.5 -20.5, 18.5 -20.5, 17.5 -1"
            fill="none"
            stroke={accentColor}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <rect
            x="-21"
            y="-5.5"
            width="6.8"
            height="12.5"
            rx="3.4"
            fill={accentColor}
            stroke="#171626"
            strokeWidth="1.8"
          />
          <rect
            x="14.2"
            y="-5.5"
            width="6.8"
            height="12.5"
            rx="3.4"
            fill={accentColor}
            stroke="#171626"
            strokeWidth="1.8"
          />
          <path
            d="M -17.5 7.5 C -19.5 19, -8.5 24, -4 31"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
});

interface PratikTorsoProps {
  accentColor?: string;
  theme?: 'dark' | 'light';
}

/**
 * Healthy, athletic rounded-capsule torso with neck and chest accent stripe.
 * Drawn anchored with hips at (0, 0) and shoulders at y = -38, head center at y = -58.
 */
export const PratikTorso = memo(function PratikTorso({
  accentColor = '#6455E8',
  theme = 'dark',
}: PratikTorsoProps) {
  const bodyFill = theme === 'dark' ? '#F8FAFC' : '#1E1D33';
  const outline = theme === 'dark' ? '#0B1020' : '#171626';

  return (
    <g>
      {/* Solid Neck connecting torso to head */}
      <line
        x1="0"
        y1="-37"
        x2="0"
        y2="-45"
        stroke={bodyFill}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      {/* Healthy Athletic Capsule Torso (broad shoulders tapering smoothly to hips) */}
      <path
        d="M -11 -35 C -11 -40, 11 -40, 11 -35 L 8.5 -2 C 8.5 3, -8.5 3, -8.5 -2 Z"
        fill={bodyFill}
        stroke={outline}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Clean athletic chest stripe / collar band */}
      <path
        d="M -8.5 -28 Q 0 -24 8.5 -28"
        fill="none"
        stroke={accentColor}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </g>
  );
});

interface PratikLimbProps {
  d: string;
  stroke?: string;
  width?: number;
  halo?: boolean;
}

/**
 * Healthy, well-proportioned stickman limb with rounded ends and subtle outline.
 */
export const PratikLimb = memo(function PratikLimb({
  d,
  stroke = '#F8FAFC',
  width = 7,
  halo = true,
}: PratikLimbProps) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {halo && (
        <path d={d} stroke="#0B1020" strokeOpacity="0.48" strokeWidth={width + 3.4} />
      )}
      <path d={d} stroke={stroke} strokeWidth={width} />
    </g>
  );
});

interface PratikNameTagProps {
  x: number;
  y: number;
  accent?: string;
  theme?: 'dark' | 'light';
}

/**
 * Clean architectural callout identifying Pratik in each showcase.
 */
export const PratikNameTag = memo(function PratikNameTag({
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
});
