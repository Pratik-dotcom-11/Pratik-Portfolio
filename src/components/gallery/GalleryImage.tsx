import {useState} from 'react';
import {motion} from 'motion/react';
import {Expand, Image as ImageIcon} from 'lucide-react';
import type {GalleryPhoto} from '../../data/galleryData';

interface GalleryImageProps {
  photo: GalleryPhoto;
  index: number;
  isAboveFold?: boolean;
  onOpen: (photo: GalleryPhoto) => void;
}

export function GalleryImage({
  photo,
  index,
  isAboveFold = false,
  onOpen,
}: GalleryImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const aspectRatio = photo.trimLetterbox ? '9 / 16' : `${photo.width} / ${photo.height}`;

  return (
    <motion.figure
      initial={{
        opacity: 0,
        scale: 0.965,
        clipPath: 'inset(10% 0% 0% 0% round 20px)',
      }}
      whileInView={{
        opacity: 1,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0% round 20px)',
      }}
      viewport={{once: true, amount: 0.08}}
      transition={{
        duration: 0.58,
        delay: Math.min((index % 4) * 0.06, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative"
    >
      <button
        type="button"
        onClick={() => onOpen(photo)}
        aria-label={`View photograph: ${photo.alt}`}
        className="relative block w-full overflow-hidden rounded-2xl border border-[#E8E5EE] bg-white p-1.5 sm:p-2 text-left shadow-card-editorial transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#6455E8]/45 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
      >
        <div
          className="relative w-full overflow-hidden rounded-[12px] bg-[#F1EEFF]"
          style={{aspectRatio}}
        >
          {/* Loading Placeholder */}
          {!loaded && !failed && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#F1EEFF] via-[#F8F7FA] to-[#FDF0F5]"
            />
          )}

          {!failed ? (
            <img
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading={isAboveFold ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setLoaded(true)}
              onError={() => {
                setFailed(true);
                setLoaded(true);
              }}
              className={`h-full w-full object-cover ${
                photo.objectPosition || 'object-top'
              } transition-all duration-500 ease-out ${
                loaded ? 'opacity-100' : 'opacity-0'
              } ${
                photo.trimLetterbox
                  ? 'scale-[1.13] group-hover:scale-[1.17]'
                  : 'group-hover:scale-[1.035]'
              }`}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F8F7FA] p-4 text-center">
              <ImageIcon className="h-6 w-6 text-[#6455E8] mb-2" aria-hidden="true" />
              <span className="text-xs font-medium text-[#5F5D73]">{photo.caption}</span>
            </div>
          )}

          {/* Subtle photographic scrim on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171626]/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          {/* Minimal caption & view affordance on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 translate-y-1.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <span className="text-[11px] font-medium text-white tracking-wide drop-shadow-sm">
              {photo.caption}
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/95 text-[#171626] shadow-sm">
              <Expand className="h-3.5 w-3.5 text-[#6455E8]" />
            </span>
          </div>
        </div>
      </button>
    </motion.figure>
  );
}
