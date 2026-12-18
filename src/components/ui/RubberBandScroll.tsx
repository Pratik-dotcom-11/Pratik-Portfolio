import {useEffect, useRef, type ReactNode} from 'react';

interface RubberBandScrollProps {
  children: ReactNode;
  enabled?: boolean;
}

const DESKTOP_MAX_VISUAL_PX = 20;
const MOBILE_MAX_VISUAL_PX = 12;
const DESKTOP_MAX_RAW_PULL = 480;
const MOBILE_MAX_RAW_PULL = 320;
const RESISTANCE_FACTOR = 0.38;

// Exact critically-damped spring directly on visual displacement (~420ms settle, zero overshoot)
const SPRING_STIFFNESS = 230;
const SPRING_DAMPING = 30.5;
const WHEEL_IDLE_RELEASE_MS = 100;

function detectPlatformScrollCapabilities() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {hasNativeIosTouchRubberBand: false, hasNativeSafariWheelRubberBand: false};
  }
  const ua = navigator.userAgent || '';
  const isIosDevice =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafariDesktop =
    /^((?!chrome|chromium|crios|android|fxios|edg|opr).)*safari/i.test(ua) &&
    !isIosDevice;

  return {
    hasNativeIosTouchRubberBand: isIosDevice,
    hasNativeSafariWheelRubberBand: isSafariDesktop,
  };
}

function normalizeWheelDeltaY(e: WheelEvent): number {
  let dy = e.deltaY;
  if (e.deltaMode === 1) {
    dy *= 32;
  } else if (e.deltaMode === 2) {
    dy *= window.innerHeight || 800;
  }
  // Cap single burst delta so coarse mouse-wheel detents stretch progressively
  return Math.max(-96, Math.min(96, dy));
}

function canScrollableAncestorConsume(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    // Fast skip non-scrolling elements before paying getComputedStyle()
    if (node.scrollHeight > node.clientHeight + 2) {
      const overflowY = window.getComputedStyle(node).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') {
        const scrollableSpan = node.scrollHeight - node.clientHeight;
        if (deltaY < 0 && node.scrollTop > 1) return true;
        if (deltaY > 0 && node.scrollTop < scrollableSpan - 1) return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

function isBlockingOverlayActive(): boolean {
  if (typeof document === 'undefined') return false;
  if (document.body.style.overflow === 'hidden') return true;
  return Boolean(document.querySelector('[aria-modal="true"], [role="dialog"]'));
}

function isInteractiveDragOrInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('canvas, [data-no-rubberband="true"]'));
}

function computeElasticVisualOffset(rawPull: number, maxVisualPx: number): number {
  const absPull = Math.abs(rawPull);
  if (absPull < 0.05) return 0;
  const scaled = absPull * RESISTANCE_FACTOR;
  const displaced = (maxVisualPx * scaled) / (maxVisualPx + scaled);
  return rawPull >= 0 ? displaced : -displaced;
}

function invertElasticVisualOffset(visualY: number, maxVisualPx: number): number {
  const absV = Math.min(maxVisualPx - 0.5, Math.abs(visualY));
  if (absV < 0.05) return 0;
  const raw = (maxVisualPx * absV) / (RESISTANCE_FACTOR * (maxVisualPx - absV));
  return visualY >= 0 ? raw : -raw;
}

export function RubberBandScroll({children, enabled = true}: RubberBandScrollProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    const {hasNativeIosTouchRubberBand, hasNativeSafariWheelRubberBand} =
      detectPlatformScrollCapabilities();

    let rawPull = 0;
    let visualY = 0;
    let velocity = 0;
    let activeMaxVisual = DESKTOP_MAX_VISUAL_PX;
    let phase: 'idle' | 'pulling' | 'springing' = 'idle';
    let rafId = 0;
    let wheelReleaseTimer: number | null = null;
    let lastTimestamp = 0;
    let cachedMaxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const refreshMaxScroll = () => {
      cachedMaxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            refreshMaxScroll();
          })
        : null;
    resizeObserver?.observe(document.documentElement);
    resizeObserver?.observe(container);

    // Touch gesture tracking
    let touchActive = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let lastTouchY = 0;
    let touchAxis: 'none' | 'x' | 'y' = 'none';

    const clearTransformImmediately = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (wheelReleaseTimer !== null) {
        window.clearTimeout(wheelReleaseTimer);
        wheelReleaseTimer = null;
      }
      rawPull = 0;
      visualY = 0;
      velocity = 0;
      phase = 'idle';
      container.style.transform = '';
      container.style.willChange = '';
    };

    const applyVisualTransform = (nextY: number) => {
      if (Math.abs(nextY) < 0.05) {
        container.style.transform = '';
        container.style.willChange = '';
        return;
      }
      if (container.style.willChange !== 'transform') {
        container.style.willChange = 'transform';
      }
      container.style.transform = `translate3d(0, ${nextY.toFixed(2)}px, 0)`;
    };

    const stepLoop = (now: number) => {
      if (!lastTimestamp) lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      if (reducedMotion || isBlockingOverlayActive()) {
        clearTransformImmediately();
        return;
      }

      if (phase === 'springing') {
        const accel = -SPRING_STIFFNESS * visualY - SPRING_DAMPING * velocity;
        velocity += accel * dt;
        visualY += velocity * dt;

        if (Math.abs(visualY) < 0.15 && Math.abs(velocity) < 2.2) {
          clearTransformImmediately();
          return;
        }
        applyVisualTransform(visualY);
        rafId = window.requestAnimationFrame(stepLoop);
      } else if (phase === 'pulling') {
        visualY = computeElasticVisualOffset(rawPull, activeMaxVisual);
        applyVisualTransform(visualY);
        rafId = 0;
      } else {
        rafId = 0;
      }
    };

    const startSpringReturn = () => {
      if (phase === 'idle') return;
      if (phase === 'pulling') {
        visualY = computeElasticVisualOffset(rawPull, activeMaxVisual);
        rawPull = 0;
      }
      if (Math.abs(visualY) < 0.15) {
        clearTransformImmediately();
        return;
      }
      phase = 'springing';
      lastTimestamp = performance.now();
      if (!rafId) {
        rafId = window.requestAnimationFrame(stepLoop);
      }
    };

    const scheduleRenderDuringPull = () => {
      phase = 'pulling';
      if (!rafId) {
        lastTimestamp = performance.now();
        rafId = window.requestAnimationFrame(stepLoop);
      }
    };

    // Desktop mouse wheel & precision trackpad handler (O(1) fast-path during normal scroll)
    const onWheel = (e: WheelEvent) => {
      if (reducedMotion || hasNativeSafariWheelRubberBand || touchActive) return;
      if (e.ctrlKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || Math.abs(e.deltaY) < 0.2) {
        return;
      }

      const scrollTop = window.scrollY;
      // Fast O(1) exit when scrolling anywhere inside the middle of the page
      if (phase === 'idle' && scrollTop > 2.5 && scrollTop < cachedMaxScroll - 2.5) {
        return;
      }

      if (isBlockingOverlayActive()) {
        if (phase !== 'idle') clearTransformImmediately();
        return;
      }

      // Refresh exact bottom bound only when near a boundary or already pulling
      refreshMaxScroll();
      const maxScroll = cachedMaxScroll;
      const atTop = scrollTop <= 1.5;
      const atBottom = scrollTop >= maxScroll - 1.5;
      const isShortPage = maxScroll <= 2;

      if (phase === 'idle' && !atTop && !atBottom && !isShortPage) {
        return;
      }

      const dy = normalizeWheelDeltaY(e);
      if (canScrollableAncestorConsume(e.target, dy)) return;

      const currentPull =
        phase === 'springing'
          ? invertElasticVisualOffset(visualY, DESKTOP_MAX_VISUAL_PX)
          : rawPull;

      let nextPull = currentPull;
      let consumedOverscroll = false;

      if (dy < 0 && (atTop || isShortPage)) {
        // Scrolling up past top -> stretch content smoothly downward (+Y)
        nextPull = Math.min(DESKTOP_MAX_RAW_PULL, Math.max(0, currentPull) - dy * 0.85);
        consumedOverscroll = true;
      } else if (dy > 0 && (atBottom || isShortPage)) {
        // Scrolling down past bottom -> stretch content smoothly upward (-Y)
        nextPull = Math.max(-DESKTOP_MAX_RAW_PULL, Math.min(0, currentPull) - dy * 0.85);
        consumedOverscroll = true;
      } else if (currentPull > 0 && dy > 0 && atTop) {
        // Reversing back down while stretched at top -> gently relieve tension
        nextPull = Math.max(0, currentPull - dy * 1.25);
        consumedOverscroll = true;
      } else if (currentPull < 0 && dy < 0 && atBottom) {
        // Reversing back up while stretched at bottom -> gently relieve tension
        nextPull = Math.min(0, currentPull - dy * 1.25);
        consumedOverscroll = true;
      }

      if (!consumedOverscroll) return;

      activeMaxVisual = DESKTOP_MAX_VISUAL_PX;
      rawPull = nextPull;
      velocity = 0;

      if (Math.abs(rawPull) < 0.2) {
        clearTransformImmediately();
        return;
      }

      scheduleRenderDuringPull();

      if (wheelReleaseTimer !== null) {
        window.clearTimeout(wheelReleaseTimer);
      }
      wheelReleaseTimer = window.setTimeout(() => {
        wheelReleaseTimer = null;
        startSpringReturn();
      }, WHEEL_IDLE_RELEASE_MS);
    };

    // Mobile & touch overscroll handler (preserves native iOS Safari rubber-band & vertical scroll)
    const onTouchStart = (e: TouchEvent) => {
      if (reducedMotion || hasNativeIosTouchRubberBand) return;
      if (e.touches.length !== 1 || isBlockingOverlayActive()) {
        touchActive = false;
        return;
      }
      if (isInteractiveDragOrInputTarget(e.target)) {
        touchActive = false;
        return;
      }

      const t = e.touches[0];
      touchActive = true;
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      lastTouchY = t.clientY;
      touchAxis = 'none';
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchActive || reducedMotion || hasNativeIosTouchRubberBand) return;
      if (e.touches.length !== 1 || isBlockingOverlayActive()) {
        touchActive = false;
        startSpringReturn();
        return;
      }

      const t = e.touches[0];
      const totalDx = t.clientX - touchStartX;
      const totalDy = t.clientY - touchStartY;
      const stepDy = t.clientY - lastTouchY;
      lastTouchY = t.clientY;

      if (touchAxis === 'none') {
        if (Math.max(Math.abs(totalDx), Math.abs(totalDy)) < 6) return;
        if (Math.abs(totalDx) > Math.abs(totalDy) * 1.15) {
          // Horizontal swipe (e.g. skills marquee or project carousel): do not interfere
          touchAxis = 'x';
          touchActive = false;
          if (phase === 'pulling') startSpringReturn();
          return;
        }
        touchAxis = 'y';
      }

      if (touchAxis !== 'y' || Math.abs(stepDy) < 0.2) return;

      const scrollTop = window.scrollY;
      // Fast O(1) exit during mid-page vertical touch scrolling
      if (phase === 'idle' && scrollTop > 2.5 && scrollTop < cachedMaxScroll - 2.5) {
        return;
      }

      refreshMaxScroll();
      const maxScroll = cachedMaxScroll;
      const atTop = scrollTop <= 1.5;
      const atBottom = scrollTop >= maxScroll - 1.5;
      const isShortPage = maxScroll <= 2;

      if (phase === 'idle' && !atTop && !atBottom && !isShortPage) {
        return;
      }

      // Notice: swipe finger down (stepDy > 0) scrolls viewport UP (-deltaY)
      if (canScrollableAncestorConsume(e.target, -stepDy)) return;

      const currentPull =
        phase === 'springing'
          ? invertElasticVisualOffset(visualY, MOBILE_MAX_VISUAL_PX)
          : rawPull;

      let nextPull = currentPull;
      let consumedOverscroll = false;

      if (stepDy > 0 && (atTop || isShortPage)) {
        nextPull = Math.min(MOBILE_MAX_RAW_PULL, Math.max(0, currentPull) + stepDy * 0.62);
        consumedOverscroll = true;
      } else if (stepDy < 0 && (atBottom || isShortPage)) {
        nextPull = Math.max(-MOBILE_MAX_RAW_PULL, Math.min(0, currentPull) + stepDy * 0.62);
        consumedOverscroll = true;
      } else if (currentPull > 0 && stepDy < 0 && atTop) {
        nextPull = Math.max(0, currentPull + stepDy * 0.9);
        consumedOverscroll = true;
      } else if (currentPull < 0 && stepDy > 0 && atBottom) {
        nextPull = Math.min(0, currentPull + stepDy * 0.9);
        consumedOverscroll = true;
      }

      if (!consumedOverscroll) {
        if (phase === 'pulling') startSpringReturn();
        return;
      }

      activeMaxVisual = MOBILE_MAX_VISUAL_PX;
      rawPull = nextPull;
      velocity = 0;

      if (Math.abs(rawPull) < 0.2) {
        clearTransformImmediately();
        return;
      }

      scheduleRenderDuringPull();
    };

    const onTouchEnd = () => {
      if (!touchActive) return;
      touchActive = false;
      touchAxis = 'none';
      if (phase === 'pulling') {
        startSpringReturn();
      }
    };

    // Spring back smoothly if user scrolls away from the boundary via scrollbar or keyboard
    const onWindowScroll = () => {
      if (phase === 'idle') return;
      if (isBlockingOverlayActive()) {
        clearTransformImmediately();
        return;
      }
      const scrollTop = window.scrollY;
      if ((rawPull > 0 && scrollTop > 4) || (rawPull < 0 && scrollTop < cachedMaxScroll - 4)) {
        if (phase === 'pulling') {
          startSpringReturn();
        }
      }
    };

    const onMotionPreferenceChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        clearTransformImmediately();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && phase !== 'idle') {
        clearTransformImmediately();
      }
    };

    window.addEventListener('wheel', onWheel, {passive: true});
    window.addEventListener('touchstart', onTouchStart, {passive: true});
    window.addEventListener('touchmove', onTouchMove, {passive: true});
    window.addEventListener('touchend', onTouchEnd, {passive: true});
    window.addEventListener('touchcancel', onTouchEnd, {passive: true});
    window.addEventListener('scroll', onWindowScroll, {passive: true});
    window.addEventListener('resize', refreshMaxScroll, {passive: true});
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionPreferenceChange);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('resize', refreshMaxScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionPreferenceChange);
      clearTransformImmediately();
    };
  }, [enabled]);

  return (
    <div ref={containerRef} className="relative z-10">
      {children}
    </div>
  );
}
