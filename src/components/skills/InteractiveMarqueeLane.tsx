import {memo, useEffect, useMemo, useRef, useState} from 'react';
import {useReducedMotion} from 'motion/react';
import type {SkillItem} from '../../types/portfolio';
import {getSkillBrandAccent, SkillBrandLogo} from './SkillBrandLogo';

interface InteractiveMarqueeLaneProps {
  groupId: string;
  items: SkillItem[];
  direction: 'left' | 'right';
  durationSec: number;
  isVisible: boolean;
  theme: {
    accentText: string;
    dotBg: string;
    hoverBorder: string;
  };
}

function wrapOffset(value: number, span: number): number {
  if (span <= 0) return 0;
  let wrapped = value % span;
  if (wrapped > 0) wrapped -= span;
  return wrapped;
}

export const InteractiveMarqueeLane = memo(function InteractiveMarqueeLane({
  groupId,
  items,
  direction,
  durationSec,
  isVisible,
  theme,
}: InteractiveMarqueeLaneProps) {
  const prefersReducedMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const repeatedHalf = useMemo(() => {
    const repeatCount = Math.max(2, Math.ceil(8 / items.length));
    return Array.from({length: repeatCount}, () => items).flat();
  }, [items]);

  // Mutable animation & gesture refs for locked 60fps compositor updates without React re-renders
  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);
  const currentVelocityRef = useRef(0);
  const flickVelocityRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isDraggingHorizRef = useRef(false);

  const activePointerIdRef = useRef<number | null>(null);
  const pointerTypeRef = useRef<string>('mouse');
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const lastXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const gestureLockedAxisRef = useRef<'none' | 'x' | 'y'>('none');

  // Measure half-track width responsively so wrapping stays seamless across resizes/filter changes
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      const nextHalf = track.scrollWidth / 2;
      if (nextHalf > 0) {
        halfWidthRef.current = nextHalf;
        if (offsetRef.current === 0 && direction === 'right') {
          offsetRef.current = -nextHalf * 0.5;
        } else {
          offsetRef.current = wrapOffset(offsetRef.current, nextHalf);
        }
        track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [groupId, items.length, direction]);

  const resumeLoopRef = useRef<(() => void) | null>(null);

  // Core GPU rAF loop: runs ONLY when visible & active, yielding cleanly to hover/touch/visibility
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let lastTimestamp = performance.now();

    const shouldRun = () => {
      if (prefersReducedMotion || !isVisible || document.hidden || halfWidthRef.current <= 0) {
        return false;
      }
      if (isTouchingRef.current || isHoveredRef.current) {
        return false;
      }
      return true;
    };

    const step = (now: number) => {
      rafId = 0;
      if (!shouldRun()) return;

      const rawDt = (now - lastTimestamp) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      lastTimestamp = now;

      const halfWidth = halfWidthRef.current;
      const baseAutoSpeed = (halfWidth / durationSec) * (direction === 'right' ? 1 : -1);

      // Decay any finger-flick momentum smoothly while easing velocity back to autoSpeed
      if (Math.abs(flickVelocityRef.current) > 2) {
        flickVelocityRef.current *= Math.pow(0.04, dt);
        currentVelocityRef.current = baseAutoSpeed + flickVelocityRef.current;
      } else {
        flickVelocityRef.current = 0;
        const easeRate = Math.min(1, dt * 6.5);
        currentVelocityRef.current +=
          (baseAutoSpeed - currentVelocityRef.current) * easeRate;
      }

      if (Math.abs(currentVelocityRef.current) > 0.1) {
        offsetRef.current = wrapOffset(
          offsetRef.current + currentVelocityRef.current * dt,
          halfWidth
        );
        track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      if (shouldRun()) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const ensureRunning = () => {
      if (!rafId && shouldRun()) {
        lastTimestamp = performance.now();
        rafId = window.requestAnimationFrame(step);
      }
    };
    resumeLoopRef.current = ensureRunning;

    const onVisibilityChange = () => {
      if (!document.hidden) ensureRunning();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    ensureRunning();
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resumeLoopRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [direction, durationSec, isVisible, prefersReducedMotion]);

  const endTouchOrDrag = (applyFlick: boolean) => {
    isTouchingRef.current = false;
    isDraggingHorizRef.current = false;
    activePointerIdRef.current = null;
    gestureLockedAxisRef.current = 'none';
    setIsDraggingUI(false);

    if (applyFlick) {
      // If user hasn't moved in the last 90ms before lifting finger, treat as stationary hold-release
      const sinceLastMove = performance.now() - lastMoveTimeRef.current;
      if (sinceLastMove > 90) {
        flickVelocityRef.current = 0;
      }
      // Clamp extreme flick speeds for comfortable readability
      const maxFlick = 1400;
      flickVelocityRef.current = Math.max(
        -maxFlick,
        Math.min(maxFlick, flickVelocityRef.current)
      );
      currentVelocityRef.current = flickVelocityRef.current;
    } else {
      flickVelocityRef.current = 0;
      currentVelocityRef.current = 0;
    }
    resumeLoopRef.current?.();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    activePointerIdRef.current = e.pointerId;
    pointerTypeRef.current = e.pointerType;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    lastXRef.current = e.clientX;
    lastMoveTimeRef.current = performance.now();
    gestureLockedAxisRef.current = 'none';

    // Immediately pause auto-animation while touching or holding
    isTouchingRef.current = true;
    flickVelocityRef.current = 0;
    currentVelocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;

    const totalDx = e.clientX - startXRef.current;
    const totalDy = e.clientY - startYRef.current;

    if (gestureLockedAxisRef.current === 'none') {
      if (Math.abs(totalDx) < 5 && Math.abs(totalDy) < 5) return;

      if (Math.abs(totalDy) > Math.abs(totalDx) * 1.15) {
        // User is scrolling vertically; release horizontal lock so page scroll is unobstructed
        gestureLockedAxisRef.current = 'y';
        isTouchingRef.current = false;
        activePointerIdRef.current = null;
        resumeLoopRef.current?.();
        return;
      }

      gestureLockedAxisRef.current = 'x';
      isDraggingHorizRef.current = true;
      setIsDraggingUI(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture isn't supported
      }
    }

    if (gestureLockedAxisRef.current !== 'x') return;

    const now = performance.now();
    const dx = e.clientX - lastXRef.current;
    const dtMs = Math.max(4, now - lastMoveTimeRef.current);

    lastXRef.current = e.clientX;
    lastMoveTimeRef.current = now;

    const halfWidth = halfWidthRef.current;
    if (halfWidth > 0 && trackRef.current) {
      offsetRef.current = wrapOffset(offsetRef.current + dx, halfWidth);
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }

    // Smooth exponential moving average of drag velocity (px/sec) for inertial glide
    const instantVx = (dx / dtMs) * 1000;
    flickVelocityRef.current = flickVelocityRef.current * 0.45 + instantVx * 0.55;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const wasHorizontalDrag = gestureLockedAxisRef.current === 'x';
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore capture release errors
    }
    endTouchOrDrag(wasHorizontalDrag);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    endTouchOrDrag(false);
  };

  // Support desktop two-finger trackpad horizontal scroll smoothly too
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
    const halfWidth = halfWidthRef.current;
    if (halfWidth > 0 && trackRef.current) {
      offsetRef.current = wrapOffset(offsetRef.current - e.deltaX, halfWidth);
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
  };

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onWheel={handleWheel}
      onDragStart={(e) => e.preventDefault()}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          isHoveredRef.current = true;
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') {
          isHoveredRef.current = false;
          if (activePointerIdRef.current === e.pointerId && !isDraggingHorizRef.current) {
            endTouchOrDrag(false);
          } else {
            resumeLoopRef.current?.();
          }
        }
      }}
      aria-label="Touchable skill marquee — drag sideways to browse, release to resume"
      className={`marquee-viewport relative overflow-hidden py-4 touch-pan-y select-none ${
        isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Lightweight static edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-14 bg-gradient-to-r from-[#F8F7FA] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-14 bg-gradient-to-l from-[#F8F7FA] to-transparent"
      />

      <div ref={trackRef} className="flex w-max will-change-transform transform-gpu">
        {[0, 1].map((halfIdx) => (
          <div
            key={halfIdx}
            aria-hidden={halfIdx === 1}
            className="flex shrink-0 items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5"
          >
            {repeatedHalf.map((item, itemIdx) => {
              const accent = getSkillBrandAccent(item.name);
              const isPracticed = item.tier === 'Core & Practiced';

              return (
                <article
                  key={`${groupId}-${halfIdx}-${itemIdx}-${item.name}`}
                  className={`group/card relative w-[208px] sm:w-[236px] shrink-0 rounded-3xl p-5 bg-white border border-[#E8E5EE] shadow-card-editorial flex flex-col items-center text-center transition-transform duration-300 lg:hover:-translate-y-1.5 ${theme.hoverBorder}`}
                >
                  {/* Official Graphical Logo Showcase Pedestal */}
                  <div className="relative flex items-center justify-center">
                    <div
                      className={`relative h-[72px] w-[72px] rounded-2xl border flex items-center justify-center shadow-[0_6px_16px_-8px_rgba(23,22,38,0.14)] transition-transform duration-300 ease-out lg:group-hover/card:scale-110 lg:group-hover/card:-rotate-2 ${accent.pedestalBg} ${accent.pedestalBorder}`}
                    >
                      <SkillBrandLogo name={item.name} className="h-11 w-11" />
                    </div>
                  </div>

                  <h4 className="mt-4 font-display text-base sm:text-[17px] font-semibold tracking-[-0.015em] text-[#171626]">
                    {item.name}
                  </h4>

                  <p
                    className={`mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium ${
                      isPracticed ? theme.accentText : 'text-[#B45309]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        isPracticed ? theme.dotBg : 'bg-[#D97706]'
                      }`}
                    />
                    <span>{item.tier}</span>
                  </p>

                  <p className="mt-2.5 text-xs text-[#5F5D73] leading-[1.55] line-clamp-2">
                    {item.note}
                  </p>
                </article>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
});
