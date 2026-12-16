import {useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {MaskHeading} from '../ui/MotionPrimitives';
import {EASE_EDITORIAL, fadeUp, scaleReveal, VIEWPORT_ONCE} from '../../lib/motion';
import {StickmanRunCanvas, type StickmanRunHandle} from './StickmanRunCanvas';
import {gameSounds} from './soundEffects';
import type {GameState} from './types';

const BEST_SCORE_STORAGE_KEY = 'pratik_stickman_run_best_v1';

function getInitialBestScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

const ENCOURAGING_MESSAGES = [
  'Sharp reflexes — one more run will beat that record.',
  'Good rhythm! Time your jump slightly earlier on double barriers.',
  'Great distance — Pratik kept pace as the speed climbed.',
  'Solid run! Tap Play Again to push past your best distance.',
];

const STATUS_LABELS: Record<GameState, string> = {
  READY: 'Ready',
  RUNNING: 'Running',
  PAUSED: 'Paused',
  GAME_OVER: 'Game Over',
  RESTARTING: 'Restarting',
};

export function StickmanRunSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gameHandleRef = useRef<StickmanRunHandle | null>(null);
  const scoreDisplayRef = useRef<HTMLSpanElement | null>(null);
  const bestDisplayRef = useRef<HTMLSpanElement | null>(null);
  const speedDisplayRef = useRef<HTMLSpanElement | null>(null);
  const milestoneTimerRef = useRef<number | null>(null);

  const [gameState, setGameState] = useState<GameState>('READY');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => getInitialBestScore());
  const [isNewBest, setIsNewBest] = useState(false);
  const [milestoneFlash, setMilestoneFlash] = useState(false);

  const bestAtRunStartRef = useRef<number>(bestScore);
  const lastHudValuesRef = useRef({score: 0, best: bestScore});

  const handleStateChange = useCallback((next: GameState) => {
    if (next === 'RUNNING') {
      setIsNewBest(false);
    }
    if (next === 'GAME_OVER') {
      const runFinal = lastHudValuesRef.current.score;
      const runBest = lastHudValuesRef.current.best;
      setFinalScore(runFinal);
      setBestScore(runBest);
      setIsNewBest(runFinal > 0 && runFinal >= runBest && runFinal > bestAtRunStartRef.current);
    }
    setGameState(next);
  }, []);

  const handleHudUpdate = useCallback(
    (score: number, best: number, speedMult: number, milestoneTriggered: boolean) => {
      lastHudValuesRef.current = {score, best};
      if (scoreDisplayRef.current) {
        scoreDisplayRef.current.textContent = String(score).padStart(4, '0');
      }
      if (bestDisplayRef.current) {
        bestDisplayRef.current.textContent = String(best).padStart(4, '0');
      }
      if (speedDisplayRef.current) {
        speedDisplayRef.current.textContent = `${speedMult.toFixed(1)}x`;
      }
      if (milestoneTriggered) {
        setMilestoneFlash(true);
        if (milestoneTimerRef.current !== null) {
          window.clearTimeout(milestoneTimerRef.current);
        }
        milestoneTimerRef.current = window.setTimeout(() => {
          setMilestoneFlash(false);
          milestoneTimerRef.current = null;
        }, 700);
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      if (milestoneTimerRef.current !== null) {
        window.clearTimeout(milestoneTimerRef.current);
      }
    };
  }, []);

  const handleStart = useCallback(() => {
    bestAtRunStartRef.current = lastHudValuesRef.current.best;
    gameHandleRef.current?.start();
  }, []);

  const handleRestart = useCallback(() => {
    bestAtRunStartRef.current = lastHudValuesRef.current.best;
    gameHandleRef.current?.restart();
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    gameSounds.setEnabled(next);
    if (next) {
      gameSounds.unlock();
      gameSounds.playClick();
    }
  };

  // Global keyboard handler scoped strictly to active game / focused game container
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const sectionEl = sectionRef.current;
      const activeEl = document.activeElement;
      const gameHasFocus = Boolean(sectionEl && activeEl && sectionEl.contains(activeEl));

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        // Prevent browser scroll ONLY when actively playing or game viewport has focus
        if (gameState === 'RUNNING') {
          e.preventDefault();
          if (!e.repeat) {
            gameHandleRef.current?.jump();
          }
          return;
        }
        if (gameHasFocus && (gameState === 'READY' || gameState === 'GAME_OVER')) {
          if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            e.preventDefault();
          }
        }
        return;
      }

      if (e.code === 'Escape') {
        if (gameState === 'RUNNING' || gameState === 'PAUSED') {
          e.preventDefault();
          gameHandleRef.current?.togglePause();
        }
        return;
      }

      if (e.code === 'Enter' && gameHasFocus) {
        if (gameState === 'READY') {
          e.preventDefault();
          handleStart();
        } else if (gameState === 'GAME_OVER') {
          e.preventDefault();
          handleRestart();
        } else if (gameState === 'PAUSED') {
          e.preventDefault();
          gameHandleRef.current?.togglePause();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        gameHandleRef.current?.releaseJump();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [gameState, handleRestart, handleStart]);

  const encouragement =
    ENCOURAGING_MESSAGES[finalScore % ENCOURAGING_MESSAGES.length];

  return (
    <section
      ref={sectionRef}
      id="stickman-run"
      aria-label="Pratik's Stickman Run interactive endless runner game"
      className="relative py-16 sm:py-24 lg:py-28 border-t border-[#E7E9F1] bg-[#F7F8FC] overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Editorial Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6455E8] mb-2"
            >
              Interactive Mini-Game
            </motion.p>
            <MaskHeading delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#15172C] leading-[1.08]">
                Take a Break.{' '}
                <em className="font-serif italic font-medium gradient-text-editorial pr-1">
                  Let&apos;s Play.
                </em>
              </h2>
            </MaskHeading>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-3 text-sm sm:text-base text-[#64748B] leading-[1.65]"
            >
              A little game featuring my stickman. How far can you go?
            </motion.p>
          </div>
        </div>
      </div>

      {/* Wide Game Stage Frame */}
      <div className="mx-auto max-w-[1480px] px-3 sm:px-5 lg:px-8 mt-8 sm:mt-10">
        <motion.div
          variants={scaleReveal}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="rounded-3xl border border-[#E7E9F1] bg-white shadow-card-editorial overflow-hidden"
        >
          {/* Full-Bleed Interactive 2D Canvas Viewport + In-Screen HUD & State Overlays */}
          <div className="relative w-full overflow-hidden bg-white">
            <StickmanRunCanvas
              ref={gameHandleRef}
              gameState={gameState}
              onStateChange={handleStateChange}
              onHudUpdate={handleHudUpdate}
              bestScoreStorageKey={BEST_SCORE_STORAGE_KEY}
              initialBestScore={bestScore}
            />

            {/* In-Screen Floating HUD Bar (Header · Telemetry · Controls) */}
            <div className="absolute top-2.5 inset-x-2.5 sm:top-3.5 sm:inset-x-4 lg:inset-x-5 z-20 rounded-2xl border border-[#E7E9F1]/90 bg-white/82 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(21,23,44,0.12)] px-3.5 py-2 sm:px-4 sm:py-2.5 lg:px-5">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 lg:gap-4">
                <div className="flex items-center flex-wrap lg:flex-nowrap gap-x-2.5 gap-y-0.5 min-w-0">
                  <h3 className="font-display text-sm sm:text-base lg:text-[17px] font-semibold tracking-tight text-[#15172C] whitespace-nowrap">
                    Pratik&apos;s Stickman Run
                  </h3>
                  <span aria-hidden="true" className="text-[#CBD5E1] hidden sm:inline lg:hidden xl:inline">
                    ·
                  </span>
                  <span className="text-xs lg:text-[13px] text-[#64748B] hidden sm:inline lg:hidden xl:inline whitespace-nowrap">
                    How far can you run?
                  </span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    ·
                  </span>
                  <span
                    data-testid="game-status-label"
                    className={`text-xs font-semibold whitespace-nowrap ${
                      gameState === 'RUNNING'
                        ? 'text-[#3478F6]'
                        : gameState === 'GAME_OVER'
                          ? 'text-[#D6336C]'
                          : 'text-[#6455E8]'
                    }`}
                  >
                    {STATUS_LABELS[gameState]}
                  </span>
                </div>

                {/* Scoreboard & Tactile Utility Controls */}
                <div className="flex items-center justify-between lg:justify-end gap-2.5 sm:gap-4 lg:gap-5 shrink-0">
                  <div className="flex items-center gap-2.5 sm:gap-3.5 lg:gap-4 text-xs sm:text-sm whitespace-nowrap">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[#64748B] font-medium">Score</span>
                      <span
                        ref={scoreDisplayRef}
                        data-testid="game-score"
                        className={`font-mono text-sm sm:text-[15px] font-semibold tabular-nums transition-colors duration-200 ${
                          milestoneFlash ? 'text-[#6455E8]' : 'text-[#15172C]'
                        }`}
                      >
                        0000
                      </span>
                    </div>

                    <span aria-hidden="true" className="text-[#CBD5E1]">
                      /
                    </span>

                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[#64748B] font-medium">Best</span>
                      <span
                        ref={bestDisplayRef}
                        data-testid="game-best-score"
                        className="font-mono text-sm sm:text-[15px] font-semibold tabular-nums text-[#6455E8]"
                      >
                        {String(bestScore).padStart(4, '0')}
                      </span>
                    </div>

                    <span aria-hidden="true" className="hidden sm:inline text-[#CBD5E1]">
                      /
                    </span>

                    <div className="hidden sm:flex items-baseline gap-1.5">
                      <span className="text-[#64748B] font-medium">Pace</span>
                      <span
                        ref={speedDisplayRef}
                        className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#3478F6]"
                      >
                        1.0x
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={handleToggleSound}
                      aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                      aria-pressed={soundEnabled}
                      className="inline-flex h-11 min-w-[44px] lg:h-9 lg:min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#E7E9F1] bg-white/95 px-2.5 lg:px-3 text-xs font-medium text-[#15172C] hover:border-[#6455E8]/45 hover:bg-white active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                    >
                      {soundEnabled ? (
                        <Volume2 className="h-4 w-4 text-[#6455E8]" aria-hidden="true" />
                      ) : (
                        <VolumeX className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => gameHandleRef.current?.togglePause()}
                      disabled={gameState !== 'RUNNING' && gameState !== 'PAUSED'}
                      aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
                      className="inline-flex h-11 min-w-[44px] lg:h-9 lg:min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#E7E9F1] bg-white/95 px-2.5 lg:px-3 text-xs font-medium text-[#15172C] hover:border-[#6455E8]/45 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                    >
                      {gameState === 'PAUSED' ? (
                        <>
                          <Play className="h-4 w-4 text-[#6455E8]" aria-hidden="true" />
                          <span className="hidden sm:inline">Resume</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-4 w-4 text-[#15172C]" aria-hidden="true" />
                          <span className="hidden sm:inline">Pause</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleRestart}
                      disabled={gameState === 'READY'}
                      aria-label="Restart run"
                      className="inline-flex h-11 min-w-[44px] lg:h-9 lg:min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#E7E9F1] bg-white/95 px-2.5 lg:px-3 text-xs font-medium text-[#15172C] hover:border-[#6455E8]/45 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                    >
                      <RotateCcw className="h-4 w-4 text-[#3478F6]" aria-hidden="true" />
                      <span className="hidden sm:inline">Restart</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Milestone Toast inside Viewport (non-blocking, below floating HUD) */}
            <AnimatePresence>
              {milestoneFlash && gameState === 'RUNNING' && (
                <motion.div
                  initial={{opacity: 0, y: -8, scale: 0.96}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  exit={{opacity: 0, y: -6}}
                  transition={{duration: 0.2, ease: EASE_EDITORIAL}}
                  className="pointer-events-none absolute top-28 sm:top-24 lg:top-20 left-1/2 -translate-x-1/2 z-10 rounded-xl border border-[#B6A7FF]/60 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#6455E8] shadow-sm"
                >
                  Milestone Reached
                </motion.div>
              )}
            </AnimatePresence>

            {/* READY / PAUSED / GAME OVER Overlays */}
            <AnimatePresence>
              {gameState === 'READY' && (
                <motion.div
                  key="ready-overlay"
                  initial={{opacity: 0}}
                  animate={{opacity: 1}}
                  exit={{opacity: 0}}
                  transition={{duration: 0.2}}
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F7F8FC]/74 backdrop-blur-[2px] px-4 pb-4 pt-24 sm:px-6 sm:pb-6 sm:pt-24 lg:pt-14 text-center"
                >
                  <motion.div
                    initial={{opacity: 0, y: 10, scale: 0.97}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    exit={{opacity: 0, y: -8, scale: 0.97}}
                    transition={{duration: 0.24, ease: EASE_EDITORIAL}}
                    className="max-w-md rounded-2xl border border-[#E7E9F1] bg-white/95 px-4 py-3.5 sm:px-7 sm:py-6 shadow-card-editorial"
                  >
                    <h4 className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-[#15172C]">
                      Ready to Run?
                    </h4>
                    <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-[#64748B]">
                      Help Pratik&apos;s stickman survive as long as possible!
                    </p>

                    <div className="mt-3 sm:mt-4 flex justify-center">
                      <button
                        type="button"
                        onClick={handleStart}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 active:scale-[0.97] px-5 sm:px-6 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white shadow-[0_10px_24px_-6px_rgba(100,85,232,0.42)] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                      >
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        <span>Play Game</span>
                      </button>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E7E9F1] hidden sm:flex flex-row items-center justify-center gap-3 text-xs text-[#64748B]">
                      <span>Desktop: Space / ↑ / W to jump</span>
                      <span aria-hidden="true">·</span>
                      <span>Mobile: Tap screen or Jump button</span>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* PAUSED Overlay */}
              {gameState === 'PAUSED' && (
                <motion.div
                  key="paused-overlay"
                  initial={{opacity: 0}}
                  animate={{opacity: 1}}
                  exit={{opacity: 0}}
                  transition={{duration: 0.18}}
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#15172C]/28 backdrop-blur-[2px] px-4 pb-4 pt-24 sm:pt-24 lg:pt-14 text-center"
                >
                  <motion.div
                    initial={{opacity: 0, scale: 0.96}}
                    animate={{opacity: 1, scale: 1}}
                    exit={{opacity: 0, scale: 0.96}}
                    transition={{duration: 0.18, ease: EASE_EDITORIAL}}
                    className="rounded-2xl border border-[#E7E9F1] bg-white px-6 py-5 shadow-card-editorial max-w-sm w-full"
                  >
                    <h4 className="font-display text-xl font-semibold text-[#15172C]">
                      Game Paused
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                      Take a breather whenever you need.
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => gameHandleRef.current?.togglePause()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 active:scale-[0.97] px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        <span>Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRestart}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E9F1] bg-[#F7F8FC] hover:border-[#6455E8]/45 hover:bg-white active:scale-[0.97] px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium text-[#15172C] transition-all cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-4 w-4 text-[#3478F6]" aria-hidden="true" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* GAME OVER Overlay */}
              {gameState === 'GAME_OVER' && (
                <motion.div
                  key="gameover-overlay"
                  initial={{opacity: 0}}
                  animate={{opacity: 1}}
                  exit={{opacity: 0}}
                  transition={{duration: 0.2}}
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#15172C]/34 backdrop-blur-[2px] px-4 pb-4 pt-24 sm:pt-24 lg:pt-14 text-center"
                >
                  <motion.div
                    initial={{opacity: 0, y: 12, scale: 0.96}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    exit={{opacity: 0, scale: 0.96}}
                    transition={{duration: 0.22, ease: EASE_EDITORIAL}}
                    className="max-w-md w-full rounded-2xl border border-[#E7E9F1] bg-white px-4 py-3.5 sm:px-7 sm:py-6 shadow-card-editorial"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6336C]">
                      Game Over
                    </p>
                    <h4 className="mt-0.5 sm:mt-1 font-display text-lg sm:text-2xl font-semibold text-[#15172C]">
                      {isNewBest ? 'New Best Run!' : 'Nice Run!'}
                    </h4>
                    <p className="mt-0.5 sm:mt-1 hidden sm:block text-sm text-[#64748B]">
                      {encouragement}
                    </p>

                    <div className="mt-2.5 sm:mt-4 flex items-center justify-center gap-6 border-y border-[#E7E9F1] py-2 sm:py-3">
                      <div>
                        <span className="block text-[11px] font-medium text-[#64748B]">
                          Final Score
                        </span>
                        <span className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-[#15172C]">
                          {String(finalScore).padStart(4, '0')}
                        </span>
                      </div>
                      <span aria-hidden="true" className="h-7 sm:h-8 w-px bg-[#E7E9F1]" />
                      <div>
                        <span className="block text-[11px] font-medium text-[#64748B]">
                          Best Score
                        </span>
                        <span className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-[#6455E8]">
                          {String(bestScore).padStart(4, '0')}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 sm:mt-4 flex justify-center">
                      <button
                        type="button"
                        onClick={handleRestart}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] hover:brightness-105 active:scale-[0.97] px-5 sm:px-6 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white shadow-[0_10px_24px_-6px_rgba(100,85,232,0.42)] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Play Again</span>
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Responsive Action / Instruction Footer Bar */}
          <div className="border-t border-[#E7E9F1] bg-white px-4 py-3 sm:px-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Dedicated Mobile / Tablet Thumb Jump Button (visible < lg, active during play) */}
            <div className="flex lg:hidden items-center gap-2.5">
              {gameState === 'READY' ? (
                <button
                  type="button"
                  onClick={handleStart}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] active:scale-[0.98] px-5 py-3 min-h-[50px] text-sm font-semibold text-white shadow-sm cursor-pointer touch-manipulation"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Play Game</span>
                </button>
              ) : gameState === 'GAME_OVER' ? (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] active:scale-[0.98] px-5 py-3 min-h-[50px] text-sm font-semibold text-white shadow-sm cursor-pointer touch-manipulation"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Play Again</span>
                </button>
              ) : (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    if (gameState === 'PAUSED') {
                      gameHandleRef.current?.togglePause();
                    } else {
                      gameHandleRef.current?.jump();
                    }
                  }}
                  onPointerUp={() => gameHandleRef.current?.releaseJump()}
                  onPointerCancel={() => gameHandleRef.current?.releaseJump()}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#3478F6] active:scale-[0.97] px-5 py-3 min-h-[52px] text-sm font-semibold text-white shadow-[0_10px_22px_-6px_rgba(100,85,232,0.38)] cursor-pointer select-none touch-manipulation"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  <span>{gameState === 'PAUSED' ? 'Resume Run' : 'Tap to Jump'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between w-full text-xs text-[#64748B] gap-2">
              <span className="hidden lg:inline">
                Controls: Space / Arrow Up / W to jump · Esc to pause · Enter to start or restart
              </span>
              <span className="lg:hidden pr-24">
                Tap canvas or button to jump · Best score saved
              </span>
              <span className="hidden sm:inline">
                Best score is saved locally in your browser
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
