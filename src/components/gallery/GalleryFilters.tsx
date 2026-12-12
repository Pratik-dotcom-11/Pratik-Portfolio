import {GALLERY_CATEGORIES, type GalleryCategory} from '../../data/galleryData';

interface GalleryFiltersProps {
  selected: GalleryCategory;
  counts: Record<GalleryCategory, number>;
  onSelect: (category: GalleryCategory) => void;
}

export function GalleryFilters({selected, counts, onSelect}: GalleryFiltersProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter personal photographs"
      className="flex overflow-x-auto sm:flex-wrap no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 items-center gap-2"
    >
      {GALLERY_CATEGORIES.map((category) => {
        const active = selected === category;
        const count = counts[category] ?? 0;

        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(category)}
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
              active
                ? 'bg-[#171626] text-white shadow-[0_8px_18px_-4px_rgba(23,22,38,0.28)]'
                : 'bg-white text-[#5F5D73] border border-[#E8E5EE] hover:text-[#171626] hover:border-[#6455E8]/45 shadow-xs'
            }`}
          >
            <span>{category}</span>
            <span
              className={`text-[11px] tabular-nums ${
                active ? 'text-[#FDE68A]' : 'text-[#5F5D73]/80'
              }`}
            >
              {String(count).padStart(2, '0')}
            </span>
          </button>
        );
      })}
    </div>
  );
}
