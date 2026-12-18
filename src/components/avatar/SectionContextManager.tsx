import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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

interface SectionStateContextValue {
  activeSection: PortfolioSectionId;
  reaction: AvatarReaction | null;
}

interface SectionActionsContextValue {
  triggerReaction: (payload: {
    label: string;
    message: string;
    animationState?: AvatarAnimationState;
  }) => void;
  clearReaction: () => void;
}

const SectionStateContext = createContext<SectionStateContextValue>({
  activeSection: 'home',
  reaction: null,
});

const SectionActionsContext = createContext<SectionActionsContextValue>({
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
    let docHeight = document.documentElement.scrollHeight;
    let viewportMid = window.innerHeight * 0.42;

    const syncViewportMetrics = () => {
      docHeight = document.documentElement.scrollHeight;
      viewportMid = window.innerHeight * 0.42;
    };

    const sectionElements = PORTFOLIO_SECTION_ORDER.map((id) => ({
      id,
      el: document.getElementById(id),
    })).filter((item): item is {id: PortfolioSectionId; el: HTMLElement} => Boolean(item.el));

    const computeActiveSection = (): PortfolioSectionId => {
      // Near bottom of page always resolves to contact
      if (window.scrollY + window.innerHeight >= docHeight - 80) {
        return 'contact';
      }

      let bestId: PortfolioSectionId = activeSectionRef.current;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const {id, el} of sectionElements) {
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

    for (const {el} of sectionElements) {
      observer.observe(el);
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncViewportMetrics)
        : null;
    ro?.observe(document.documentElement);

    let scrollCheckTimer: number | null = null;
    let lastCheckTime = 0;
    const handleScroll = () => {
      const now = performance.now();
      if (now - lastCheckTime >= 90) {
        lastCheckTime = now;
        scheduleSectionUpdate();
        return;
      }
      if (scrollCheckTimer === null) {
        scrollCheckTimer = window.setTimeout(() => {
          scrollCheckTimer = null;
          lastCheckTime = performance.now();
          scheduleSectionUpdate();
        }, 90);
      }
    };

    const handleResize = () => {
      syncViewportMetrics();
      handleScroll();
    };

    window.addEventListener('scroll', handleScroll, {passive: true});
    window.addEventListener('resize', handleResize, {passive: true});

    return () => {
      observer.disconnect();
      ro?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (scrollCheckTimer !== null) window.clearTimeout(scrollCheckTimer);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  const stateValue = useMemo(
    () => ({activeSection, reaction}),
    [activeSection, reaction]
  );

  const actionsValue = useMemo(
    () => ({triggerReaction, clearReaction}),
    [triggerReaction, clearReaction]
  );

  return (
    <SectionActionsContext.Provider value={actionsValue}>
      <SectionStateContext.Provider value={stateValue}>
        {children}
      </SectionStateContext.Provider>
    </SectionActionsContext.Provider>
  );
}

export function useAvatarGuideActions() {
  return useContext(SectionActionsContext);
}

export function useAvatarGuide() {
  const state = useContext(SectionStateContext);
  const actions = useContext(SectionActionsContext);
  return useMemo(() => ({...state, ...actions}), [state, actions]);
}
