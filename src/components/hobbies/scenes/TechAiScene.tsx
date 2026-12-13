import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {PratikHead, PratikLimb, PratikNameTag} from './PratikStickman';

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
  {x: 190, y: 112, color: '#6455E8'},
  {x: 590, y: 110, color: '#B6A7FF'},
  {x: 642, y: 224, color: '#38BDF8'},
  {x: 492, y: 92, color: '#D6336C'},
  {x: 340, y: 102, color: '#34D399'},
];

export function TechAiScene() {
  const reduced = useReducedMotion();
  const [topic, setTopic] = useState<AiTopic>('neural');
  const [isBurst, setIsBurst] = useState(false);
  const [runSeq, setRunSeq] = useState(1);
  const timerRef = useRef<number | null>(null);

  const active = TOPICS[topic];

  const triggerExperiment = (next?: AiTopic) => {
    if (next) setTopic(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsBurst(true);
    setRunSeq((s) => s + 1);
    timerRef.current = window.setTimeout(() => {
      setIsBurst(false);
    }, 1500);
  };

  useEffect(() => {
    const t = window.setTimeout(() => triggerExperiment('neural'), 400);
    return () => {
      window.clearTimeout(t);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="flex-1 flex h-full w-full min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F1024] via-[#171636] to-[#1E1938]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 text-xs text-indigo-100/85">
        <p className="font-medium">Click the laptop or pick a topic to run</p>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-1 sm:px-2">
        <svg
          viewBox="90 50 620 385"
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
            cx="455"
            cy="210"
            r="210"
            fill="url(#ai-screen-glow)"
            animate={reduced ? undefined : {scale: isBurst ? 1.15 : [0.95, 1.05, 0.95]}}
            transition={{duration: isBurst ? 0.45 : 3.6, repeat: isBurst ? 0 : Infinity}}
            style={{transformOrigin: '455px 210px'}}
          />

          <g strokeLinecap="round">
            {NODES.map((node, i) => (
              <g key={i}>
                <line
                  x1="468"
                  y1="205"
                  x2={node.x}
                  y2={node.y}
                  stroke="#B6A7FF"
                  strokeOpacity="0.24"
                  strokeWidth="1.5"
                />
                {!reduced && (
                  <motion.line
                    x1="468"
                    y1="205"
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
                  animate={
                    reduced
                      ? {scale: 1}
                      : {scale: isBurst ? [1, 1.45, 1] : [0.86, 1.15, 0.86]}
                  }
                  transition={{
                    duration: isBurst ? 0.65 : 2.2,
                    delay: i * 0.1,
                    repeat: isBurst ? 0 : Infinity,
                  }}
                  style={{transformOrigin: `${node.x}px ${node.y}px`}}
                />
              </g>
            ))}
          </g>

          <motion.g
            animate={reduced ? undefined : {rotate: 360}}
            transition={{duration: 24, repeat: Infinity, ease: 'linear'}}
            style={{transformOrigin: '468px 205px'}}
          >
            <circle
              cx="468"
              cy="205"
              r="44"
              fill="none"
              stroke="#B6A7FF"
              strokeOpacity="0.4"
              strokeWidth="1.4"
              strokeDasharray="6 6"
            />
            <polygon
              points="468,172 496,188 496,222 468,238 440,222 440,188"
              fill={active.accent}
              fillOpacity="0.22"
              stroke="#C4B5FD"
              strokeWidth="1.8"
            />
          </motion.g>
          <text
            x="468"
            y="210"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="13"
            fontWeight="700"
            style={{fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"}}
          >
            AI
          </text>

          <rect x="190" y="348" width="440" height="10" rx="5" fill="#2A2652" stroke="#6455E8" strokeOpacity="0.45" />
          <line x1="225" y1="358" x2="225" y2="412" stroke="#312E59" strokeWidth="6" strokeLinecap="round" />
          <line x1="595" y1="358" x2="595" y2="412" stroke="#312E59" strokeWidth="6" strokeLinecap="round" />

          <rect x="526" y="324" width="18" height="22" rx="3" fill="#E2E8F0" />
          <path d="M 544 328 Q 552 332 544 340" fill="none" stroke="#E2E8F0" strokeWidth="2.4" />

          <path
            d="M 225 272 L 222 336 L 268 336 M 245 336 L 245 398 M 228 398 L 264 398"
            fill="none"
            stroke="#475569"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <g>
            <path d="M 342 346 L 424 346 L 434 348 L 336 348 Z" fill="#94A3B8" />
            <path
              d="M 412 346 L 436 286 L 502 286 L 478 346 Z"
              fill="#1E1B4B"
              stroke="#C4B5FD"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <motion.g
              key={`code-${runSeq}`}
              animate={reduced ? undefined : {opacity: [0.55, 1, 0.55]}}
              transition={{duration: 1.4, repeat: Infinity}}
            >
              <line x1="444" y1="300" x2="482" y2="300" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="439" y1="311" x2="474" y2="311" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="434" y1="322" x2="468" y2="322" stroke="#F472B6" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="430" y1="333" x2="458" y2="333" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
            </motion.g>
          </g>

          <motion.g
            animate={reduced ? undefined : isBurst ? {y: [0, -3, 0]} : {y: [0, -1.5, 0]}}
            transition={{duration: isBurst ? 0.45 : 2.2, repeat: isBurst ? 0 : Infinity}}
          >
            <PratikNameTag x={266} y={208} accent={active.accent} theme="dark" />
            <PratikLimb d="M 250 326 L 298 332 L 306 394" stroke="#F8FAFC" width={5.4} />
            <PratikLimb d="M 244 330 L 288 338 L 294 396" stroke="#CBD5E1" width={5.2} />
            <path d="M 294 396 L 316 396" stroke={active.accent} strokeWidth="5.8" strokeLinecap="round" />
            <PratikLimb d="M 248 328 L 266 266" stroke="#F8FAFC" width={5.8} />
            <path d="M 258 278 L 270 280" stroke={active.accent} strokeWidth="4.8" strokeLinecap="round" />

            <motion.g
              style={{transformOrigin: '264px 274px'}}
              animate={reduced ? undefined : {rotate: isBurst ? [-6, 6, -6, 6, 0] : [0, -3, 0, -3, 0]}}
              transition={{duration: isBurst ? 0.5 : 1.1, repeat: Infinity, ease: 'easeInOut'}}
            >
              <PratikLimb d="M 264 274 L 302 316 L 348 340" stroke="#CBD5E1" width={4.8} />
            </motion.g>

            <motion.g
              style={{transformOrigin: '268px 276px'}}
              animate={reduced ? undefined : {rotate: isBurst ? [5, -6, 5, -6, 0] : [0, 3, 0, 3, 0]}}
              transition={{duration: isBurst ? 0.5 : 0.95, repeat: Infinity, ease: 'easeInOut'}}
            >
              <PratikLimb d="M 268 276 L 308 318 L 356 342" stroke="#F8FAFC" width={5} />
            </motion.g>

            <PratikHead
              x={270}
              y={246}
              mood={isBurst ? 'excited' : 'focused'}
              facing="right"
              accentColor={active.accent}
              reduced={Boolean(reduced)}
            />
          </motion.g>

          <AnimatePresence>
            {isBurst && !reduced && (
              <motion.g
                key={`aha-${runSeq}`}
                initial={{opacity: 0, y: 8, scale: 0.7}}
                animate={{opacity: 1, y: -6, scale: 1}}
                exit={{opacity: 0, y: -14}}
                transition={{duration: 0.35}}
                transform="translate(310, 214)"
              >
                <circle cx="0" cy="0" r="11" fill="#FDE68A" fillOpacity="0.22" stroke="#FDE68A" strokeWidth="1.6" />
                <path d="M 0 -5 L 0 -10 M -6 -3 L -10 -7 M 6 -3 L 10 -7" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
              </motion.g>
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
                className={`rounded-lg px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
}
