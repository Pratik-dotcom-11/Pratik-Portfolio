import {useMemo, useState} from 'react';
import {
  GALLERY_CATEGORIES,
  PERSONAL_GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from '../../data/galleryData';
import {GalleryFilters} from './GalleryFilters';
import {GalleryGrid} from './GalleryGrid';
import {GalleryHeader} from './GalleryHeader';
import {GalleryLightbox} from './GalleryLightbox';

export function PersonalGallery() {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const counts = useMemo(() => {
    const map: Record<GalleryCategory, number> = {
      All: PERSONAL_GALLERY_PHOTOS.length,
      Portraits: 0,
      Lifestyle: 0,
      Memories: 0,
    };
    for (const category of GALLERY_CATEGORIES) {
      if (category !== 'All') {
        map[category] = PERSONAL_GALLERY_PHOTOS.filter((p) => p.category === category).length;
      }
    }
    return map;
  }, []);

  const visiblePhotos = useMemo(() => {
    if (selectedCategory === 'All') return PERSONAL_GALLERY_PHOTOS;
    return PERSONAL_GALLERY_PHOTOS.filter((photo) => photo.category === selectedCategory);
  }, [selectedCategory]);

  const handleOpenPhoto = (photo: GalleryPhoto) => {
    const idx = visiblePhotos.findIndex((p) => p.id === photo.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  return (
    <section
      id="gallery"
      className="relative py-16 sm:py-24 lg:py-32 border-t border-[#E8E5EE] bg-white/35 overflow-x-clip"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#F1EEFF]/45 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <GalleryHeader />
          <GalleryFilters
            selected={selectedCategory}
            counts={counts}
            onSelect={(category) => {
              setSelectedCategory(category);
              setLightboxIndex(null);
            }}
          />
        </div>

        <div className="mt-10 sm:mt-12">
          <GalleryGrid photos={visiblePhotos} onSelectPhoto={handleOpenPhoto} />
        </div>
      </div>

      <GalleryLightbox
        photos={visiblePhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}
