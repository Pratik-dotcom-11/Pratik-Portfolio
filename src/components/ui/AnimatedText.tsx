import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';

interface MaskRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  active?: boolean;
}

export function MaskReveal({
  children,
  delay = 0,
  className = '',
  active = true,
}: MaskRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <span className={`inline-block ${className}`}>{children}</span>;
  }

  return (
    <span className={`inline-block overflow-hidden align-bottom py-2.5 -my-2.5 pr-1 -mr-1 ${className}`}>
      <motion.span
        initial={{y: '105%', opacity: 0}}
        animate={active ? {y: '0%', opacity: 1} : {y: '105%', opacity: 0}}
        transition={{duration: 0.56, delay, ease: [0.16, 1, 0.3, 1]}}
        className="inline-block will-change-transform"
      >
        {children}
      </motion.span>
    </span>
  );
}

interface CharRevealProps {
  text: string;
  delay?: number;
  className?: string;
  active?: boolean;
}

export function CharReveal({
  text,
  delay = 0,
  className = '',
  active = true,
}: CharRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const chars = Array.from(text);

  return (
    <span aria-label={text} className={className}>
      {chars.map((char, idx) => (
        <motion.span
          key={`${idx}-${char}`}
          aria-hidden="true"
          initial={{opacity: 0, y: 8}}
          animate={active ? {opacity: 1, y: 0} : {opacity: 0, y: 8}}
          transition={{
            duration: 0.32,
            delay: delay + idx * 0.022,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block will-change-transform"
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </span>
  );
}

interface WordRevealProps {
  text: string;
  delay?: number;
  stagger?: number;
  className?: string;
  inView?: boolean;
  active?: boolean;
}

export function WordReveal({
  text,
  delay = 0,
  stagger = 0.035,
  className = '',
  inView = false,
  active = true,
}: WordRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(' ');

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span aria-label={text} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${idx}-${word}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom mr-[0.26em]"
        >
          <motion.span
            initial={{y: '100%', opacity: 0}}
            {...(inView
              ? {
                  whileInView: {y: '0%', opacity: 1},
                  viewport: {once: true, amount: 'some'},
                }
              : {
                  animate: active ? {y: '0%', opacity: 1} : {y: '100%', opacity: 0},
                })}
            transition={{
              duration: 0.48,
              delay: delay + idx * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block will-change-transform"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface RotatingSubtitleProps {
  phrases: string[];
  intervalMs?: number;
  className?: string;
}

export function RotatingSubtitle({
  phrases,
  intervalMs = 2800,
  className = '',
}: RotatingSubtitleProps) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || phrases.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [phrases.length, intervalMs, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <span className={className}>{phrases[0]}</span>;
  }

  return (
    <span className={`relative inline-flex overflow-hidden align-middle py-1 -my-1 pr-2 ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={phrases[index]}
          initial={{opacity: 0, y: 10}}
          animate={{opacity: 1, y: 0}}
          exit={{opacity: 0, y: -10}}
          transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
          className="inline-block will-change-transform"
        >
          {phrases[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
