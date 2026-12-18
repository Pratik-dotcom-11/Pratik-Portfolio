import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import {useReducedMotion} from 'motion/react';
import {drawPratikStickman} from './stickmanRenderer';
import {drawGameWorld, PALETTE} from './worldRenderer';
import {gameSounds} from './soundEffects';
import type {
  AmbientMote,
  Cloud,
  GameState,
  MilestoneMarker,
  Obstacle,
  ObstacleKind,
  Particle,
  PlayerState,
} from './types';

export interface StickmanRunHandle {
  start: () => void;
  jump: () => void;
  releaseJump: () => void;
  togglePause: () => void;
  pause: () => void;
  restart: () => void;
  focusCanvas: () => void;
}

interface StickmanRunCanvasProps {
  gameState: GameState;
  onStateChange: (next: GameState) => void;
  onHudUpdate: (score: number, bestScore: number, speedMult: number, milestoneFlash: boolean) => void;
  bestScoreStorageKey: string;
  initialBestScore: number;
}

function readStoredBest(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredBest(key: string, value: number) {
  try {
    window.localStorage.setItem(key, String(Math.floor(value)));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export const StickmanRunCanvas = forwardRef<StickmanRunHandle, StickmanRunCanvasProps>(
  function StickmanRunCanvas(
    {gameState, onStateChange, onHudUpdate, bestScoreStorageKey, initialBestScore},
    ref
  ) {
    const prefersReducedMotion = Boolean(useReducedMotion());
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const gameStateRef = useRef<GameState>(gameState);
    gameStateRef.current = gameState;

    const onStateChangeRef = useRef(onStateChange);
    onStateChangeRef.current = onStateChange;

    const onHudUpdateRef = useRef(onHudUpdate);
    onHudUpdateRef.current = onHudUpdate;

    const reducedMotionRef = useRef(prefersReducedMotion);
    reducedMotionRef.current = prefersReducedMotion;

    // Viewport geometry metrics
    const metricsRef = useRef({
      width: 960,
      height: 360,
      dpr: 1,
      scale: 1,
      groundY: 304,
      isCompact: false,
    });
    const isInViewRef = useRef(false);
    const drawFrameRef = useRef<(() => void) | null>(null);
    const ensureLoopRef = useRef<(() => void) | null>(null);

    // Mutable simulation state (strictly outside React state for locked 60fps rAF)
    const simRef = useRef({
      score: 0,
      bestScore: initialBestScore,
      lastReportedScore: -1,
      lastMilestoneHundred: 0,
      worldScroll: 0,
      timeSec: 0,
      nextObstacleDist: 420,
      obstacleIdSeq: 1,
      restartTimerId: null as number | null,
      player: {
        x: 124,
        y: 0,
        vy: 0,
        isGrounded: true,
        stridePhase: 0,
        idlePhase: 0,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        jumpHeld: false,
        landingSquash: 0,
        launchStretch: 0,
        blinkTimer: 2.4,
        isBlinking: false,
        hurtTimer: 0,
      } as PlayerState,
      obstacles: [] as Obstacle[],
      clouds: [] as Cloud[],
      motes: [] as AmbientMote[],
      particles: [] as Particle[],
      milestones: [] as MilestoneMarker[],
    });

    // Seed ambient clouds & motes cleanly on first mount
    useEffect(() => {
      const sim = simRef.current;
      sim.bestScore = readStoredBest(bestScoreStorageKey, initialBestScore);
      sim.clouds = [
        {x: 120, y: 58, scale: 0.9, speedFactor: 0.1, opacity: 0.9},
        {x: 370, y: 86, scale: 0.72, speedFactor: 0.14, opacity: 0.8},
        {x: 640, y: 52, scale: 1.05, speedFactor: 0.09, opacity: 0.92},
        {x: 890, y: 94, scale: 0.8, speedFactor: 0.12, opacity: 0.84},
      ];
      const moteColors = [PALETTE.softLavender, PALETTE.vividBlue, PALETTE.indigo];
      sim.motes = Array.from({length: 14}, (_, i) => ({
        x: (i * 83) % 960,
        y: 44 + ((i * 57) % 180),
        radius: 1.8 + (i % 3) * 0.7,
        speed: 18 + (i % 4) * 7,
        driftPhase: i * 0.9,
        color: moteColors[i % moteColors.length],
        alpha: 0.2 + (i % 3) * 0.1,
      }));
    }, [bestScoreStorageKey, initialBestScore]);

    const spawnDust = useCallback((x: number, y: number, count: number, burst = false) => {
      if (reducedMotionRef.current) return;
      const sim = simRef.current;
      const colors = [PALETTE.softLavender, PALETTE.lightBorder, PALETTE.vividBlue];
      for (let i = 0; i < count; i++) {
        if (sim.particles.length > 48) sim.particles.shift();
        sim.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y - Math.random() * 5,
          vx: burst ? (Math.random() - 0.5) * 140 : -45 - Math.random() * 55,
          vy: burst ? -40 - Math.random() * 110 : -15 - Math.random() * 38,
          radius: burst ? 3.2 + Math.random() * 2.2 : 2.2 + Math.random() * 1.8,
          alpha: 0.7,
          life: 0,
          maxLife: burst ? 0.42 + Math.random() * 0.2 : 0.28 + Math.random() * 0.16,
          color: colors[i % colors.length],
        });
      }
    }, []);

    const performJump = useCallback(() => {
      const sim = simRef.current;
      const {scale, groundY} = metricsRef.current;
      const p = sim.player;

      p.vy = -615 * scale;
      p.isGrounded = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.launchStretch = 1;
      p.landingSquash = 0;
      spawnDust(p.x, groundY, 5, false);
      gameSounds.playJump();
    }, [spawnDust]);

    const resetWorldForRun = useCallback(() => {
      const sim = simRef.current;
      const {width, scale} = metricsRef.current;
      if (sim.bestScore > readStoredBest(bestScoreStorageKey, 0)) {
        writeStoredBest(bestScoreStorageKey, sim.bestScore);
      }
      sim.score = 0;
      sim.lastReportedScore = 0;
      sim.lastMilestoneHundred = 0;
      sim.obstacles = [];
      sim.particles = [];
      sim.milestones = [];
      sim.nextObstacleDist = Math.max(260 * scale, width * 0.42);
      sim.player = {
        ...sim.player,
        x: Math.round(Math.max(66, Math.min(136, width * 0.15))),
        y: 0,
        vy: 0,
        isGrounded: true,
        stridePhase: 0,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        jumpHeld: false,
        landingSquash: 0,
        launchStretch: 0,
        hurtTimer: 0,
      };
      onHudUpdateRef.current(0, sim.bestScore, 1.0, false);
    }, [bestScoreStorageKey]);

    const startGame = useCallback(() => {
      gameSounds.unlock();
      gameSounds.playClick();
      if (simRef.current.restartTimerId !== null) {
        window.clearTimeout(simRef.current.restartTimerId);
        simRef.current.restartTimerId = null;
      }
      resetWorldForRun();
      gameStateRef.current = 'RUNNING';
      onStateChangeRef.current('RUNNING');
      ensureLoopRef.current?.();
      canvasRef.current?.focus({preventScroll: true});
    }, [resetWorldForRun]);

    const restartGame = useCallback(() => {
      gameSounds.unlock();
      gameSounds.playClick();
      if (simRef.current.restartTimerId !== null) {
        window.clearTimeout(simRef.current.restartTimerId);
        simRef.current.restartTimerId = null;
      }
      gameStateRef.current = 'RESTARTING';
      onStateChangeRef.current('RESTARTING');
      resetWorldForRun();
      drawFrameRef.current?.();

      // Brief crisp 140ms transition from RESTARTING -> RUNNING
      simRef.current.restartTimerId = window.setTimeout(() => {
        simRef.current.restartTimerId = null;
        gameStateRef.current = 'RUNNING';
        onStateChangeRef.current('RUNNING');
        ensureLoopRef.current?.();
        canvasRef.current?.focus({preventScroll: true});
      }, 140);
    }, [resetWorldForRun]);

    const triggerJumpInput = useCallback(() => {
      if (gameStateRef.current !== 'RUNNING') return;
      gameSounds.unlock();
      const sim = simRef.current;
      const p = sim.player;
      p.jumpHeld = true;

      if (p.isGrounded || p.coyoteTimer > 0) {
        performJump();
      } else {
        // Store 120ms jump buffer for super-responsive touchdown jumps
        p.jumpBufferTimer = 0.12;
      }
    }, [performJump]);

    const releaseJumpInput = useCallback(() => {
      simRef.current.player.jumpHeld = false;
    }, []);

    const togglePause = useCallback(() => {
      const curr = gameStateRef.current;
      if (curr === 'RUNNING') {
        gameSounds.playClick();
        gameStateRef.current = 'PAUSED';
        onStateChangeRef.current('PAUSED');
        drawFrameRef.current?.();
      } else if (curr === 'PAUSED') {
        gameSounds.unlock();
        gameSounds.playClick();
        gameStateRef.current = 'RUNNING';
        onStateChangeRef.current('RUNNING');
        ensureLoopRef.current?.();
        canvasRef.current?.focus({preventScroll: true});
      }
    }, []);

    const pauseIfRunning = useCallback(() => {
      if (gameStateRef.current === 'RUNNING') {
        gameStateRef.current = 'PAUSED';
        onStateChangeRef.current('PAUSED');
        drawFrameRef.current?.();
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        start: startGame,
        jump: triggerJumpInput,
        releaseJump: releaseJumpInput,
        togglePause,
        pause: pauseIfRunning,
        restart: restartGame,
        focusCanvas: () => canvasRef.current?.focus({preventScroll: true}),
      }),
      [startGame, triggerJumpInput, releaseJumpInput, togglePause, pauseIfRunning, restartGame]
    );

    // High-DPI responsive canvas measurement
    useEffect(() => {
      const wrapper = wrapperRef.current;
      const canvas = canvasRef.current;
      if (!wrapper || !canvas) return;

      const syncDimensions = () => {
        const width = Math.max(280, Math.round(wrapper.clientWidth || wrapper.getBoundingClientRect().width));
        const isCompact = width < 640;
        const scale = width >= 900 ? 1 : Math.max(0.66, Math.min(1, width / 760));
        const height = isCompact
          ? Math.round(256 + (width - 320) * 0.14)
          : Math.round(310 + Math.min(54, (width - 640) * 0.12));
        const clampedHeight = Math.max(248, Math.min(368, height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const groundY = clampedHeight - Math.round(48 * scale);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(clampedHeight * dpr);
        canvas.style.width = '100%';
        canvas.style.height = `${clampedHeight}px`;

        const prevScale = metricsRef.current.scale;
        metricsRef.current = {
          width,
          height: clampedHeight,
          dpr,
          scale,
          groundY,
          isCompact,
        };

        const sim = simRef.current;
        sim.player.x = Math.round(Math.max(64, Math.min(136, width * 0.15)));
        if (prevScale > 0 && prevScale !== scale) {
          const ratio = scale / prevScale;
          sim.player.y *= ratio;
          sim.player.vy *= ratio;
          for (const obs of sim.obstacles) {
            obs.width *= ratio;
            obs.height *= ratio;
            obs.elevation *= ratio;
            obs.y = groundY - obs.height - obs.elevation;
          }
        }
        drawFrameRef.current?.();
      };

      syncDimensions();
      const ro = new ResizeObserver(syncDimensions);
      ro.observe(wrapper);
      return () => ro.disconnect();
    }, []);

    // Single guarded requestAnimationFrame loop (pauses cleanly when offscreen, hidden, or paused)
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', {alpha: false});

      let rafId = 0;
      let lastTime = performance.now();

      const drawCurrentScene = () => {
        if (!ctx) return;
        const {width, height, dpr, scale, groundY, isCompact} = metricsRef.current;
        const sim = simRef.current;
        const state = gameStateRef.current;
        const reduced = reducedMotionRef.current;

        ctx.save();
        ctx.scale(dpr, dpr);

        drawGameWorld({
          ctx,
          width,
          height,
          groundY,
          scale,
          worldScroll: sim.worldScroll,
          timeSec: sim.timeSec,
          score: Math.floor(sim.score),
          clouds: sim.clouds,
          motes: sim.motes,
          obstacles: sim.obstacles,
          particles: sim.particles,
          milestones: sim.milestones,
          reducedMotion: reduced,
          isCompact,
        });

        drawPratikStickman({
          ctx,
          player: sim.player,
          groundY,
          scale,
          gameState: state,
          reducedMotion: reduced,
        });

        ctx.restore();
      };
      drawFrameRef.current = drawCurrentScene;

      const shouldRunLoop = () => {
        if (document.hidden || !isInViewRef.current) return false;
        const state = gameStateRef.current;
        if (state === 'PAUSED') return false;
        if (state === 'GAME_OVER' && simRef.current.particles.length === 0 && simRef.current.player.hurtTimer <= 0) {
          return false;
        }
        return true;
      };

      const spawnObstacle = (width: number, groundY: number, scale: number, score: number) => {
        const sim = simRef.current;
        const pool: ObstacleKind[] =
          score >= 120
            ? ['prism', 'twin-spires', 'pylon', 'monolith', 'aero-drone']
            : score >= 40
              ? ['prism', 'twin-spires', 'pylon', 'monolith']
              : ['prism', 'monolith', 'twin-spires'];

        const kind = pool[Math.floor(Math.random() * pool.length)];

        let ow = 32;
        let oh = 46;
        let elevation = 0;

        if (kind === 'prism') {
          ow = 30 + Math.random() * 8;
          oh = 44 + Math.random() * 10;
        } else if (kind === 'twin-spires') {
          ow = 48 + Math.random() * 8;
          oh = 40 + Math.random() * 8;
        } else if (kind === 'pylon') {
          ow = 24;
          oh = 54 + Math.random() * 8;
        } else if (kind === 'monolith') {
          ow = 46 + Math.random() * 10;
          oh = 36 + Math.random() * 8;
        } else {
          // aero-drone hovering cleanly at jump-clearable height
          ow = 42;
          oh = 22;
          elevation = 24;
        }

        const scaledW = ow * scale;
        const scaledH = oh * scale;
        const scaledElev = elevation * scale;

        sim.obstacles.push({
          id: sim.obstacleIdSeq++,
          kind,
          x: width + 24 * scale,
          y: groundY - scaledH - scaledElev,
          width: scaledW,
          height: scaledH,
          elevation: scaledElev,
          phase: Math.random() * Math.PI * 2,
          passed: false,
        });
      };

      const step = (now: number) => {
        rafId = 0;
        const rawDt = (now - lastTime) / 1000;
        const dt = Math.min(0.05, Math.max(0.001, rawDt));
        lastTime = now;

        const {width, scale, groundY} = metricsRef.current;
        const sim = simRef.current;
        const state = gameStateRef.current;
        const p = sim.player;
        const reduced = reducedMotionRef.current;

        // Blink timer runs smoothly in idle/running
        if (!reduced) {
          p.blinkTimer -= dt;
          if (p.blinkTimer <= 0) {
            if (!p.isBlinking) {
              p.isBlinking = true;
              p.blinkTimer = 0.11;
            } else {
              p.isBlinking = false;
              p.blinkTimer = 2.8 + Math.random() * 2.4;
            }
          }
        }

        const speedMultiplier = 1 + Math.min(1.06, sim.score / 950);
        const currentSpeed = 335 * scale * speedMultiplier;

        if (state === 'READY') {
          sim.timeSec += dt;
          p.idlePhase += dt;
          // Gentle drifting clouds in standby
          for (const cloud of sim.clouds) {
            cloud.x -= 14 * scale * cloud.speedFactor * dt;
            if (cloud.x < -70 * scale) cloud.x = width + 70 * scale;
          }
        } else if (state === 'RUNNING') {
          sim.timeSec += dt;
          sim.worldScroll += currentSpeed * dt;

          // Parallax clouds & ambient motes
          for (const cloud of sim.clouds) {
            cloud.x -= currentSpeed * cloud.speedFactor * dt;
            if (cloud.x < -80 * scale) cloud.x = width + 80 * scale;
          }
          for (const mote of sim.motes) {
            mote.x -= currentSpeed * 0.35 * dt;
            if (mote.x < -12) {
              mote.x = width + 12;
              mote.y = 32 + Math.random() * Math.max(60, groundY - 64);
            }
          }

          // Character sprint cycle tied directly to ground distance covered
          if (p.isGrounded) {
            p.stridePhase += (currentSpeed * dt) / (23 * scale);
            if (Math.random() < dt * 11) {
              spawnDust(p.x - 10 * scale, groundY, 1, false);
            }
          }

          // Decay squash & stretch impulses
          p.landingSquash = Math.max(0, p.landingSquash - dt * 6.5);
          p.launchStretch = Math.max(0, p.launchStretch - dt * 5.8);

          // Coyote & Jump buffer timers
          if (p.isGrounded) {
            p.coyoteTimer = 0.085;
          } else {
            p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
          }

          if (p.jumpBufferTimer > 0) {
            p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
            if (p.isGrounded) {
              performJump();
            }
          }

          // Vertical physics (responsive variable hold + crisp gravity)
          if (!p.isGrounded) {
            const goingUp = p.vy < 0;
            const gravity = goingUp
              ? (p.jumpHeld ? 1680 : 2150) * scale
              : 2380 * scale;
            p.vy += gravity * dt;
            p.y += p.vy * dt;

            if (p.y >= 0) {
              p.y = 0;
              p.vy = 0;
              p.isGrounded = true;
              p.landingSquash = 1;
              spawnDust(p.x, groundY, 6, true);
              gameSounds.playLand();
              if (p.jumpBufferTimer > 0) {
                performJump();
              }
            }
          }

          // Spawn obstacles at fair progressive gaps
          sim.nextObstacleDist -= currentSpeed * dt;
          if (sim.nextObstacleDist <= 0) {
            spawnObstacle(width, groundY, scale, sim.score);
            const reactionSeconds = Math.max(0.7, 0.96 - Math.min(0.26, sim.score / 2800));
            const minGap = currentSpeed * reactionSeconds + 90 * scale;
            const extraGap = (120 + Math.random() * 165) * scale;
            sim.nextObstacleDist = minGap + extraGap;
          }

          // Move obstacles & check forgiving AABB collisions
          const pLeft = p.x - 10 * scale;
          const pRight = p.x + 11 * scale;
          const pBottom = groundY + p.y - 3 * scale;
          const pTop = groundY + p.y - 96 * scale;

          let collided = false;
          for (let i = sim.obstacles.length - 1; i >= 0; i--) {
            const obs = sim.obstacles[i];
            obs.x -= currentSpeed * dt;

            // Fair inset margin so near-misses feel fair & crisp
            const inset = 5 * scale;
            const oLeft = obs.x + inset;
            const oRight = obs.x + obs.width - inset;
            const oTop = obs.y + inset;
            const oBottom = obs.y + obs.height - inset;

            if (pRight > oLeft && pLeft < oRight && pBottom > oTop && pTop < oBottom) {
              collided = true;
              break;
            }

            if (obs.x + obs.width < -60 * scale) {
              sim.obstacles.splice(i, 1);
            }
          }

          // Move milestone posts
          for (let i = sim.milestones.length - 1; i >= 0; i--) {
            sim.milestones[i].x -= currentSpeed * dt;
            if (sim.milestones[i].x < -60 * scale) {
              sim.milestones.splice(i, 1);
            }
          }

          if (collided) {
            p.hurtTimer = 0.5;
            spawnDust(p.x + 8 * scale, groundY + p.y - 24 * scale, 12, true);
            gameSounds.playCrash();

            const finalScore = Math.floor(sim.score);
            if (finalScore > sim.bestScore) {
              sim.bestScore = finalScore;
            }
            if (sim.bestScore > readStoredBest(bestScoreStorageKey, 0)) {
              writeStoredBest(bestScoreStorageKey, sim.bestScore);
            }

            gameStateRef.current = 'GAME_OVER';
            onHudUpdateRef.current(finalScore, sim.bestScore, speedMultiplier, false);
            onStateChangeRef.current('GAME_OVER');
          } else {
            // Advance survival score smoothly
            sim.score += dt * 15 * (0.85 + speedMultiplier * 0.35);
            const wholeScore = Math.floor(sim.score);

            const currentHundred = Math.floor(wholeScore / 100);
            let milestoneTriggered = false;
            if (currentHundred > sim.lastMilestoneHundred && wholeScore >= 100) {
              sim.lastMilestoneHundred = currentHundred;
              milestoneTriggered = true;
              gameSounds.playMilestone();
              sim.milestones.push({
                x: width + 20 * scale,
                label: `${currentHundred * 100}m`,
              });
            }

            if (wholeScore > sim.bestScore) {
              sim.bestScore = wholeScore;
            }

            if (wholeScore !== sim.lastReportedScore || milestoneTriggered) {
              sim.lastReportedScore = wholeScore;
              onHudUpdateRef.current(wholeScore, sim.bestScore, speedMultiplier, milestoneTriggered);
            }
          }
        } else if (state === 'GAME_OVER') {
          if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
        }

        // Always update active dust/crash particles smoothly (unless PAUSED)
        if (state !== 'PAUSED') {
          for (let i = sim.particles.length - 1; i >= 0; i--) {
            const pt = sim.particles[i];
            pt.life += dt;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.vy += 260 * scale * dt;
            if (pt.life >= pt.maxLife) {
              sim.particles.splice(i, 1);
            }
          }
        }

        // Render scene on high-DPI scaled Canvas context
        drawCurrentScene();

        if (shouldRunLoop()) {
          rafId = window.requestAnimationFrame(step);
        }
      };

      const ensureLoop = () => {
        if (!rafId && shouldRunLoop()) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(step);
        }
      };
      ensureLoopRef.current = ensureLoop;

      // Render crisp standby frame immediately; rAF wakes automatically when in view
      drawCurrentScene();
      ensureLoop();

      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        drawFrameRef.current = null;
        ensureLoopRef.current = null;
        if (simRef.current.restartTimerId !== null) {
          window.clearTimeout(simRef.current.restartTimerId);
          simRef.current.restartTimerId = null;
        }
      };
    }, [bestScoreStorageKey, performJump, spawnDust]);

    // Auto-pause cleanly when browser tab becomes hidden or section scrolls out of view, and manage offscreen rAF
    useEffect(() => {
      const onVisibilityChange = () => {
        if (document.hidden) {
          if (gameStateRef.current === 'RUNNING') {
            pauseIfRunning();
          }
        } else {
          ensureLoopRef.current?.();
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      const wrapper = wrapperRef.current;
      let pauseObserver: IntersectionObserver | null = null;
      let renderObserver: IntersectionObserver | null = null;
      if (wrapper && typeof IntersectionObserver !== 'undefined') {
        pauseObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (entry && !entry.isIntersecting && gameStateRef.current === 'RUNNING') {
              pauseIfRunning();
            }
          },
          {threshold: 0.05}
        );
        pauseObserver.observe(wrapper);

        renderObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            const visible = Boolean(entry?.isIntersecting);
            isInViewRef.current = visible;
            if (visible) {
              drawFrameRef.current?.();
              ensureLoopRef.current?.();
            }
          },
          {rootMargin: '250px 0px'}
        );
        renderObserver.observe(wrapper);
      }

      return () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        pauseObserver?.disconnect();
        renderObserver?.disconnect();
      };
    }, [pauseIfRunning]);

    const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (gameStateRef.current === 'RUNNING') {
        triggerJumpInput();
      }
    };

    const handleCanvasPointerUp = () => {
      releaseJumpInput();
    };

    return (
      <div ref={wrapperRef} className="relative w-full select-none">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-label="Pratik's Stickman Run game canvas. Press Space, Up Arrow, W, or tap to jump."
          onPointerDown={handleCanvasPointerDown}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          onLostPointerCapture={handleCanvasPointerUp}
          className={`block w-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
            gameState === 'RUNNING' ? 'touch-pan-y cursor-pointer' : 'touch-pan-y'
          }`}
        />
      </div>
    );
  }
);
