import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  PratikHead,
  PratikJoint,
  PratikLimb,
  PratikNameTag,
  PratikTorso,
} from './PratikStickman';

type AiTopic = 'neural' | 'prompt' | 'build';

interface TopicSpec {
  id: AiTopic;
  label: string;
  caption: string;
  accent: string;
}

const TOPICS: Record<AiTopic, TopicSpec> = {
  neural: {
    id: 'neural',
    label: 'Neural Nets',
    caption: 'Exploring layers, embeddings, and live model intuition',
    accent: '#6455E8',
  },
  prompt: {
    id: 'prompt',
    label: 'AI Workflows',
    caption: 'Prototyping multimodal agents and structured tool flows',
    accent: '#38BDF8',
  },
  build: {
    id: 'build',
    label: 'Code & UI',
    caption: 'Shipping interactive web apps powered by TypeScript & AI',
    accent: '#D6336C',
  },
};

const NODES = [
  {x: 190, y: 82, color: '#6455E8'},
  {x: 615, y: 80, color: '#B6A7FF'},
  {x: 668, y: 196, color: '#38BDF8'},
  {x: 506, y: 60, color: '#D6336C'},
  {x: 345, y: 74, color: '#34D399'},
];

export const TechAiScene = memo(function TechAiScene({
  paused = false,
}: {
  paused?: boolean;
}) {
  const reduced = useReducedMotion();
  const pauseAnim = Boolean(reduced) || paused;
  const [topic, setTopic] = useState<AiTopic>('neural');
  const [isBurst, setIsBurst] = useState(false);
  const [runSeq, setRunSeq] = useState(1);
  const timerRef = useRef<number | null>(null);

  const active = TOPICS[topic];

  const triggerExperiment = useCallback((next?: AiTopic) => {
    if (next) setTopic(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsBurst(true);
    setRunSeq((s) => s + 1);
    timerRef.current = window.setTimeout(() => {
      setIsBurst(false);
    }, 1500);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => triggerExperiment('neural'), 400);
    return () => {
      window.clearTimeout(t);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [triggerExperiment]);

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F1024] via-[#171636] to-[#1E1938]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-indigo-100/85">
        <p className="font-medium">Click the laptop or pick a topic to run</p>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="0 0 800 420"
          className="w-full h-full max-h-[290px] sm:max-h-[310px] cursor-pointer"
          preserveAspectRatio="xMidYMid meet"
          onClick={() => triggerExperiment()}
          role="img"
          aria-label="Pratik stickman seated at a desk learning AI and coding on a glowing laptop connected to animated neural nodes"
        >
          <defs>
            <radialGradient id="ai-screen-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={active.accent} stopOpacity="0.45" />
              <stop offset="60%" stopColor="#6455E8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0F1024" stopOpacity="0" />
            </radialGradient>
          </defs>

          <motion.circle
            cx="475"
            cy="190"
            r="210"
            fill="url(#ai-screen-glow)"
            animate={pauseAnim ? {scale: 1} : {scale: isBurst ? 1.15 : [0.95, 1.05, 0.95]}}
            transition={
              pauseAnim ? {duration: 0.2} : {duration: isBurst ? 0.45 : 3.6, repeat: isBurst ? 0 : Infinity}
            }
            style={{transformOrigin: '50% 50%'}}
          />

          {/* Neural Lattice */}
          <g strokeLinecap="round">
            {NODES.map((node, i) => (
              <g key={i}>
                <line x1="485" y1="176" x2={node.x} y2={node.y} stroke="#B6A7FF" strokeOpacity="0.24" strokeWidth="1.5" />
                {!pauseAnim && (
                  <motion.line
                    x1="485"
                    y1="176"
                    x2={node.x}
                    y2={node.y}
                    stroke={isBurst ? active.accent : node.color}
                    strokeWidth={isBurst ? '2.4' : '1.8'}
                    strokeDasharray="10 34"
                    animate={{strokeDashoffset: [44, 0]}}
                    transition={{
                      duration: isBurst ? 0.75 : 1.8 + (i % 3) * 0.4,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                )}
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="6.5"
                  fill={isBurst ? active.accent : node.color}
                  animate={pauseAnim ? {scale: 1} : {scale: isBurst ? [1, 1.45, 1] : [0.86, 1.15, 0.86]}}
                  transition={
                    pauseAnim
                      ? {duration: 0.2}
                      : {duration: isBurst ? 0.65 : 2.2, delay: i * 0.1, repeat: isBurst ? 0 : Infinity}
                  }
                  style={{transformOrigin: '50% 50%'}}
                />
              </g>
            ))}
          </g>

          {/* AI Hexagon Core */}
          <motion.g
            animate={pauseAnim ? undefined : {rotate: 360}}
            transition={pauseAnim ? {duration: 0.2} : {duration: 24, repeat: Infinity, ease: 'linear'}}
            style={{transformOrigin: '50% 50%'}}
          >
            <circle cx="485" cy="176" r="44" fill="none" stroke="#B6A7FF" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="6 6" />
            <polygon points="485,143 513,159 513,193 485,209 457,193 457,159" fill={active.accent} fillOpacity="0.22" stroke="#C4B5FD" strokeWidth="1.8" />
          </motion.g>
          <text
            x="485"
            y="181"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="13"
            fontWeight="700"
            style={{fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"}}
          >
            AI
          </text>

          {/* Desk */}
          <rect x="175" y="330" width="465" height="10" rx="5" fill="#2A2652" stroke="#6455E8" strokeOpacity="0.45" />
          <line x1="215" y1="340" x2="215" y2="394" stroke="#312E59" strokeWidth="6" strokeLinecap="round" />
          <line x1="605" y1="340" x2="605" y2="394" stroke="#312E59" strokeWidth="6" strokeLinecap="round" />

          {/* Coffee Mug */}
          <rect x="546" y="306" width="18" height="22" rx="3" fill="#E2E8F0" />
          <path d="M 564 310 Q 572 314 564 322" fill="none" stroke="#E2E8F0" strokeWidth="2.4" />

          {/* Ergonomic Chair */}
          <path
            d="M 222 252 L 218 320 L 270 320 M 244 320 L 244 384 M 224 384 L 266 384"
            fill="none"
            stroke="#475569"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Open Glowing Laptop */}
          <g>
            <path d="M 342 328 L 424 328 L 434 330 L 336 330 Z" fill="#94A3B8" />
            <path
              d="M 412 328 L 436 268 L 502 268 L 478 328 Z"
              fill="#1E1B4B"
              stroke="#C4B5FD"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <motion.g
              key={`code-${runSeq}`}
              animate={pauseAnim ? {opacity: 0.85} : {opacity: [0.55, 1, 0.55]}}
              transition={pauseAnim ? {duration: 0.2} : {duration: 1.4, repeat: Infinity}}
            >
              <line x1="444" y1="282" x2="482" y2="282" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="439" y1="293" x2="474" y2="293" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="434" y1="304" x2="468" y2="304" stroke="#F472B6" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="430" y1="315" x2="458" y2="315" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
            </motion.g>
          </g>

          {/* PRATIK SITTING & TYPING ON LAPTOP (Hip anchored at 254, 312) */}
          <g transform="translate(254, 312)">
            <PratikNameTag x={12} y={-92} accent={active.accent} theme="dark" />

            {/* Seated Legs */}
            <PratikLimb d="M 2 0 L 46 6 L 54 68" stroke="#F8FAFC" width={7} />
            <PratikLimb d="M -4 4 L 38 12 L 44 70" stroke="#CBD5E1" width={6.6} />
            <path d="M 42 70 L 64 70" stroke={active.accent} strokeWidth="6.4" strokeLinecap="round" />

            {/* Leaning Torso + Locked Typing Arms + Head */}
            <PratikJoint x={0} y={0} angle={14} reduced={pauseAnim}>
              <PratikTorso accentColor={active.accent} theme="dark" />

              {/* Left Typing Arm locked to shoulder (-6, -32) */}
              <PratikJoint
                x={-6}
                y={-32}
                angle={isBurst ? [-4, 3, -4, 3, 0] : [0, -2.5, 0]}
                transition={{duration: isBurst ? 0.5 : 1.1, repeat: Infinity, ease: 'easeInOut'}}
                reduced={pauseAnim}
              >
                <PratikLimb d="M 0 0 L 38 22 L 82 28" stroke="#CBD5E1" width={6} />
                <circle cx="84" cy="28" r="3.4" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.5" />
              </PratikJoint>

              {/* Right Typing Arm locked to shoulder (6, -32) */}
              <PratikJoint
                x={6}
                y={-32}
                angle={isBurst ? [3, -4, 3, -4, 0] : [0, 2.5, 0]}
                transition={{duration: isBurst ? 0.5 : 0.95, repeat: Infinity, ease: 'easeInOut'}}
                reduced={pauseAnim}
              >
                <PratikLimb d="M 0 0 L 40 24 L 88 28" stroke="#F8FAFC" width={6.2} />
                <circle cx="90" cy="28" r="3.4" fill="#FFFDF9" stroke="#0B1020" strokeWidth="1.5" />
              </PratikJoint>

              <PratikHead
                x={2}
                y={-58}
                mood={isBurst ? 'excited' : 'focused'}
                facing="right"
                accentColor={active.accent}
                reduced={pauseAnim}
              />
            </PratikJoint>
          </g>

          <AnimatePresence>
            {isBurst && !reduced && (
              <g transform="translate(306, 204)">
                <motion.g
                  key={`aha-${runSeq}`}
                  initial={{opacity: 0, y: 8, scale: 0.7}}
                  animate={{opacity: 1, y: -6, scale: 1}}
                  exit={{opacity: 0, y: -14}}
                  transition={{duration: 0.35}}
                >
                  <circle cx="0" cy="0" r="11" fill="#FDE68A" fillOpacity="0.22" stroke="#FDE68A" strokeWidth="1.6" />
                  <path d="M 0 -5 L 0 -10 M -6 -3 L -10 -7 M 6 -3 L 10 -7" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
                </motion.g>
              </g>
            )}
          </AnimatePresence>
        </svg>
      </div>

      <div className="border-t border-white/10 bg-[#0B0C1C]/70 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="text-left">
          <p className="font-display text-xs sm:text-sm font-semibold text-white">
            {isBurst ? 'Experiment Active · Model Synced' : `Pratik · ${active.label}`}
          </p>
          <p className="text-[11px] text-indigo-100/75 leading-snug">{active.caption}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(TOPICS) as AiTopic[]).map((key) => {
            const item = TOPICS[key];
            const selected = topic === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => triggerExperiment(key)}
                className={`rounded-lg px-3 py-2 lg:px-2.5 lg:py-1.5 min-h-[44px] lg:min-h-[36px] text-[11px] font-medium active:scale-95 transition-[transform,border-color,background-color] cursor-pointer whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#6455E8] text-white font-semibold shadow-sm'
                    : 'bg-white/10 text-indigo-100 border border-white/15 hover:border-indigo-300/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});
