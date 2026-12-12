import {motion} from 'motion/react';
import {WordReveal} from '../ui/AnimatedText';

export function GalleryHeader() {
  return (
    <div className="max-w-3xl">
      <motion.p
        initial={{opacity: 0, y: 12}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 0.25}}
        transition={{duration: 0.4, ease: [0.16, 1, 0.3, 1]}}
        className="text-xs font-semibold tracking-[0.14em] uppercase text-[#D6336C] mb-3"
      >
        Beyond the Screen.
      </motion.p>

      <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#171626] leading-[1.1]">
        <WordReveal text="A Little More" />{' '}
        <em className="font-serif italic font-medium gradient-text-editorial pr-1">
          <WordReveal text="About Me." delay={0.14} />
        </em>
      </h2>

      <motion.p
        initial={{opacity: 0, y: 14}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 0.25}}
        transition={{duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1]}}
        className="mt-4 text-sm sm:text-base text-[#5F5D73] leading-[1.7] max-w-2xl"
      >
        Beyond the code, projects, and pixels — a collection of moments that make me who I am.
      </motion.p>
    </div>
  );
}
