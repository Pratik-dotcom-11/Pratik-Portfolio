import {useEffect, useRef, useState} from 'react';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;
    let interactive = false;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      interactive = Boolean(
        target?.closest('a, button, input, textarea, [role="button"], [role="tab"]')
      );
    };

    const onMouseLeave = () => {
      visible = false;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;

      if (ringRef.current) {
        const scale = interactive ? 1.55 : 1;
        ringRef.current.style.opacity = visible ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${currentX - 16}px, ${currentY - 16}px, 0) scale(${scale})`;
        ringRef.current.style.borderColor = interactive
          ? 'rgba(0, 217, 255, 0.55)'
          : 'rgba(167, 139, 250, 0.35)';
      }

      if (glowRef.current) {
        glowRef.current.style.opacity = visible ? '1' : '0';
        glowRef.current.style.transform = `translate3d(${currentX - 110}px, ${currentY - 110}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, {passive: true});
    document.addEventListener('mouseleave', onMouseLeave, {passive: true});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[45] h-[220px] w-[220px] rounded-full bg-[radial-gradient(circle,rgba(120,87,255,0.11),rgba(0,217,255,0.04)_45%,transparent_70%)] opacity-0 transition-opacity duration-300"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[60] h-8 w-8 rounded-full border border-[#A78BFA]/35 opacity-0 transition-[opacity,border-color] duration-200"
      />
    </>
  );
}
