export type GameState = 'READY' | 'RUNNING' | 'PAUSED' | 'GAME_OVER' | 'RESTARTING';

export type ObstacleKind = 'prism' | 'twin-spires' | 'pylon' | 'monolith' | 'aero-drone';

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number; // Top-left logical y (bottom rests at groundY - elevation)
  width: number;
  height: number;
  elevation: number; // > 0 for hovering aero-drone
  phase: number;
  passed: boolean;
}

export interface Cloud {
  x: number;
  y: number;
  scale: number;
  speedFactor: number;
  opacity: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface AmbientMote {
  x: number;
  y: number;
  radius: number;
  speed: number;
  driftPhase: number;
  color: string;
  alpha: number;
}

export interface MilestoneMarker {
  x: number;
  label: string;
}

export interface PlayerState {
  x: number;
  y: number; // Foot Y relative to ground (0 = on ground, negative = in air)
  vy: number;
  isGrounded: boolean;
  stridePhase: number;
  idlePhase: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpHeld: boolean;
  landingSquash: number; // 0..1 decaying after touch-down
  launchStretch: number; // 0..1 decaying after jump impulse
  blinkTimer: number;
  isBlinking: boolean;
  hurtTimer: number; // > 0 during collision recoil
}

export interface GameHudSnapshot {
  state: GameState;
  score: number;
  bestScore: number;
  speedMultiplier: number;
  isNewBest: boolean;
  milestonePulse: boolean;
}
