import {useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {Compass, MapPin} from 'lucide-react';

interface Waypoint {
  id: string;
  name: string;
  caption: string;
  x: number;
  y: number;
  color: string;
}

const WAYPOINTS: Waypoint[] = [
  {
    id: 'kolkata',
    name: 'Kolkata',
    caption: 'Home base · Where every journey starts',
    x: 155,
    y: 285,
    color: '#38BDF8',
  },
  {
    id: 'hills',
    name: 'Himalayan Ridges',
    caption: 'Misty peaks, mountain roads & quiet dawns',
    x: 345,
    y: 165,
    color: '#A78BFA',
  },
  {
    id: 'coast',
    name: 'Coastal Trails',
    caption: 'Salt air, open highways & endless horizons',
    x: 525,
    y: 245,
    color: '#34D399',
  },
  {
    id: 'beyond',
    name: 'Uncharted Cities',
    caption: 'New streets, architecture & local stories',
    x: 670,
    y: 138,
    color: '#FBBF24',
  },
];

export function TravellingScene() {
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(1);
  const current = WAYPOINTS[activeIndex];

  return (
    <div className="relative h-full w-full min-h-[320px] sm:min-h-[410px] overflow-hidden bg-[#091529]">
      <svg
        viewBox="0 0 800 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Interactive scenic travel map with glowing horizon, self-drawing journey path, gliding aircraft, and clickable destination waypoints"
      >
        <defs>
          <linearGradient id="tr-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071022" />
            <stop offset="52%" stopColor="#0E2744" />
            <stop offset="100%" stopColor="#123C4E" />
          </linearGradient>
          <radialGradient id="tr-horizon" cx="56%" cy="54%" r="48%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#0284C7" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#091529" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="tr-route" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        <rect width="800" height="480" fill="url(#tr-sky)" />
        <circle cx="448" cy="250" r="260" fill="url(#tr-horizon)" />

        {/* Subtle Latitude & Longitude Map Grid */}
        <g stroke="#7DD3FC" strokeOpacity="0.065" strokeWidth="1">
          {[120, 240, 360, 480, 600, 720].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="480" />
          ))}
          {[96, 192, 288, 384].map((y) => (
            <line key={y} x1="0" y1={y} x2="800" y2={y} />
          ))}
        </g>

        {/* Distant Starry Dusk Points */}
        {[
          [92, 62],
          [210, 48],
          [320, 82],
          [470, 56],
          [595, 72],
          [735, 92],
        ].map(([cx, cy], idx) => (
          <motion.circle
            key={idx}
            cx={cx}
            cy={cy}
            r="1.6"
            fill="#BAE6FD"
            animate={reduced ? {opacity: 0.65} : {opacity: [0.2, 0.9, 0.2]}}
            transition={{duration: 2.8 + idx * 0.4, repeat: Infinity, ease: 'easeInOut'}}
          />
        ))}

        {/* Slowly Rotating Compass Rose Watermark */}
        <motion.g
          animate={reduced ? undefined : {rotate: 360}}
          transition={{duration: 42, repeat: Infinity, ease: 'linear'}}
          style={{transformOrigin: '115px 108px'}}
          opacity="0.24"
        >
          <circle cx="115" cy="108" r="46" fill="none" stroke="#7DD3FC" strokeWidth="1" strokeDasharray="3 5" />
          <polygon points="115,66 121,108 115,150 109,108" fill="none" stroke="#7DD3FC" strokeWidth="1.2" />
          <polygon points="73,108 115,102 157,108 115,114" fill="none" stroke="#7DD3FC" strokeWidth="1.2" />
        </motion.g>

        {/* Layered Horizon Mountain Ranges */}
        <path
          d="M0 340 L110 278 L215 318 L345 245 L465 310 L585 262 L710 308 L800 268 L800 480 L0 480 Z"
          fill="#0C2138"
          opacity="0.88"
        />
        <path
          d="M0 375 Q175 330 375 368 T800 342 L800 480 L0 480 Z"
          fill="#071628"
        />

        {/* Self-Drawing Expedition Route Arc */}
        <motion.path
          d="M155 285 Q245 170 345 165 T525 245 T670 138"
          fill="none"
          stroke="url(#tr-route)"
          strokeWidth="2.5"
          strokeDasharray="7 7"
          strokeLinecap="round"
          initial={{pathLength: 0}}
          animate={{pathLength: 1}}
          transition={{duration: 1.45, ease: [0.16, 1, 0.3, 1]}}
        />

        {/* Animated Gliding Paper Plane / Aircraft Silhouette */}
        {!reduced && (
          <motion.g
            animate={{
              x: [155, 345, 525, 670],
              y: [285, 165, 245, 138],
              rotate: [-24, 14, -20, -18],
            }}
            transition={{
              duration: 6.4,
              repeat: Infinity,
              repeatDelay: 0.6,
              ease: 'easeInOut',
            }}
          >
            <polygon
              points="16,0 -10,-8 -5,0 -10,8"
              fill="#FFFFFF"
              stroke="#38BDF8"
              strokeWidth="1.2"
            />
          </motion.g>
        )}

        {/* Clickable Waypoint Markers */}
        {WAYPOINTS.map((wp, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <g
              key={wp.id}
              onClick={() => setActiveIndex(idx)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Select travel stop ${wp.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveIndex(idx);
                }
              }}
            >
              {isSelected && !reduced && (
                <motion.circle
                  cx={wp.x}
                  cy={wp.y}
                  r="14"
                  fill="none"
                  stroke={wp.color}
                  strokeWidth="1.6"
                  animate={{scale: [0.8, 1.9], opacity: [0.85, 0]}}
                  transition={{duration: 1.8, repeat: Infinity, ease: 'easeOut'}}
                  style={{transformOrigin: `${wp.x}px ${wp.y}px`}}
                />
              )}
              <circle
                cx={wp.x}
                cy={wp.y}
                r={isSelected ? '11' : '8'}
                fill="#091529"
                stroke={wp.color}
                strokeWidth={isSelected ? '2.6' : '1.8'}
              />
              <circle cx={wp.x} cy={wp.y} r="3.6" fill={wp.color} />
              <text
                x={wp.x}
                y={wp.y - 16}
                textAnchor="middle"
                fill={isSelected ? '#FFFFFF' : '#BAE6FD'}
                fontSize="12"
                fontWeight={isSelected ? '600' : '500'}
                style={{fontFamily: 'system-ui, sans-serif', letterSpacing: '0.02em'}}
              >
                {wp.name}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Interactive Destination Card Overlay */}
      <div className="relative z-10 flex h-full min-h-[320px] sm:min-h-[410px] flex-col justify-between p-4 sm:p-5 pointer-events-none">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-[#091529]/88 px-3 py-1 text-[11px] font-medium text-sky-200">
            <Compass className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>Tap a waypoint on the route</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.24}}
              className="pointer-events-auto rounded-2xl border border-white/15 bg-[#091529]/88 px-4 py-3 text-left max-w-xs"
            >
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0" style={{color: current.color}} aria-hidden="true" />
                <span className="font-display text-sm font-semibold text-white">
                  {current.name}
                </span>
              </div>
              <p className="mt-1 text-xs text-sky-100/80 leading-relaxed">{current.caption}</p>
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-auto flex flex-wrap gap-1.5">
            {WAYPOINTS.map((wp, idx) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-sky-400 text-[#091529] font-semibold shadow-sm'
                    : 'bg-[#091529]/75 text-sky-100/85 border border-white/15 hover:border-sky-300/50'
                }`}
              >
                {wp.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
