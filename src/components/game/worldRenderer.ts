import type {
  AmbientMote,
  Cloud,
  MilestoneMarker,
  Obstacle,
  Particle,
} from './types';

export const PALETTE = {
  pearlWhite: '#F7F8FC',
  pureWhite: '#FFFFFF',
  indigo: '#6455E8',
  vividBlue: '#3478F6',
  softLavender: '#B6A7FF',
  midnightInk: '#15172C',
  slateGrey: '#64748B',
  lightBorder: '#E7E9F1',
};

interface DrawWorldOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  groundY: number;
  scale: number;
  worldScroll: number;
  timeSec: number;
  score: number;
  clouds: Cloud[];
  motes: AmbientMote[];
  obstacles: Obstacle[];
  particles: Particle[];
  milestones: MilestoneMarker[];
  reducedMotion: boolean;
  isCompact: boolean;
}

interface CachedWorldGradients {
  key: string;
  skyGrad: CanvasGradient;
  sunGrad: CanvasGradient;
  groundGrad: CanvasGradient;
  lineGrad: CanvasGradient;
}

const gradientCache = new WeakMap<CanvasRenderingContext2D, CachedWorldGradients>();

function getCachedGradients(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  isDuskPhase: boolean
): CachedWorldGradients {
  const key = `${width}|${height}|${groundY}|${isDuskPhase ? 1 : 0}`;
  const existing = gradientCache.get(ctx);
  if (existing && existing.key === key) {
    return existing;
  }

  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, PALETTE.pureWhite);
  skyGrad.addColorStop(0.55, PALETTE.pearlWhite);
  skyGrad.addColorStop(1, isDuskPhase ? '#EDE9FE' : '#F1EEFF');

  const sunX = width * 0.78;
  const sunY = groundY * 0.26;
  const sunRadius = Math.min(width, height) * 0.42;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunRadius);
  sunGrad.addColorStop(0, 'rgba(182, 167, 255, 0.34)');
  sunGrad.addColorStop(0.45, 'rgba(52, 120, 246, 0.08)');
  sunGrad.addColorStop(1, 'rgba(247, 248, 252, 0)');

  const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
  groundGrad.addColorStop(0, PALETTE.pureWhite);
  groundGrad.addColorStop(0.28, PALETTE.pearlWhite);
  groundGrad.addColorStop(1, '#EEF0F8');

  const lineGrad = ctx.createLinearGradient(0, 0, width, 0);
  lineGrad.addColorStop(0, PALETTE.indigo);
  lineGrad.addColorStop(0.5, PALETTE.vividBlue);
  lineGrad.addColorStop(1, PALETTE.indigo);

  const created = {key, skyGrad, sunGrad, groundGrad, lineGrad};
  gradientCache.set(ctx, created);
  return created;
}

export function drawGameWorld({
  ctx,
  width,
  height,
  groundY,
  scale,
  worldScroll,
  timeSec,
  score,
  clouds,
  motes,
  obstacles,
  particles,
  milestones,
  reducedMotion,
  isCompact,
}: DrawWorldOptions) {
  // Subtle atmospheric tone progression as score climbs (pearl-white -> soft lavender dusk shimmer -> clean crisp sky)
  const cycle = Math.min(1, (score % 800) / 800);
  const {skyGrad, sunGrad, groundGrad, lineGrad} = getCachedGradients(
    ctx,
    width,
    height,
    groundY,
    cycle > 0.5
  );
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft atmospheric solar / indigo horizon halo in upper right
  const sunX = width * 0.78;
  const sunY = groundY * 0.26;
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, groundY);

  // Clean subtle geometric sun disc
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.strokeStyle = 'rgba(182, 167, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 1. Parallax Layer: Soft Clouds (0.12x)
  for (const cloud of clouds) {
    drawCloud(ctx, cloud.x, cloud.y, cloud.scale * scale, cloud.opacity);
  }

  // 2. Parallax Layer: Distant Soft Lavender Mountains (0.18x)
  drawMountainLayer(
    ctx,
    width,
    groundY,
    worldScroll * 0.14,
    scale,
    'rgba(182, 167, 255, 0.24)',
    78 * scale,
    180 * scale
  );

  // 3. Parallax Layer: Abstract City / Campus Skyline (0.30x)
  if (!isCompact) {
    drawCitySkyline(ctx, width, groundY, worldScroll * 0.28, scale);
  }

  // 4. Parallax Layer: Midground Rolling Hills (0.48x)
  drawHillLayer(
    ctx,
    width,
    groundY,
    worldScroll * 0.46,
    scale,
    'rgba(231, 233, 241, 0.88)',
    34 * scale,
    130 * scale
  );

  // 5. Floating Ambient Motes (skipped on reduced-motion or narrow mobile)
  if (!reducedMotion && !isCompact) {
    for (const mote of motes) {
      const bob = Math.sin(timeSec * 1.6 + mote.driftPhase) * 3;
      ctx.save();
      ctx.globalAlpha = mote.alpha;
      ctx.fillStyle = mote.color;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y + bob, mote.radius * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 6. Ground Track & Horizon (1.0x)
  drawGroundTrack(ctx, width, height, groundY, worldScroll, scale, groundGrad, lineGrad);

  // 7. Milestone Distance Markers passing in midground
  for (const marker of milestones) {
    drawMilestonePost(ctx, marker.x, groundY, scale, marker.label);
  }

  // 8. Obstacles
  for (const obs of obstacles) {
    drawObstacle(ctx, obs, groundY, scale, timeSec, reducedMotion);
  }

  // 9. Dust & Landing/Impact Particles
  for (const p of particles) {
    const lifeRatio = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = p.alpha * lifeRatio;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * scale * (0.5 + lifeRatio * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = opacity;

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.beginPath();
  ctx.moveTo(-34, 10);
  ctx.arc(-18, 2, 14, Math.PI * 0.5, Math.PI * 1.45);
  ctx.arc(-2, -6, 17, Math.PI * 1.05, Math.PI * 1.9);
  ctx.arc(17, 0, 13, Math.PI * 1.35, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = PALETTE.lightBorder;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawMountainLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  offset: number,
  scale: number,
  fill: string,
  peakHeight: number,
  span: number
) {
  const safeSpan = Math.max(110, span);
  const shift = ((offset % (safeSpan * 2)) + safeSpan * 2) % (safeSpan * 2);

  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-safeSpan * 2, groundY);
  let i = 0;
  for (let x = -shift - safeSpan * 2; x <= width + safeSpan * 2; x += safeSpan, i++) {
    const h = i % 2 === 0 ? peakHeight : peakHeight * 0.68;
    ctx.lineTo(x + safeSpan * 0.45, groundY - h);
    ctx.lineTo(x + safeSpan, groundY - peakHeight * 0.22);
  }
  ctx.lineTo(width + safeSpan * 2, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCitySkyline(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  offset: number,
  scale: number
) {
  const blocks = [
    {w: 32, h: 48},
    {w: 22, h: 72},
    {w: 40, h: 38},
    {w: 26, h: 64},
    {w: 36, h: 52},
    {w: 20, h: 42},
  ];
  const patternWidth = blocks.reduce((acc, b) => acc + (b.w + 14) * scale, 0);
  const shift = ((offset % patternWidth) + patternWidth) % patternWidth;

  ctx.save();
  for (let startX = -shift; startX < width + patternWidth; startX += patternWidth) {
    let cursor = startX;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const bw = b.w * scale;
      const bh = b.h * scale;
      const bx = cursor;
      const by = groundY - bh;

      ctx.fillStyle = i % 2 === 0 ? 'rgba(100, 116, 139, 0.10)' : 'rgba(100, 85, 232, 0.08)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, [4 * scale, 4 * scale, 0, 0]);
      ctx.fill();

      // Subtle architectural spire or window glint
      if (i % 3 === 1) {
        ctx.fillStyle = 'rgba(52, 120, 246, 0.18)';
        ctx.fillRect(bx + bw * 0.26, by + 8 * scale, bw * 0.48, 3 * scale);
      }

      cursor += (b.w + 14) * scale;
    }
  }
  ctx.restore();
}

function drawHillLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  offset: number,
  scale: number,
  fill: string,
  hillHeight: number,
  span: number
) {
  const safeSpan = Math.max(90, span);
  const shift = ((offset % (safeSpan * 2)) + safeSpan * 2) % (safeSpan * 2);

  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-safeSpan * 2, groundY);
  let i = 0;
  for (let x = -shift - safeSpan * 2; x <= width + safeSpan * 2; x += safeSpan, i++) {
    const crest = i % 2 === 0 ? hillHeight : hillHeight * 0.6;
    ctx.quadraticCurveTo(x + safeSpan * 0.5, groundY - crest, x + safeSpan, groundY);
  }
  ctx.lineTo(width + safeSpan * 2, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGroundTrack(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  worldScroll: number,
  scale: number,
  groundGrad: CanvasGradient,
  lineGrad: CanvasGradient
) {
  // Ground fill
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, groundY, width, height - groundY);

  // Subtle scrolling perspective lane dashes & pebbles
  const step = 48 * scale;
  const shift = ((worldScroll % step) + step) % step;

  ctx.save();
  // Horizon accent rail (vivid blue -> indigo)
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = Math.max(2, 2.4 * scale);
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();

  // Secondary light border rail
  ctx.strokeStyle = PALETTE.lightBorder;
  ctx.lineWidth = 1.2 * scale;
  ctx.beginPath();
  ctx.moveTo(0, groundY + 12 * scale);
  ctx.lineTo(width, groundY + 12 * scale);
  ctx.stroke();

  // Moving ground ticks and stylized pebbles
  for (let x = -shift; x < width + step; x += step) {
    ctx.fillStyle = 'rgba(100, 85, 232, 0.22)';
    ctx.fillRect(x, groundY + 6 * scale, 12 * scale, 2 * scale);

    ctx.fillStyle = 'rgba(100, 116, 139, 0.24)';
    ctx.beginPath();
    ctx.roundRect(x + 22 * scale, groundY + 21 * scale, 7 * scale, 2.5 * scale, 1.2);
    ctx.fill();

    ctx.fillStyle = 'rgba(182, 167, 255, 0.36)';
    ctx.beginPath();
    ctx.arc(x + 36 * scale, groundY + 30 * scale, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMilestonePost(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  label: string
) {
  ctx.save();
  ctx.translate(x, groundY);

  ctx.strokeStyle = PALETTE.softLavender;
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -44 * scale);
  ctx.stroke();

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.strokeStyle = PALETTE.indigo;
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.roundRect(-18 * scale, -62 * scale, 36 * scale, 18 * scale, 5 * scale);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.indigo;
  ctx.font = `600 ${Math.round(10 * scale)}px "Bricolage Grotesque", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, -53 * scale);

  ctx.restore();
}

function drawObstacle(
  ctx: CanvasRenderingContext2D,
  obs: Obstacle,
  groundY: number,
  scale: number,
  timeSec: number,
  reducedMotion: boolean
) {
  const {x, y, width: w, height: h, kind} = obs;

  ctx.save();

  // Ground contact shadow under obstacle
  const shadowY = groundY + 2 * scale;
  const shadowAlpha = obs.elevation > 0 ? 0.12 : 0.2;
  ctx.fillStyle = `rgba(21, 23, 44, ${shadowAlpha})`;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, shadowY, w * 0.45, 3.6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'prism') {
    // Faceted Indigo Crystal Monolith
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, PALETTE.indigo);
    grad.addColorStop(1, PALETTE.vividBlue);

    ctx.fillStyle = grad;
    ctx.strokeStyle = PALETTE.midnightInk;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y);
    ctx.lineTo(x + w, y + h * 0.34);
    ctx.lineTo(x + w * 0.88, y + h);
    ctx.lineTo(x + w * 0.12, y + h);
    ctx.lineTo(x, y + h * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright facet
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + 2 * scale);
    ctx.lineTo(x + w * 0.52, y + h - 2 * scale);
    ctx.lineTo(x + w * 0.16, y + h - 2 * scale);
    ctx.lineTo(x + 2 * scale, y + h * 0.35);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'twin-spires') {
    // Twin geometric crystal spires
    const drawSpire = (sx: number, sw: number, sh: number, colorA: string, colorB: string) => {
      const sy = y + (h - sh);
      const g = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      g.addColorStop(0, colorA);
      g.addColorStop(1, colorB);
      ctx.fillStyle = g;
      ctx.strokeStyle = PALETTE.midnightInk;
      ctx.lineWidth = 1.9 * scale;
      ctx.beginPath();
      ctx.moveTo(sx + sw * 0.48, sy);
      ctx.lineTo(sx + sw, sy + sh);
      ctx.lineTo(sx, sy + sh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawSpire(x, w * 0.56, h, PALETTE.vividBlue, PALETTE.indigo);
    drawSpire(x + w * 0.46, w * 0.54, h * 0.78, PALETTE.softLavender, PALETTE.indigo);
  } else if (kind === 'pylon') {
    // Digital Energy Barrier Pylon
    ctx.fillStyle = PALETTE.midnightInk;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6 * scale);
    ctx.fill();

    // Inner glowing energy core bands
    const pulse = reducedMotion ? 0.75 : 0.55 + Math.sin(timeSec * 6 + obs.phase) * 0.25;
    const coreGrad = ctx.createLinearGradient(x, y, x, y + h);
    coreGrad.addColorStop(0, `rgba(182, 167, 255, ${pulse})`);
    coreGrad.addColorStop(0.5, `rgba(52, 120, 246, ${pulse})`);
    coreGrad.addColorStop(1, `rgba(100, 85, 232, ${pulse})`);
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.roundRect(x + 5 * scale, y + 5 * scale, w - 10 * scale, h - 10 * scale, 3 * scale);
    ctx.fill();

    // Crisp horizontal energy bars
    ctx.fillStyle = PALETTE.pureWhite;
    for (let row = 0.26; row <= 0.76; row += 0.24) {
      ctx.fillRect(x + 6 * scale, y + h * row, w - 12 * scale, 2.2 * scale);
    }
  } else if (kind === 'monolith') {
    // Stylized sculpted rock / basalt cluster
    ctx.fillStyle = PALETTE.midnightInk;
    ctx.strokeStyle = PALETTE.midnightInk;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x + 2 * scale, y + h);
    ctx.lineTo(x + 5 * scale, y + h * 0.35);
    ctx.lineTo(x + w * 0.35, y + 3 * scale);
    ctx.lineTo(x + w * 0.72, y);
    ctx.lineTo(x + w - 2 * scale, y + h * 0.42);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    // Faceted slate highlight
    ctx.fillStyle = PALETTE.slateGrey;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.35, y + 4 * scale);
    ctx.lineTo(x + w * 0.71, y + 2 * scale);
    ctx.lineTo(x + w * 0.56, y + h - 3 * scale);
    ctx.lineTo(x + 6 * scale, y + h - 3 * scale);
    ctx.lineTo(x + 7 * scale, y + h * 0.38);
    ctx.closePath();
    ctx.fill();

    // Soft lavender top rim
    ctx.strokeStyle = PALETTE.softLavender;
    ctx.lineWidth = 1.8 * scale;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.35, y + 4 * scale);
    ctx.lineTo(x + w * 0.72, y + 2 * scale);
    ctx.stroke();
  } else {
    // 'aero-drone': Hovering digital drone barrier
    const hoverOffset = reducedMotion ? 0 : Math.sin(timeSec * 5 + obs.phase) * 3 * scale;
    const dy = y + hoverOffset;

    ctx.fillStyle = PALETTE.midnightInk;
    ctx.beginPath();
    ctx.roundRect(x, dy, w, h, 8 * scale);
    ctx.fill();

    // Vivid blue sensor strip
    ctx.fillStyle = PALETTE.vividBlue;
    ctx.beginPath();
    ctx.roundRect(x + 5 * scale, dy + h * 0.32, w - 10 * scale, h * 0.36, 4 * scale);
    ctx.fill();

    // Bright eye / beacon
    ctx.fillStyle = PALETTE.pureWhite;
    ctx.beginPath();
    ctx.arc(x + w * 0.28, dy + h * 0.5, 3 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Small hover thrusters
    ctx.fillStyle = 'rgba(182, 167, 255, 0.75)';
    ctx.fillRect(x + w * 0.2, dy + h + 2 * scale, w * 0.2, 2.5 * scale);
    ctx.fillRect(x + w * 0.6, dy + h + 2 * scale, w * 0.2, 2.5 * scale);
  }

  ctx.restore();
}
