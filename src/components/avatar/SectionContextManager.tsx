import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  PORTFOLIO_SECTION_ORDER,
  type AvatarAnimationState,
  type PortfolioSectionId,
} from '../../data/avatarConfig';

export interface AvatarReaction {
  id: number;
  label: string;
  message: string;
  animationState: AvatarAnimationState;
}

interface SectionContextValue {
  activeSection: PortfolioSectionId;
  reaction: AvatarReaction | null;
  triggerReaction: (payload: {
    label: string;
    message: string;
    animationState?: AvatarAnimationState;
  }) => void;
  clearReaction: () => void;
}

const SectionContext = createContext<SectionContextValue>({
  activeSection: 'home',
  reaction: null,
  triggerReaction: () => {},
  clearReaction: () => {},
});

interface SectionContextManagerProps {
  children: ReactNode;
}

export function SectionContextManager({children}: SectionContextManagerProps) {
  const [activeSection, setActiveSection] = useState<PortfolioSectionId>('home');
  const [reaction, setReaction] = useState<AvatarReaction | null>(null);
  const candidateRef = useRef<PortfolioSectionId>('home');
  const activeSectionRef = useRef<PortfolioSectionId>('home');
  const settleTimerRef = useRef<number | null>(null);
  const reactionCounterRef = useRef(0);

  const clearReaction = useCallback(() => {
    setReaction(null);
  }, []);

  const triggerReaction = useCallback(
    (payload: {
      label: string;
      message: string;
      animationState?: AvatarAnimationState;
    }) => {
      reactionCounterRef.current += 1;
      setReaction({
        id: reactionCounterRef.current,
        label: payload.label,
        message: payload.message,
        animationState: payload.animationState || 'celebrating',
      });
    },
    []
  );

  useEffect(() => {
    const computeActiveSection = (): PortfolioSectionId => {
      const viewportMid = window.innerHeight * 0.42;
      let bestId: PortfolioSectionId = activeSectionRef.current;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const id of PORTFOLIO_SECTION_ORDER) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();

        // Directly contains the viewport focal line
        if (rect.top <= viewportMid && rect.bottom >= viewportMid) {
          return id;
        }

        // Otherwise track closest visible edge
        const distance = Math.min(Math.abs(rect.top - viewportMid), Math.abs(rect.bottom - viewportMid));
        if (distance < bestDistance) {
          bestDistance = distance;
          bestId = id;
        }
      }

      // Near bottom of page always resolves to contact
      const docHeight = document.documentElement.scrollHeight;
      if (window.scrollY + window.innerHeight >= docHeight - 80) {
        return 'contact';
      }

      return bestId;
    };

    const scheduleSectionUpdate = () => {
      const next = computeActiveSection();
      if (next === activeSectionRef.current) {
        if (settleTimerRef.current !== null) {
          window.clearTimeout(settleTimerRef.current);
          settleTimerRef.current = null;
        }
        candidateRef.current = next;
        return;
      }

      if (candidateRef.current !== next || settleTimerRef.current === null) {
        candidateRef.current = next;
        if (settleTimerRef.current !== null) {
          window.clearTimeout(settleTimerRef.current);
        }
        // Debounce hysteresis prevents rapid re-triggers on minor scroll jitters
        settleTimerRef.current = window.setTimeout(() => {
          activeSectionRef.current = next;
          setActiveSection(next);
          setReaction(null);
          settleTimerRef.current = null;
        }, 180);
      }
    };

    const observer = new IntersectionObserver(
      () => {
        scheduleSectionUpdate();
      },
      {
        rootMargin: '-22% 0px -35% 0px',
        threshold: [0, 0.25, 0.5],
      }
    );

    const observedElements: HTMLElement[] = [];
    for (const id of PORTFOLIO_SECTION_ORDER) {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        observedElements.push(el);
      }
    }

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        scheduleSectionUpdate();
      });
    };

    window.addEventListener('scroll', handleScroll, {passive: true});
    window.addEventListener('resize', handleScroll, {passive: true});

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  return (
    <SectionContext.Provider
      value={{
        activeSection,
        reaction,
        triggerReaction,
        clearReaction,
      }}
    >
      {children}
    </SectionContext.Provider>
  );
}

export function useAvatarGuide() {
  return useContext(SectionContext);
}
