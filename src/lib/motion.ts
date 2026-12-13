import type {Transition, Variants} from 'motion/react';

export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;
export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.75,
};

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 240,
  damping: 26,
  mass: 0.9,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 'some',
} as const;

export const fadeUp: Variants = {
  hidden: {opacity: 0, y: 26},
  visible: {
    opacity: 1,
    y: 0,
    transition: {duration: 0.68, ease: EASE_EDITORIAL},
  },
};

export const fadeDown: Variants = {
  hidden: {opacity: 0, y: -22},
  visible: {
    opacity: 1,
    y: 0,
    transition: {duration: 0.64, ease: EASE_EDITORIAL},
  },
};

export const fadeIn: Variants = {
  hidden: {opacity: 0},
  visible: {
    opacity: 1,
    transition: {duration: 0.62, ease: EASE_EDITORIAL},
  },
};

export const slideLeft: Variants = {
  hidden: {opacity: 0, x: -28},
  visible: {
    opacity: 1,
    x: 0,
    transition: {duration: 0.7, ease: EASE_EDITORIAL},
  },
};

export const slideRight: Variants = {
  hidden: {opacity: 0, x: 28},
  visible: {
    opacity: 1,
    x: 0,
    transition: {duration: 0.7, ease: EASE_EDITORIAL},
  },
};

// Backwards-compatible aliases
export const slideInLeft = slideLeft;
export const slideInRight = slideRight;

export const scaleReveal: Variants = {
  hidden: {opacity: 0, scale: 0.94, y: 16},
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {duration: 0.72, ease: EASE_EDITORIAL},
  },
};

export const cardReveal: Variants = {
  hidden: {opacity: 0, y: 28, scale: 0.97},
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {duration: 0.72, ease: EASE_EDITORIAL},
  },
};

export const maskReveal: Variants = {
  hidden: {y: '108%', opacity: 0},
  visible: {
    y: '0%',
    opacity: 1,
    transition: {duration: 0.76, ease: EASE_EDITORIAL},
  },
};

export const textReveal: Variants = {
  hidden: {opacity: 0, y: 18},
  visible: {
    opacity: 1,
    y: 0,
    transition: {duration: 0.64, ease: EASE_EDITORIAL},
  },
};

export const staggerChildren = (stagger = 0.1, delayChildren = 0.06): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

export const cardHover = {
  y: -4,
  transition: {duration: 0.22, ease: EASE_EDITORIAL},
};

export const pageTransition: Variants = {
  initial: {opacity: 0, y: 8},
  animate: {
    opacity: 1,
    y: 0,
    transition: {duration: 0.56, ease: EASE_EDITORIAL},
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {duration: 0.34, ease: EASE_EDITORIAL},
  },
};
