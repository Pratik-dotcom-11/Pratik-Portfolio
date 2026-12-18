/**
 * Locks vertical page scrolling when a modal or command palette opens without
 * triggering a horizontal layout jump from scrollbar disappearance on desktop.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  const body = document.body;
  const html = document.documentElement;
  const prevOverflow = body.style.overflow;
  const prevPaddingRight = body.style.paddingRight;

  const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
  if (scrollbarWidth > 0) {
    const computedRight = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${computedRight + scrollbarWidth}px`;
  }

  body.style.overflow = 'hidden';

  return () => {
    body.style.overflow = prevOverflow;
    body.style.paddingRight = prevPaddingRight;
  };
}
