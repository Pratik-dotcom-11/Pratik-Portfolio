import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {MapPin} from 'lucide-react';
import {PratikHead, PratikLimb, PratikNameTag} from './PratikStickman';

interface KolkataSpot {
  id: string;
  name: string;
  caption: string;
  x: number;
  color: string;
}

const KOLKATA_SPOTS: KolkataSpot[] = [
  {
    id: 'howrah',
    name: 'Howrah Bridge',
    caption: 'Early breeze along the Hooghly ghats under steel trusses',
    x: 148,
    color: '#38BDF8',
  },
  {
    id: 'esplanade',
    name: 'Esplanade Tramway',
    caption: 'Ringing tram bells and heritage tracks slicing through dusk',
    x: 326,
    color: '#A78BFA',
  },
  {
    id: 'college-street',
    name: 'College Street',
    caption: 'Warm lanterns over endless stacked bookstalls & coffee houses',
    x: 498,
    color: '#34D399',
  },
  {
    id: 'park-street',
    name: 'Park Street',
    caption: 'Golden streetlamps and classic yellow taxis gliding past',
    x: 662,
    color: '#FBBF24',
  },
];

export function TravellingScene() {
  const reduced = useReducedMotion();
  const [spotIdx, setSpotIdx] = useState(1);
  const [prevX, setPrevX] = useState(KOLKATA_SPOTS[1].x);
  const [isWalking, setIsWalking] = useState(false);

  const current = KOLKATA_SPOTS[spotIdx];
  const facing: 'left' | 'right' = current.x >= prevX ? 'right' : 'left';

  const selectSpot = (nextIdx: number) => {
    if (nextIdx === spotIdx) return;
    setPrevX(current.x);
    setSpotIdx(nextIdx);
    setIsWalking(true);
  };

  useEffect(() => {
    if (!isWalking) return;
    const t = window.setTimeout(() => setIsWalking(false), 950);
    return () => window.clearTimeout(t);
  }, [isWalking, spotIdx]);

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#091224] via-[#14294A] to-[#0A1628]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-sky-100/85">
        <p className="font-medium">Kolkata Street Walk · Click any stop</p>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="0 30 800 390"
          className="w-full h-full max-h-[290px] sm:max-h-[310px]"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Pratik stickman walking and travelling across Kolkata streets past Howrah Bridge, heritage tram, College Street bookstalls, and yellow Ambassador taxi"
        >
          <defs>
            <radialGradient id="kol-dusk" cx="25%" cy="56%" r="48%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#091529" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="800" height="440" fill="url(#kol-dusk)" />

          {[
            [95, 58],
            [225, 42],
            [385, 70],
            [545, 50],
            [715, 68],
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r="1.5"
              fill="#BAE6FD"
              animate={reduced ? {opacity: 0.6} : {opacity: [0.2, 0.85, 0.2]}}
              transition={{duration: 2.6 + idx * 0.4, repeat: Infinity, ease: 'easeInOut'}}
            />
          ))}

          {/* Howrah Bridge Silhouette */}
          <g stroke="#38BDF8" strokeOpacity="0.48" fill="none">
            <path d="M 10 296 L 78 214 L 106 214 L 145 256 L 210 256 L 248 214 L 274 214 L 330 296" strokeWidth="2.4" />
            <line x1="88" y1="214" x2="88" y2="306" strokeWidth="3.2" />
            <line x1="100" y1="214" x2="100" y2="306" strokeWidth="3.2" />
            <line x1="254" y1="214" x2="254" y2="306" strokeWidth="3.2" />
            <line x1="266" y1="214" x2="266" y2="306" strokeWidth="3.2" />
            <path d="M 45 296 L 88 214 L 125 296 L 160 256 L 195 296 L 230 256 L 254 214 L 295 296" strokeWidth="1.2" />
            <line x1="0" y1="296" x2="345" y2="296" stroke="#7DD3FC" strokeWidth="2.5" strokeOpacity="0.5" />
          </g>

          {/* Kolkata Heritage & Victoria Dome */}
          <g fill="#0E2038" opacity="0.9">
            <rect x="360" y="242" width="108" height="68" rx="2" />
            <rect x="480" y="226" width="96" height="84" rx="2" />
            <path d="M 620 264 Q 655 212 690 264 Z" />
            <rect x="652" y="218" width="6" height="14" />
            <rect x="605" y="264" width="102" height="46" />
          </g>

          {/* College Street Bookstall */}
          <g>
            <rect x="472" y="274" width="64" height="36" fill="#172A46" stroke="#34D399" strokeOpacity="0.45" strokeWidth="1.4" />
            <path d="M 468 274 L 540 274 L 535 285 L 473 285 Z" fill="#059669" opacity="0.85" />
            <circle cx="504" cy="291" r="14" fill="#FBBF24" opacity="0.18" />
            <circle cx="504" cy="290" r="2.6" fill="#FDE68A" />
          </g>

          {/* Streetlamps */}
          {[148, 326, 498, 662].map((lx, idx) => {
            const active = idx === spotIdx;
            return (
              <g key={lx}>
                <line x1={lx} y1="224" x2={lx} y2="320" stroke="#475569" strokeWidth="3" />
                <path d={`M ${lx} 224 Q ${lx + 10} 214 ${lx + 18} 222`} fill="none" stroke="#64748B" strokeWidth="2.4" />
                <circle cx={lx + 18} cy="225" r={active ? '28' : '16'} fill="#FBBF24" opacity={active ? '0.24' : '0.1'} />
                <circle cx={lx + 18} cy="225" r="4" fill="#FDE68A" />
              </g>
            );
          })}

          {/* Road & Tram Tracks */}
          <rect x="0" y="310" width="800" height="130" fill="#0A1628" />
          <line x1="0" y1="312" x2="800" y2="312" stroke="#334155" strokeWidth="2" />
          <rect x="0" y="312" width="800" height="38" fill="#13233C" />
          <line x1="0" y1="196" x2="800" y2="196" stroke="#94A3B8" strokeOpacity="0.28" strokeWidth="1.2" />
          <line x1="0" y1="364" x2="800" y2="364" stroke="#64748B" strokeOpacity="0.55" strokeWidth="1.8" />
          <line x1="0" y1="372" x2="800" y2="372" stroke="#64748B" strokeOpacity="0.4" strokeWidth="1.4" />

          {/* Heritage Kolkata Tram */}
          <motion.g
            animate={reduced ? {x: 320} : {x: [-140, 860]}}
            transition={{duration: 14, repeat: Infinity, ease: 'linear'}}
            opacity="0.88"
          >
            <path d="M 48 258 L 58 225 L 46 196 L 62 196" fill="none" stroke="#CBD5E1" strokeWidth="1.8" />
            <rect x="0" y="258" width="110" height="48" rx="8" fill="#0F766E" stroke="#99F6E4" strokeWidth="1.4" />
            <rect x="6" y="266" width="98" height="18" rx="3" fill="#FEF3C7" fillOpacity="0.88" />
            <line x1="30" y1="266" x2="30" y2="284" stroke="#0F766E" strokeWidth="2" />
            <line x1="55" y1="266" x2="55" y2="284" stroke="#0F766E" strokeWidth="2" />
            <line x1="80" y1="266" x2="80" y2="284" stroke="#0F766E" strokeWidth="2" />
            <circle cx="24" cy="307" r="5" fill="#1E293B" />
            <circle cx="86" cy="307" r="5" fill="#1E293B" />
          </motion.g>

          {/* Yellow Ambassador Taxi */}
          <motion.g
            animate={reduced ? {x: 560} : {x: [860, -140]}}
            transition={{duration: 10.5, repeat: Infinity, ease: 'linear'}}
          >
            <path
              d="M 10 388 L 22 372 L 64 372 L 78 388 L 94 391 L 94 405 L 4 405 L 4 392 Z"
              fill="#FACC15"
              stroke="#171626"
              strokeWidth="1.8"
            />
            <rect x="26" y="376" width="16" height="11" rx="2" fill="#1E293B" />
            <rect x="46" y="376" width="16" height="11" rx="2" fill="#1E293B" />
            <rect x="38" y="367" width="12" height="5" rx="1.5" fill="#171626" />
            <circle cx="6" cy="396" r="3" fill="#FEF9C3" />
            <circle cx="24" cy="406" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="74" cy="406" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
          </motion.g>

          {/* Clickable Waypoint Markers */}
          {KOLKATA_SPOTS.map((spot, idx) => {
            const active = idx === spotIdx;
            return (
              <g
                key={spot.id}
                onClick={() => selectSpot(idx)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Walk Pratik to ${spot.name}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectSpot(idx);
                  }
                }}
              >
                {active && !reduced && (
                  <motion.circle
                    cx={spot.x}
                    cy="334"
                    r="11"
                    fill="none"
                    stroke={spot.color}
                    strokeWidth="1.5"
                    animate={{scale: [0.8, 1.85], opacity: [0.85, 0]}}
                    transition={{duration: 1.7, repeat: Infinity, ease: 'easeOut'}}
                    style={{transformOrigin: `${spot.x}px 334px`}}
                  />
                )}
                <circle cx={spot.x} cy="334" r={active ? '8' : '6'} fill="#091529" stroke={spot.color} strokeWidth="2.2" />
                <circle cx={spot.x} cy="334" r="2.8" fill={spot.color} />
              </g>
            );
          })}

          {/* PRATIK TRAVELLING ON KOLKATA STREETS */}
          <motion.g
            initial={{x: KOLKATA_SPOTS[1].x, y: 0}}
            animate={{x: current.x, y: isWalking && !reduced ? [0, -3, 0, -3, 0] : 0}}
            transition={{
              x: {duration: reduced ? 0 : 0.92, ease: [0.22, 1, 0.36, 1]},
              y: {duration: 0.45, repeat: isWalking ? 2 : 0},
            }}
          >
            <ellipse cx="0" cy="338" rx="22" ry="5.5" fill="#040B16" opacity="0.6" />
            <PratikNameTag x={0} y={208} accent={current.color} theme="dark" />
            <rect
              x={facing === 'right' ? -15 : 5}
              y="264"
              width="12"
              height="24"
              rx="4"
              fill={current.color}
              stroke="#171626"
              strokeWidth="1.8"
            />
            <motion.g
              style={{transformOrigin: '-2px 294px'}}
              animate={isWalking && !reduced ? {rotate: [-22, 24, -22, 20, 0]} : {rotate: -8}}
              transition={{duration: 0.9, ease: 'easeInOut'}}
            >
              <PratikLimb d="M -2 294 L -6 316 L -10 335" stroke="#F8FAFC" width={5.2} />
              <path d="M -12 335 L -4 335" stroke={current.color} strokeWidth="5.4" strokeLinecap="round" />
            </motion.g>
            <motion.g
              style={{transformOrigin: '2px 294px'}}
              animate={isWalking && !reduced ? {rotate: [24, -22, 24, -20, 0]} : {rotate: 8}}
              transition={{duration: 0.9, ease: 'easeInOut'}}
            >
              <PratikLimb d="M 2 294 L 8 316 L 11 335" stroke="#F8FAFC" width={5.2} />
              <path d="M 8 335 L 17 335" stroke={current.color} strokeWidth="5.4" strokeLinecap="round" />
            </motion.g>
            <PratikLimb d="M 0 258 L 0 294" stroke="#F8FAFC" width={5.8} />
            <motion.g
              style={{transformOrigin: '-2px 264px'}}
              animate={isWalking && !reduced ? {rotate: [18, -18, 18, 0]} : {rotate: 6}}
              transition={{duration: 0.9}}
            >
              <PratikLimb d="M -2 264 L -12 280 L -10 292" stroke="#F8FAFC" width={4.6} />
            </motion.g>
            <motion.g
              style={{transformOrigin: '2px 264px'}}
              animate={isWalking && !reduced ? {rotate: [-16, 16, -10, 0]} : {rotate: -6}}
              transition={{duration: 0.9}}
            >
              <PratikLimb
                d={facing === 'right' ? 'M 2 264 L 14 276 L 20 272' : 'M -2 264 L -14 276 L -20 272'}
                stroke="#F8FAFC"
                width={4.6}
              />
              <rect
                x={facing === 'right' ? 18 : -27}
                y="266"
                width="9"
                height="7"
                rx="1.8"
                fill="#FDE68A"
                stroke="#171626"
                strokeWidth="1.2"
              />
            </motion.g>
            <PratikHead
              x={0}
              y={238}
              mood="happy"
              facing={facing}
              accentColor={current.color}
              reduced={Boolean(reduced)}
            />
          </motion.g>
        </svg>
      </div>

      {/* Bottom Interactive Kolkata Bar */}
      <div className="border-t border-white/10 bg-[#071120]/75 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{opacity: 0, y: 6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -6}}
            transition={{duration: 0.22}}
            className="text-left"
          >
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" style={{color: current.color}} aria-hidden="true" />
              <span className="font-display text-xs sm:text-sm font-semibold text-white">
                Pratik at {current.name}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-sky-100/75 leading-snug">{current.caption}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex flex-wrap gap-1.5">
          {KOLKATA_SPOTS.map((spot, idx) => (
            <button
              key={spot.id}
              type="button"
              onClick={() => selectSpot(idx)}
              className={`rounded-lg px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                idx === spotIdx
                  ? 'bg-sky-400 text-[#091529] font-semibold shadow-sm'
                  : 'bg-white/10 text-sky-100 border border-white/15 hover:border-sky-300/50'
              }`}
            >
              {spot.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
