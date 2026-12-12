export type GalleryCategory = 'All' | 'Portraits' | 'Lifestyle' | 'Memories';

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  category: Exclude<GalleryCategory, 'All'>;
  caption:
    | 'Personal Moments'
    | 'Life Outside Coding'
    | 'Memories'
    | 'Everyday Moments'
    | 'Behind the Journey';
  objectPosition?: string;
  trimLetterbox?: boolean;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Portraits',
  'Lifestyle',
  'Memories',
];

export const PERSONAL_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-01',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.00.58_PM_7be1da57.jpeg',
    alt: 'Pratik Ghosh side-profile portrait illuminated by warm golden window light',
    width: 899,
    height: 1599,
    category: 'Portraits',
    caption: 'Personal Moments',
    objectPosition: 'object-[50%_22%]',
  },
  {
    id: 'photo-02',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.03_PM__2__b8511bc1.jpeg',
    alt: 'Pratik Ghosh silhouetted against golden-hour ocean waves at sunset',
    width: 1280,
    height: 1280,
    category: 'Memories',
    caption: 'Memories',
    objectPosition: 'object-[50%_28%]',
  },
  {
    id: 'photo-03',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.02.29_PM_00927809.jpeg',
    alt: 'Pratik Ghosh in a striped linen shirt and sunglasses in bright outdoor sunlight',
    width: 928,
    height: 1599,
    category: 'Portraits',
    caption: 'Everyday Moments',
    objectPosition: 'object-[50%_20%]',
  },
  {
    id: 'photo-04',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.03.11_PM_ed53276c.jpeg',
    alt: 'Pratik Ghosh standing in front of an illuminated geometric grid installation',
    width: 900,
    height: 1600,
    category: 'Lifestyle',
    caption: 'Life Outside Coding',
    objectPosition: 'object-[50%_18%]',
  },
  {
    id: 'photo-05',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.00.58_PM__2__bcf0e233.jpeg',
    alt: 'Pratik Ghosh casual indoor mirror portrait in a dark collared shirt',
    width: 1080,
    height: 1156,
    category: 'Portraits',
    caption: 'Personal Moments',
    objectPosition: 'object-[50%_20%]',
  },
  {
    id: 'photo-06',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.00_PM_8430ae6f.jpeg',
    alt: 'Pratik Ghosh standing across the green lawn facing a heritage white marble monument',
    width: 720,
    height: 1600,
    category: 'Memories',
    caption: 'Memories',
    objectPosition: 'object-center',
    trimLetterbox: true,
  },
  {
    id: 'photo-07',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.02_PM_96fc7369.jpeg',
    alt: 'Pratik Ghosh standing beneath tall white classical architectural columns',
    width: 855,
    height: 1600,
    category: 'Memories',
    caption: 'Behind the Journey',
    objectPosition: 'object-[50%_25%]',
  },
  {
    id: 'photo-08',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.04_PM_f5b9c3c1.jpeg',
    alt: 'Pratik Ghosh seated along dark coastal boulders beside evening ocean surf',
    width: 1280,
    height: 1280,
    category: 'Memories',
    caption: 'Memories',
    objectPosition: 'object-[50%_30%]',
  },
  {
    id: 'photo-09',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.00.59_PM_01f39553.jpeg',
    alt: 'Pratik Ghosh in a patterned kurta standing inside an arched heritage corridor',
    width: 663,
    height: 625,
    category: 'Portraits',
    caption: 'Everyday Moments',
    objectPosition: 'object-[50%_18%]',
  },
  {
    id: 'photo-10',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.03_PM_00d25209.jpeg',
    alt: 'Pratik Ghosh leaning casually against a sunlit railing in dark shirt and cream trousers',
    width: 906,
    height: 1599,
    category: 'Lifestyle',
    caption: 'Everyday Moments',
    objectPosition: 'object-[50%_20%]',
  },
  {
    id: 'photo-11',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.00.59_PM__1__b2ac11e0.jpeg',
    alt: 'Pratik Ghosh standing on wide steps in a striped shirt and white trousers',
    width: 742,
    height: 1281,
    category: 'Lifestyle',
    caption: 'Life Outside Coding',
    objectPosition: 'object-[50%_18%]',
  },
  {
    id: 'photo-12',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.00.58_PM__1__5ba34ddc.jpeg',
    alt: 'Pratik Ghosh wearing a traditional navy embroidered kurta across green grounds',
    width: 720,
    height: 1600,
    category: 'Memories',
    caption: 'Behind the Journey',
    objectPosition: 'object-center',
    trimLetterbox: true,
  },
  {
    id: 'photo-13',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.00_PM__2__afc4f8a4.jpeg',
    alt: 'Pratik Ghosh walking beneath a sunlit canopy of green trees',
    width: 720,
    height: 1600,
    category: 'Lifestyle',
    caption: 'Life Outside Coding',
    objectPosition: 'object-[50%_22%]',
  },
  {
    id: 'photo-14',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.02_PM__1__e1dd71e5.jpeg',
    alt: 'Pratik Ghosh outdoors in a dark collared shirt and beige cargo trousers',
    width: 906,
    height: 1600,
    category: 'Lifestyle',
    caption: 'Everyday Moments',
    objectPosition: 'object-[50%_18%]',
  },
  {
    id: 'photo-15',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.01_PM_210db20c.jpeg',
    alt: 'Pratik Ghosh looking upward beside tall white colonnade pillars',
    width: 734,
    height: 1600,
    category: 'Memories',
    caption: 'Behind the Journey',
    objectPosition: 'object-[50%_25%]',
  },
  {
    id: 'photo-16',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.03_PM__1__47860f87.jpeg',
    alt: 'Pratik Ghosh standing outdoors at night in a white polo and olive trousers',
    width: 727,
    height: 1280,
    category: 'Lifestyle',
    caption: 'Life Outside Coding',
    objectPosition: 'object-[50%_15%]',
  },
  {
    id: 'photo-17',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_4.01.00_PM__1__8ec006e0.jpeg',
    alt: 'Pratik Ghosh in golden afternoon light overlooking the monument lawn',
    width: 720,
    height: 1600,
    category: 'Memories',
    caption: 'Memories',
    objectPosition: 'object-center',
    trimLetterbox: true,
  },
];
