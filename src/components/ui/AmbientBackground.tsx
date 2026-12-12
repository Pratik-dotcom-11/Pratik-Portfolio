import {useEffect, useRef} from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  shape: 'dot' | 'ring' | 'diamond';
  phase: number;
}

// Portfolio warm & botanical palette (zero blue)
const PALETTE = [
  'rgba(100, 85, 232, 0.42)', // indigo-violet
  'rgba(214, 51, 108, 0.38)', // coral rose
  'rgba(217, 119, 6, 0.36)', // warm amber
  'rgba(5, 150, 105, 0.34)', // botanical emerald
  'rgba(182, 167, 255, 0.50)', // soft lavender
];

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', {alpha: true});
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let animationFrameId = 0;
    let particles: Particle[] = [];

    const pointer = {x: -9999, y: -9999, active: false};

    const createParticles = (w: number, h: number) => {
      const isCompact = w < 768;
      const count = isCompact ? 20 : 34;
      const shapes: Particle['shape'][] = ['dot', 'dot', 'ring', 'diamond'];
      particles = Array.from({length: count}, (_, idx) => {
        const speed = isCompact ? 0.22 : 0.28;
        const angle = (idx / count) * Math.PI * 2 + (idx % 3) * 0.7;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(angle) * (speed + Math.random() * 0.16),
          vy: Math.sin(angle) * (speed + Math.random() * 0.16),
          radius: idx % 4 === 0 ? 4.2 : 2.2 + Math.random() * 2.2,
          color: PALETTE[idx % PALETTE.length],
          shape: shapes[idx % shapes.length],
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles(width, height);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const drawSilkWaves = (timeSec: number) => {
      // Three slow translucent kinetic ribbons gliding across the light canvas
      const waves = [
        {
          yBase: height * 0.26,
          amp: 34,
          freq: 0.0024,
          speed: 0.35,
          color: 'rgba(100, 85, 232, 0.075)',
          width: 1.5,
        },
        {
          yBase: height * 0.56,
          amp: 42,
          freq: 0.002,
          speed: -0.28,
          color: 'rgba(214, 51, 108, 0.07)',
          width: 1.4,
        },
        {
          yBase: height * 0.82,
          amp: 28,
          freq: 0.0028,
          speed: 0.24,
          color: 'rgba(217, 119, 6, 0.065)',
          width: 1.3,
        },
      ];

      for (const wave of waves) {
        ctx.beginPath();
        const step = width < 768 ? 36 : 28;
        for (let x = 0; x <= width + step; x += step) {
          const y =
            wave.yBase +
            Math.sin(x * wave.freq + timeSec * wave.speed) * wave.amp +
            Math.cos(x * wave.freq * 0.55 - timeSec * wave.speed * 0.7) * (wave.amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = wave.width;
        ctx.stroke();
      }
    };

    const renderFrame = (nowMs: number) => {
      const timeSec = nowMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      drawSilkWaves(timeSec);

      const linkDistance = width < 768 ? 115 : 155;
      const linkDistSq = linkDistance * linkDistance;

      // Update particle positions
      if (!reducedMotion) {
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;

          // Gentle wrap around viewport edges
          if (p.x < -20) p.x = width + 20;
          else if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          else if (p.y > height + 20) p.y = -20;

          // Subtle cursor breeze on desktop
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < 19600) {
              const force = (1 - Math.sqrt(distSq) / 140) * 0.28;
              p.x += (dx / Math.sqrt(distSq)) * force;
              p.y += (dy / Math.sqrt(distSq)) * force;
            }
          }
        }
      }

      // Draw delicate constellation connections between nearby nodes
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / linkDistance) * 0.14;
            ctx.strokeStyle =
              (i + j) % 2 === 0
                ? `rgba(100, 85, 232, ${alpha.toFixed(3)})`
                : `rgba(214, 51, 108, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw geometric floating particles (dots, rings, diamonds)
      for (const p of particles) {
        const breathe = reducedMotion ? 1 : 0.85 + Math.sin(timeSec * 1.4 + p.phase) * 0.22;
        const r = p.radius * breathe;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.shape === 'dot') {
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        } else if (p.shape === 'ring') {
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        } else {
          ctx.rotate(Math.PI / 4 + (reducedMotion ? 0 : timeSec * 0.22));
          ctx.fillStyle = p.color;
          const s = r * 1.35;
          ctx.fillRect(-s / 2, -s / 2, s, s);
        }
        ctx.restore();
      }
    };

    const tick = (nowMs: number) => {
      if (document.visibilityState === 'visible') {
        renderFrame(nowMs);
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    resize();
    if (reducedMotion) {
      renderFrame(0);
    } else {
      animationFrameId = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize, {passive: true});
    window.addEventListener('pointermove', onPointerMove, {passive: true});
    window.addEventListener('pointerleave', onPointerLeave, {passive: true});

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8F7FA] transform-gpu [contain:strict]"
    >
      {/* Layer 1: Continuously drifting architectural studio grid */}
      <div className="absolute -inset-16 bg-editorial-grid opacity-80 bg-grid-animated" />

      {/* Layer 2: Flowing warm-studio silk aurora washes (lavender, rose, amber, mint — zero blue) */}
      <div
        className="bg-aurora-a absolute -top-[18%] -left-[12%] h-[62vmax] w-[62vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(167, 139, 250, 0.26) 0%, rgba(100, 85, 232, 0.11) 38%, transparent 70%)',
        }}
      />
      <div
        className="bg-aurora-b absolute top-[4%] -right-[14%] h-[58vmax] w-[58vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(244, 114, 182, 0.24) 0%, rgba(214, 51, 108, 0.10) 40%, transparent 72%)',
        }}
      />
      <div
        className="bg-aurora-c absolute bottom-[-16%] right-[10%] h-[56vmax] w-[56vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.24) 0%, rgba(245, 158, 11, 0.10) 42%, transparent 72%)',
        }}
      />
      <div
        className="bg-aurora-d absolute bottom-[-14%] -left-[10%] h-[54vmax] w-[54vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(52, 211, 153, 0.20) 0%, rgba(5, 150, 105, 0.08) 42%, transparent 72%)',
        }}
      />

      {/* Layer 3: Interactive kinetic silk waves & floating geometric constellation canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Layer 4: Subtle center-to-edge base shading so foreground typography stays crisp */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 78% 74% at 50% 46%, rgba(255, 255, 255, 0.32) 0%, transparent 65%, rgba(23, 22, 38, 0.035) 100%)',
        }}
      />
    </div>
  );
}

export function ViewportVignette() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 vignette-viewport"
    />
  );
}
