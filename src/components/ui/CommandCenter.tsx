import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  Briefcase,
  Code2,
  Compass,
  CornerDownLeft,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Gamepad2,
  Github,
  Home,
  Mail,
  Search,
  Sparkles,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {PERSONAL_INFO} from '../../data/portfolioData';
import {EASE_EDITORIAL, EASE_SMOOTH} from '../../lib/motion';
import {lockBodyScroll} from '../../lib/scrollLock';

export interface CommandCenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ready?: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenResume: () => void;
  onDownloadResume: () => void;
  onPlayGame: () => void;
}

type CommandCategory = 'Navigate' | 'Interactive' | 'Actions' | 'External';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: CommandCategory;
  keywords: string[];
  icon: ReactNode;
  badgeText?: string;
  isExternal?: boolean;
  isScrollNavigation?: boolean;
  execute: () => void;
}

interface ScoredCommand {
  item: CommandItem;
  score: number;
  matchedIndices: number[];
}

function getIsMacOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const navWithUAData = navigator as Navigator & {
    userAgentData?: {platform?: string};
  };
  const platform =
    navWithUAData.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * Lightweight deterministic fuzzy matcher supporting exact prefixes, substring hits,
 * keyword aliases, and out-of-order subsequence character matching (e.g. "skl" -> Skills).
 */
function fuzzyMatchText(query: string, text: string): {score: number; indices: number[]} | null {
  const q = query.trim().toLowerCase();
  if (!q) return {score: 0, indices: []};

  const t = text.toLowerCase();
  const exactIdx = t.indexOf(q);
  if (exactIdx !== -1) {
    const indices = Array.from({length: q.length}, (_, i) => exactIdx + i);
    const isStart = exactIdx === 0;
    const isWordStart = exactIdx > 0 && /[\s\-_/.]/.test(t[exactIdx - 1]);
    const bonus = isStart ? 130 : isWordStart ? 105 : 85;
    return {score: bonus - exactIdx * 0.25, indices};
  }

  // Ordered character subsequence match
  const indices: number[] = [];
  let qi = 0;
  let consecutive = 0;
  let maxConsecutive = 0;

  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      indices.push(ti);
      if (indices.length > 1 && indices[indices.length - 1] === indices[indices.length - 2] + 1) {
        consecutive += 1;
      } else {
        consecutive = 1;
      }
      if (consecutive > maxConsecutive) maxConsecutive = consecutive;
      qi += 1;
    }
  }

  if (qi < q.length) return null;

  const span = indices[indices.length - 1] - indices[0] + 1;
  const compactness = Math.max(0, 35 - (span - q.length) * 2);
  const wordStartHits = indices.filter(
    (idx) => idx === 0 || /[\s\-_/.]/.test(t[idx - 1])
  ).length;

  return {
    score: 30 + maxConsecutive * 8 + wordStartHits * 10 + compactness,
    indices,
  };
}

function scoreCommand(query: string, item: CommandItem): ScoredCommand | null {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {item, score: 0, matchedIndices: []};
  }

  const titleHit = fuzzyMatchText(q, item.title);
  const subtitleHit = fuzzyMatchText(q, item.subtitle);
  const categoryHit = fuzzyMatchText(q, item.category);

  let bestKeywordScore = -1;
  for (const kw of item.keywords) {
    const hit = fuzzyMatchText(q, kw);
    if (hit && hit.score > bestKeywordScore) {
      bestKeywordScore = hit.score;
    }
  }

  // Also support multi-token queries (e.g. "play game", "dl resume")
  const tokens = q.split(/\s+/).filter(Boolean);
  let multiTokenBonus = 0;
  if (tokens.length > 1) {
    const haystack = `${item.title} ${item.subtitle} ${item.category} ${item.keywords.join(' ')}`.toLowerCase();
    const allTokensMatch = tokens.every((tok) => fuzzyMatchText(tok, haystack) !== null);
    if (allTokensMatch) {
      multiTokenBonus = 65;
    } else if (!titleHit && bestKeywordScore < 0 && !subtitleHit) {
      return null;
    }
  }

  const scores = [
    titleHit ? titleHit.score + 30 : -1,
    bestKeywordScore >= 0 ? bestKeywordScore + 12 : -1,
    subtitleHit ? subtitleHit.score * 0.72 : -1,
    categoryHit ? categoryHit.score * 0.5 : -1,
    multiTokenBonus > 0 ? multiTokenBonus : -1,
  ];

  const bestScore = Math.max(...scores);
  if (bestScore < 0) return null;

  return {
    item,
    score: bestScore,
    matchedIndices: titleHit?.indices ?? [],
  };
}

const HighlightedTitle = memo(function HighlightedTitle({
  text,
  indices,
}: {
  text: string;
  indices: number[];
}) {
  if (!indices.length) return <>{text}</>;
  const hitSet = new Set(indices);
  return (
    <>
      {Array.from(text).map((char, idx) =>
        hitSet.has(idx) ? (
          <mark
            key={idx}
            className="bg-transparent text-[#6455E8] font-semibold underline decoration-[#3478F6]/45 decoration-2 underline-offset-2"
          >
            {char}
          </mark>
        ) : (
          <span key={idx}>{char}</span>
        )
      )}
    </>
  );
});

function openExternalSafely(url: string) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function scrollToSection(id: string) {
  window.requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  });
}

export const CommandCenter = memo(function CommandCenter({
  open,
  onOpenChange,
  ready = true,
  soundEnabled,
  onToggleSound,
  onOpenResume,
  onDownloadResume,
  onPlayGame,
}: CommandCenterProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [inputFocused, setInputFocused] = useState(false);
  const [isMac] = useState<boolean>(getIsMacOS);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);

  const closePalette = useCallback(
    (skipRestore = false) => {
      skipFocusRestoreRef.current = skipRestore;
      inputRef.current?.blur();
      onOpenChange(false);
    },
    [onOpenChange]
  );

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: 'home',
        title: 'Go to Home',
        subtitle: 'Hero showcase, portrait & quick intro',
        category: 'Navigate',
        keywords: ['home', 'top', 'hero', 'start', 'main', 'landing'],
        icon: <Home className="h-4 w-4" aria-hidden="true" />,
        badgeText: '#home',
        isScrollNavigation: true,
        execute: () => scrollToSection('home'),
      },
      {
        id: 'about',
        title: 'About Me',
        subtitle: 'Education, background & developer story',
        category: 'Navigate',
        keywords: ['about', 'bio', 'profile', 'jis', 'university', 'education', 'story'],
        icon: <User className="h-4 w-4" aria-hidden="true" />,
        badgeText: '#about',
        isScrollNavigation: true,
        execute: () => scrollToSection('about'),
      },
      {
        id: 'skills',
        title: 'Explore Skills',
        subtitle: 'TypeScript, React, Python, C, Supabase & PostgreSQL',
        category: 'Navigate',
        keywords: ['skills', 'tech', 'stack', 'typescript', 'react', 'python', 'tools', 'capabilities'],
        icon: <Code2 className="h-4 w-4" aria-hidden="true" />,
        badgeText: '#skills',
        isScrollNavigation: true,
        execute: () => scrollToSection('skills'),
      },
      {
        id: 'projects',
        title: 'View Projects',
        subtitle: 'CafeOS, QuantumHost, Subpilot, Mivo & Digital Diya',
        category: 'Navigate',
        keywords: ['projects', 'work', 'portfolio', 'cafeos', 'quantumhost', 'subpilot', 'mivo', 'diya'],
        icon: <FolderKanban className="h-4 w-4" aria-hidden="true" />,
        badgeText: '#projects',
        isScrollNavigation: true,
        execute: () => scrollToSection('projects'),
      },
      {
        id: 'experience',
        title: 'View Experience',
        subtitle: 'Smart India Hackathon, academics & engineering timeline',
        category: 'Navigate',
        keywords: ['experience', 'timeline', 'hackathon', 'sih', 'journey', 'career'],
        icon: <Briefcase className="h-4 w-4" aria-hidden="true" />,
        badgeText: '#experience',
        isScrollNavigation: true,
        execute: () => scrollToSection('experience'),
      },
      {
        id: 'hobbies',
        title: 'Explore Hobbies',
        subtitle: 'Photography, chess, anime & gaming beyond the code',
        category: 'Navigate',
        keywords: ['hobbies', 'interests', 'beyond', 'chess', 'anime', 'photography', 'gaming'],
        icon: <Compass className="h-4 w-4" aria-hidden="true" />,
        badgeText: '#beyond-the-code',
        isScrollNavigation: true,
        execute: () => scrollToSection('beyond-the-code'),
      },
      {
        id: 'stickman-game',
        title: 'Play Stickman Game',
        subtitle: "Jump to Pratik's Stickman Run & start running",
        category: 'Interactive',
        keywords: ['play', 'stickman', 'game', 'runner', 'dino', 'arcade', 'mini-game'],
        icon: <Gamepad2 className="h-4 w-4" aria-hidden="true" />,
        badgeText: 'Arcade',
        isScrollNavigation: true,
        execute: () => onPlayGame(),
      },
      {
        id: 'contact',
        title: 'Contact Me',
        subtitle: 'Send a message, copy email or reach out directly',
        category: 'Navigate',
        keywords: ['contact', 'email', 'message', 'hire', 'connect', 'reach'],
        icon: <Mail className="h-4 w-4" aria-hidden="true" />,
        badgeText: '#contact',
        isScrollNavigation: true,
        execute: () => scrollToSection('contact'),
      },
      {
        id: 'github',
        title: 'Open GitHub',
        subtitle: 'Visit Pratik-dotcom-11 repositories & profile',
        category: 'External',
        keywords: ['github', 'git', 'repos', 'code', 'source', 'open source'],
        icon: <Github className="h-4 w-4" aria-hidden="true" />,
        badgeText: 'GitHub',
        isExternal: true,
        execute: () => openExternalSafely(PERSONAL_INFO.links.github),
      },
      {
        id: 'download-resume',
        title: 'Download Resume',
        subtitle: 'Save Pratik_Ghosh_Resume.pdf directly',
        category: 'Actions',
        keywords: ['download', 'resume', 'cv', 'pdf', 'save'],
        icon: <Download className="h-4 w-4" aria-hidden="true" />,
        badgeText: 'PDF',
        execute: () => onDownloadResume(),
      },
      {
        id: 'preview-resume',
        title: 'Preview Resume',
        subtitle: 'Open interactive PDF resume viewer',
        category: 'Actions',
        keywords: ['preview', 'view', 'resume', 'cv', 'pdf', 'read'],
        icon: <FileText className="h-4 w-4" aria-hidden="true" />,
        badgeText: 'Viewer',
        isScrollNavigation: true,
        execute: () => onOpenResume(),
      },
      {
        id: 'toggle-sound',
        title: 'Toggle Sound',
        subtitle: soundEnabled
          ? 'Game sound effects are currently On — click to mute'
          : 'Game sound effects are currently Off — click to enable',
        category: 'Actions',
        keywords: ['toggle', 'sound', 'audio', 'mute', 'unmute', 'volume', 'sfx', 'effects'],
        icon: soundEnabled ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        ),
        badgeText: soundEnabled ? 'Sound On' : 'Sound Off',
        execute: () => onToggleSound(),
      },
    ],
    [onDownloadResume, onOpenResume, onPlayGame, onToggleSound, soundEnabled]
  );

  const filteredResults = useMemo<ScoredCommand[]>(() => {
    if (!open) return [];
    const scored = commands
      .map((cmd) => scoreCommand(query, cmd))
      .filter((entry): entry is ScoredCommand => entry !== null);

    if (query.trim()) {
      scored.sort((a, b) => b.score - a.score);
    }
    return scored;
  }, [commands, open, query]);

  // Keep activeIndex valid when search results shrink
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (activeIndex >= filteredResults.length && filteredResults.length > 0) {
      setActiveIndex(filteredResults.length - 1);
    }
  }, [activeIndex, filteredResults.length]);

  // Scroll highlighted option cleanly into view when navigating with arrow keys
  useEffect(() => {
    if (!open || filteredResults.length === 0) return;
    const activeCmd = filteredResults[activeIndex];
    if (!activeCmd) return;
    const optionEl = listRef.current?.querySelector<HTMLElement>(
      `[data-command-id="${activeCmd.item.id}"]`
    );
    optionEl?.scrollIntoView({block: 'nearest'});
  }, [activeIndex, filteredResults, open]);

  // Single global Ctrl+K / Cmd+K shortcut listener (never hijacks unrelated form fields)
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (!ready) return;

      const isCommandShortcut =
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === 'k';

      if (isCommandShortcut) {
        const target = e.target as HTMLElement | null;
        const isTypingInFormField = Boolean(
          target &&
            (target.tagName === 'INPUT' ||
              target.tagName === 'TEXTAREA' ||
              target.tagName === 'SELECT' ||
              target.isContentEditable)
        );

        // Allow toggling closed when inside our own Command Center input; ignore unrelated form fields when closed
        if (!open && isTypingInFormField) {
          return;
        }

        // Do not stack on top of an already-open modal dialog (e.g., Resume viewer or Project Playground)
        if (!open && document.querySelector('[aria-modal="true"], [role="dialog"]')) {
          return;
        }

        e.preventDefault();
        e.stopPropagation();
        if (open) {
          closePalette(false);
        } else {
          onOpenChange(true);
        }
        return;
      }

      if (open && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closePalette(false);
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [closePalette, onOpenChange, open, ready]);

  // Body scroll lock, input focus (deferred past entrance spring on coarse/mobile touchscreens so virtual keyboard doesn't stutter animation), and safe focus restoration
  useEffect(() => {
    if (!open) return;

    skipFocusRestoreRef.current = false;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockBodyScroll();

    const isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    let rafId = 0;
    let mobileTimer = 0;
    if (isCoarsePointer) {
      mobileTimer = window.setTimeout(() => {
        inputRef.current?.focus({preventScroll: true});
      }, 220);
    } else {
      rafId = window.requestAnimationFrame(() => {
        inputRef.current?.focus({preventScroll: true});
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (mobileTimer) window.clearTimeout(mobileTimer);
      unlockScroll();
      setQuery('');
      setActiveIndex(0);
      setInputFocused(false);

      if (!skipFocusRestoreRef.current) {
        const prev = lastFocusedRef.current;
        if (prev && document.contains(prev)) {
          prev.focus({preventScroll: true});
        }
      }
    };
  }, [open]);

  const executeCommand = useCallback(
    (item: CommandItem) => {
      const shouldSkipFocusRestore = Boolean(item.isScrollNavigation);
      closePalette(shouldSkipFocusRestore);
      window.requestAnimationFrame(() => {
        item.execute();
      });
    },
    [closePalette]
  );

  // Scoped keyboard navigation inside Command Center dialog (arrows, Enter, Tab trap)
  const handleDialogKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredResults.length === 0) return;
        setActiveIndex((prev) => (prev + 1) % filteredResults.length);
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredResults.length === 0) return;
        setActiveIndex((prev) => (prev - 1 + filteredResults.length) % filteredResults.length);
        return;
      }

      if (e.key === 'Enter') {
        // Allow Enter on Clear/Close buttons to perform their native button action unless focus is in input/listbox
        const target = e.target as HTMLElement | null;
        if (target && target.tagName === 'BUTTON' && target.dataset.commandControl === 'true') {
          return;
        }
        if (filteredResults.length === 0) return;
        e.preventDefault();
        e.stopPropagation();
        const selected = filteredResults[activeIndex] ?? filteredResults[0];
        if (selected) {
          executeCommand(selected.item);
        }
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [activeIndex, executeCommand, filteredResults]
  );

  const activeCommandId = filteredResults[activeIndex]?.item.id;
  const shortcutLabel = isMac ? '⌘K' : 'Ctrl K';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="pratik-command-center-backdrop"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: {duration: prefersReducedMotion ? 0.08 : 0.16, ease: EASE_SMOOTH},
          }}
          transition={{duration: prefersReducedMotion ? 0.08 : 0.2, ease: EASE_SMOOTH}}
          onClick={() => closePalette(false)}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#15172C]/40 backdrop-blur-[5px] px-3 pt-[6vh] pb-4 sm:px-6 sm:pt-[11vh] overflow-y-auto overscroll-contain will-change-[opacity] transform-gpu"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-center-title"
            data-command-center="true"
            initial={
              prefersReducedMotion
                ? {opacity: 0}
                : {opacity: 0, scale: 0.965, y: -10}
            }
            animate={
              prefersReducedMotion
                ? {opacity: 1}
                : {opacity: 1, scale: 1, y: 0}
            }
            exit={
              prefersReducedMotion
                ? {opacity: 0}
                : {
                    opacity: 0,
                    scale: 0.97,
                    y: -8,
                    transition: {duration: 0.16, ease: EASE_SMOOTH},
                  }
            }
            transition={
              prefersReducedMotion
                ? {duration: 0.1}
                : {
                    type: 'spring',
                    stiffness: 380,
                    damping: 32,
                    mass: 0.76,
                    opacity: {duration: 0.18, ease: EASE_SMOOTH},
                  }
            }
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleDialogKeyDown}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/85 bg-[#F7F8FC]/[0.97] ring-1 ring-[#E7E9F1] shadow-[0_32px_90px_-18px_rgba(21,23,44,0.34),0_0_0_1px_rgba(100,85,232,0.09)] transform-gpu will-change-[transform,opacity]"
          >
            {/* Top Electric Indigo -> Vivid Blue accent hairline */}
            <div
              aria-hidden="true"
              className="h-[2.5px] w-full bg-gradient-to-r from-[#6455E8] via-[#3478F6] to-[#B6A7FF]"
            />

            {/* Header Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E7E9F1]/90 bg-white/75 px-4 py-2.5 sm:px-5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#6455E8]/12 to-[#3478F6]/15 text-[#6455E8] ring-1 ring-[#B6A7FF]/45">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <h2
                  id="command-center-title"
                  className="font-display text-xs sm:text-sm font-semibold tracking-tight text-[#15172C] truncate"
                >
                  Pratik Command Center
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <kbd className="hidden sm:inline-flex items-center rounded-md border border-[#E7E9F1] bg-[#F7F8FC] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#64748B]">
                  {shortcutLabel}
                </kbd>
                <button
                  type="button"
                  data-command-control="true"
                  onClick={() => closePalette(false)}
                  aria-label="Close command center"
                  className="inline-flex h-8 min-w-[32px] items-center justify-center gap-1 rounded-lg border border-[#E7E9F1] bg-white px-2 text-[11px] font-medium text-[#64748B] hover:border-[#6455E8]/40 hover:text-[#15172C] active:scale-95 transition-[transform,border-color,color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                >
                  <span className="hidden sm:inline">Esc</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Visible Animated Search Input */}
            <div className="relative border-b border-[#E7E9F1] bg-white/90 px-4 py-3 sm:px-5">
              <div
                className={`relative flex items-center gap-3 rounded-xl border bg-white px-3.5 py-2.5 transition-[border-color,box-shadow] duration-200 ${
                  inputFocused
                    ? 'border-[#6455E8]/60 shadow-[0_0_0_3px_rgba(100,85,232,0.11),0_6px_20px_-8px_rgba(52,120,246,0.22)]'
                    : 'border-[#E7E9F1] shadow-2xs'
                }`}
              >
                <Search
                  className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                    inputFocused ? 'text-[#6455E8]' : 'text-[#64748B]'
                  }`}
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  role="combobox"
                  aria-expanded={true}
                  aria-autocomplete="list"
                  aria-controls="command-center-listbox"
                  aria-activedescendant={
                    activeCommandId ? `command-option-${activeCommandId}` : undefined
                  }
                  aria-label="Search portfolio sections and commands"
                  placeholder="Search sections, actions, or type a command..."
                  className="w-full bg-transparent text-sm sm:text-[15px] text-[#15172C] placeholder:text-[#64748B]/75 focus:outline-none"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    data-command-control="true"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                    className="inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-xs font-medium text-[#64748B] hover:bg-[#F7F8FC] hover:text-[#15172C] transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Subtle animated focus underline bar */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  scaleX: inputFocused ? 1 : 0,
                  opacity: inputFocused ? 1 : 0,
                }}
                transition={{duration: prefersReducedMotion ? 0.06 : 0.22, ease: EASE_EDITORIAL}}
                className="pointer-events-none absolute bottom-0 left-5 right-5 h-[2px] origin-center rounded-full bg-gradient-to-r from-[#6455E8] via-[#3478F6] to-[#B6A7FF]"
              />
            </div>

            {/* Results List */}
            <div
              ref={listRef}
              id="command-center-listbox"
              role="listbox"
              aria-label="Available commands"
              className="max-h-[54dvh] sm:max-h-[452px] overflow-y-auto overscroll-contain p-2.5 sm:p-3 space-y-1 bg-[#F7F8FC]/65"
            >
              {filteredResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E9F1] bg-white text-[#6455E8] shadow-2xs">
                    <Search className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-display text-base font-semibold text-[#15172C]">
                    No matching commands
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                    Try &ldquo;skills&rdquo;, &ldquo;projects&rdquo;, &ldquo;stickman&rdquo;,
                    &ldquo;resume&rdquo;, or &ldquo;sound&rdquo;.
                  </p>
                  <button
                    type="button"
                    data-command-control="true"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    className="mt-4 inline-flex items-center rounded-xl border border-[#E7E9F1] bg-white px-4 py-2 min-h-[40px] text-xs font-medium text-[#15172C] hover:border-[#6455E8]/45 transition-colors cursor-pointer"
                  >
                    Show all commands
                  </button>
                </div>
              ) : (
                filteredResults.map((entry, idx) => {
                  const {item, matchedIndices} = entry;
                  const isActive = idx === activeIndex;

                  return (
                    <button
                      key={item.id}
                      id={`command-option-${item.id}`}
                      data-command-id={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeCommand(item)}
                      className={`group relative flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 sm:px-3.5 sm:py-3 min-h-[52px] text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                        isActive ? 'text-[#15172C]' : 'text-[#5F5D73] hover:text-[#15172C]'
                      }`}
                    >
                      {/* Animated Active Surface Highlight */}
                      {isActive && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : 'command-active-row'}
                          transition={{type: 'spring', stiffness: 460, damping: 36}}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl border border-[#B6A7FF]/60 bg-white shadow-[0_6px_18px_-8px_rgba(100,85,232,0.22)]"
                        />
                      )}

                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-[border-color,background-color,color] duration-150 ${
                            isActive
                              ? 'border-[#6455E8]/35 bg-gradient-to-br from-[#6455E8]/12 to-[#3478F6]/14 text-[#6455E8]'
                              : 'border-[#E7E9F1] bg-white/90 text-[#64748B] group-hover:border-[#B6A7FF]/50 group-hover:text-[#6455E8]'
                          }`}
                        >
                          {item.icon}
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold tracking-tight text-[#15172C] truncate">
                              <HighlightedTitle text={item.title} indices={matchedIndices} />
                            </span>
                            {item.isExternal && (
                              <ExternalLink
                                className="h-3.5 w-3.5 shrink-0 text-[#3478F6]"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <p className="text-xs text-[#64748B] truncate">{item.subtitle}</p>
                        </div>
                      </div>

                      <div className="relative z-10 flex items-center gap-2 shrink-0">
                        <span
                          className={`hidden sm:inline text-[11px] font-medium ${
                            isActive ? 'text-[#3478F6]' : 'text-[#64748B]'
                          }`}
                        >
                          {item.category}
                          {item.badgeText ? ` · ${item.badgeText}` : ''}
                        </span>
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-[transform,opacity,border-color,background-color,color] duration-150 ${
                            isActive
                              ? 'border-[#6455E8]/35 bg-[#F1EEFF] text-[#6455E8] opacity-100 translate-x-0'
                              : 'border-transparent bg-transparent text-[#64748B] opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0'
                          }`}
                          aria-hidden="true"
                        >
                          <CornerDownLeft className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Keyboard Hints */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E9F1]/90 bg-white/85 px-4 py-2.5 sm:px-5 text-[11px] text-[#64748B]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-[#E7E9F1] bg-[#F7F8FC] px-1.5 py-0.5 font-mono text-[10px] text-[#15172C]">
                    ↑↓
                  </kbd>
                  <span>Navigate</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-[#E7E9F1] bg-[#F7F8FC] px-1.5 py-0.5 font-mono text-[10px] text-[#15172C]">
                    Enter
                  </kbd>
                  <span>Run</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <kbd className="rounded border border-[#E7E9F1] bg-[#F7F8FC] px-1.5 py-0.5 font-mono text-[10px] text-[#15172C]">
                    Esc
                  </kbd>
                  <span>Close</span>
                </span>
              </div>

              <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
                {filteredResults.length} {filteredResults.length === 1 ? 'command' : 'commands'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
