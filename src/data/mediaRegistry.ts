export interface MediaAsset {
  src: string;
  alt: string;
  caption: string;
  isIllustrative: boolean;
  aspectRatio: '16:9' | '4:3' | '3:4' | '1:1';
}

export const OFFICIAL_LOGO_PATH = '/assets/aistudio/sambodhi_82ee6c0b.jpg';

export const MEDIA_REGISTRY: Record<string, MediaAsset> = {
  heroMain: {
    src: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
    alt: 'Sambodhi Retreat luxury poolside sanctuary surrounded by palms and timber cottages at golden hour',
    caption: 'Illustrative Editorial Concept · Replace with Dhanbad Property Photography',
    isIllustrative: true,
    aspectRatio: '16:9',
  },
  treeCottage: {
    src: '/src/assets/images/dhanbad_tree_cottage_1797081512579.jpg',
    alt: 'Elevated timber Tree Cottage surrounded by tropical foliage with private deck',
    caption: 'Tree Cottages · Illustrative Concept',
    isIllustrative: true,
    aspectRatio: '4:3',
  },
  honeymoonCottage: {
    src: '/src/assets/images/honeymoon_cottage_suite_1797081513873.jpg',
    alt: 'Warm pinewood-panelled Honeymoon Cottage interior with pitched roof and garden veranda',
    caption: 'Honeymoon Cottage · Illustrative Concept',
    isIllustrative: true,
    aspectRatio: '4:3',
  },
  golBuilding: {
    src: '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
    alt: 'Distinctive domed shell-style Gol Building cottage with private splash pool and stone deck',
    caption: 'Gol Building · Illustrative Concept',
    isIllustrative: true,
    aspectRatio: '4:3',
  },
  bitBitsCafe: {
    src: '/src/assets/images/bit_bits_cafe_dining_1797081513613.jpg',
    alt: 'Bit & Bits Café and dining pavilion with teakwood textures, indoor plants, and warm ambient light',
    caption: 'Bit & Bits Café & Dining · Illustrative Concept',
    isIllustrative: true,
    aspectRatio: '4:3',
  },
  grandLawnEvents: {
    src: '/src/assets/images/grand_convention_lawn_1797081513917.jpg',
    alt: 'Grand outdoor wedding lawn and pavilion lit by warm lanterns at twilight',
    caption: 'Weddings & Grand Lawns · Illustrative Concept',
    isIllustrative: true,
    aspectRatio: '16:9',
  },
};

// Replaceable resort video source (client MP4/WebM URL can be slotted here)
export const RESORT_VIDEO_CONFIG = {
  videoUrl: '', // Supply verified client MP4/WebM path e.g. '/assets/videos/sambodhi-dhanbad.mp4'
  poster: MEDIA_REGISTRY.heroMain.src,
  title: 'Sambodhi Retreat — Dhanbad & Bodhgaya Film Preview',
};
