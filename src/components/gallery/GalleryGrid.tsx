import {useEffect, useMemo, useRef, useState} from 'react';
import {motion, useReducedMotion, useScroll, useTransform} from 'motion/react';
import type {GalleryPhoto} from '../../data/galleryData';
import {GalleryImage} from './GalleryImage';

interface GalleryGridProps {
  photos: GalleryPhoto[];
  onSelectPhoto: (photo: GalleryPhoto) => void;
}

function useColumnCount(): 1 | 2 | 3 | 4 {
  const [cols, setCols] = useState<1 | 2 | 3 | 4>(() => {
    if (typeof window === 'undefined') return 4;
    if (window.innerWidth >= 1024) return 4;
    if (window.innerWidth >= 768) return 3;
    if (window.innerWidth >= 390) return 2;
    return 1;
  });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w >= 1024) setCols(4);
      else if (w >= 768) setCols(3);
      else if (w >= 390) setCols(2);
      else setCols(1);
    };
    update();
    window.addEventListener('resize', update, {passive: true});
    return () => window.removeEventListener('resize', update);
  }, []);

  return cols;
}

export function GalleryGrid({photos, onSelectPhoto}: GalleryGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const columnCount = useColumnCount();
  const shouldReduceMotion = useReducedMotion();

  const {scrollYProgress} = useScroll({
    target: gridRef,
    offset: ['start end', 'end start'],
  });

  // Gentle counter-directional parallax offsets for selected columns on desktop
  const parallaxFast = useTransform(scrollYProgress, [0, 1], [16, -18]);
  const parallaxGentle = useTransform(scrollYProgress, [0, 1], [-12, 14]);

  const columns = useMemo(() => {
    const buckets: Array<Array<{photo: GalleryPhoto; originalIndex: number}>> = Array.from(
      {length: columnCount},
      () => []
    );

    photos.forEach((photo, idx) => {
      buckets[idx % columnCount].push({photo, originalIndex: idx});
    });

    return buckets;
  }, [photos, columnCount]);

  const gridColsClass =
    columnCount === 4
      ? 'grid-cols-[1.22fr_0.95fr_1.14fr_0.88fr]'
      : columnCount === 3
        ? 'grid-cols-[1.15fr_0.95fr_1.05fr]'
        : columnCount === 2
          ? 'grid-cols-2'
          : 'grid-cols-1';

  return (
    <div ref={gridRef} className={`grid ${gridColsClass} gap-3.5 sm:gap-5 items-start`}>
      {columns.map((columnItems, colIdx) => {
        const useParallax = !shouldReduceMotion && columnCount >= 3;
        const yTransform =
          useParallax && colIdx === 1
            ? parallaxFast
            : useParallax && colIdx === 3
              ? parallaxGentle
              : undefined;

        const staggerTopClass =
          columnCount >= 3 && colIdx === 1
            ? 'md:pt-8 lg:pt-12'
            : columnCount === 4 && colIdx === 3
              ? 'lg:pt-6'
              : '';

        return (
          <motion.div
            key={`col-${columnCount}-${colIdx}`}
            style={yTransform ? {y: yTransform} : undefined}
            className={`flex flex-col gap-3.5 sm:gap-5 ${staggerTopClass}`}
          >
            {columnItems.map(({photo, originalIndex}) => (
              <GalleryImage
                key={photo.id}
                photo={photo}
                index={originalIndex}
                isAboveFold={originalIndex < 4}
                onOpen={onSelectPhoto}
              />
            ))}
          </motion.div>
        );
      })}
    </div>
  );
}
