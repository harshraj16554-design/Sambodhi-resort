export interface VideoFilmItem {
  id: string;
  filmNumber: string;
  title: string;
  category: string;
  summary: string;
  /**
   * Actual verified playable video URL. Keep `null` until a real video file
   * exists at the path — never populate with placeholder or static image URLs.
   */
  videoSrc: string | null;
  /** Proposed replaceable destination path for final master footage. */
  proposedAssetPath: string;
  posterSrc: string;
  posterAlt: string;
  posterWidth: number;
  posterHeight: number;
  /** Populated ONLY when verified from the real video file via ffprobe. */
  durationLabel?: string;
  resolutionLabel?: string;
  codecLabel?: string;
  fileSizeLabel?: string;
  hasAudio?: boolean;
  /** Cinematic production sequence / shot list for the film dossier. */
  sequence: string[];
  styleNote: string;
  caveatNote?: string;
  relatedGalleryLabel: string;
  relatedGalleryTo: string;
  featured?: boolean;
  layoutClass: string;
  aspectClass: string;
}

export const VIDEOS_HERO = {
  posterSrc: '/src/assets/images/videos_poster_aerial_sanctuary_1797946109677.jpg',
  posterAlt:
    'Aerial golden-hour landscape view of a boutique nature resort surrounded by forested hills, cottages, lawns, and a turquoise swimming pool',
  posterWidth: 1376,
  posterHeight: 768,
  /**
   * Points to the sole verified playable video file currently in the project
   * so the Hero play control opens real HTML5 video playback.
   */
  previewFilmId: 'wedding-celebrations',
};

/**
 * Curated film collection catalog for /gallery/videos.
 * Only Film 06 (`sambodhi-wedding-film.mp4`) currently has a real verified
 * playable file on disk (1920x1080, 24 fps, H.264 MP4, 17.29s, video-only).
 * All other 8 entries are honestly presented as planned film chapters with
 * proposed replaceable paths until master footage is uploaded.
 */
export const VIDEO_FILMS: VideoFilmItem[] = [
  {
    id: 'wedding-celebrations',
    filmNumber: '06',
    title: 'Wedding & Celebrations',
    category: 'Featured Screening · Playable Reel',
    summary:
      'Grand twilight Indian wedding atmosphere, mandap illuminations, evening lawn staging, and aerial celebration dusk vistas.',
    videoSrc: '/assets/videos/sambodhi-wedding-film.mp4',
    proposedAssetPath: '/assets/gallery/videos/weddings-celebrations.mp4',
    posterSrc: '/assets/videos/sambodhi-wedding-film-poster.jpg',
    posterAlt: 'Extracted twilight frame from the Wedding and Celebrations preview film',
    posterWidth: 1920,
    posterHeight: 1080,
    durationLabel: '0:17',
    resolutionLabel: '1920 × 1080 HD · 24 fps',
    codecLabel: 'H.264 MP4',
    fileSizeLabel: '7.9 MB',
    hasAudio: false,
    sequence: [
      'Wedding decoration & floral installation',
      'Illuminated evening mandap setting',
      'Grand reception lawn staging',
      'Evening venue lighting ambience',
      'Aerial twilight celebration vista',
      'Fireworks sky visual concept (illustrative)',
    ],
    styleNote:
      'Cinematic wedding film concept reel graded for rich evening warmth. Verified silent H.264 MP4 preview currently available on disk.',
    caveatNote:
      'Fireworks imagery is strictly a visual concept and does not imply that fireworks are offered or permitted as a standard resort facility.',
    relatedGalleryLabel: 'Events Gallery',
    relatedGalleryTo: '/gallery/events',
    featured: true,
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] lg:aspect-[21/9]',
  },
  {
    id: 'resort-film',
    filmNumber: '01',
    title: 'The Sambodhi Resort Film',
    category: 'Signature Resort Overview',
    summary:
      'A sweeping overview uniting arrival pathways, architectural facades, gardens, reception warmth, swimming pool calm, and twilight ambience.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/resort-film.mp4',
    posterSrc: '/src/assets/images/resort_gal_main_facade_1797933281534.jpg',
    posterAlt: 'Architectural exterior view of a boutique resort framed by tropical gardens',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Aerial establishing view',
      'Resort exterior & architecture',
      'Gardens and landscaped pathways',
      'Reception & hospitality atmosphere',
      'Freeform swimming pool vista',
      'Illuminated twilight closing frame',
    ],
    styleNote:
      'Luxury resort commercial pacing with smooth aerial drift, measured colour grading, and quiet transitions.',
    relatedGalleryLabel: 'Resort Gallery',
    relatedGalleryTo: '/gallery/resort',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'aerial-drone',
    filmNumber: '02',
    title: 'Aerial Drone Experience',
    category: 'Aerial Cinematography',
    summary:
      'Unhurried elevated passes revealing rolling forested surroundings, garden geometry, cottage roofs, and golden-hour landscape depth.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/aerial-drone.mp4',
    posterSrc: '/src/assets/images/videos_poster_aerial_sanctuary_1797946109677.jpg',
    posterAlt: 'Aerial golden-hour landscape of forested hills surrounding a nature resort',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Wide drone establishing shot',
      'Slow forward glide across gardens',
      'Smooth aerial orbit over surroundings',
      'Elevated architectural rooflines',
      'Golden-hour horizon pull-back',
    ],
    styleNote: 'Stabilised gimbal motion emphasising natural terrain and soft afternoon light.',
    relatedGalleryLabel: 'Resort Gallery',
    relatedGalleryTo: '/gallery/resort',
    layoutClass: 'lg:col-span-5 lg:mt-14',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'accommodation',
    filmNumber: '03',
    title: 'Accommodation Experience',
    category: 'Cottages & Suites',
    summary:
      'An intimate interior film moving gently across warm timber finishes, linen details, morning window light, and quiet cottage verandas.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/accommodation.mp4',
    posterSrc: '/src/assets/images/tree_cottage_interior_1797176778211.jpg',
    posterAlt: 'Illustrative warm timber cottage interior bedroom bathed in soft daylight',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Quiet room establishing shot',
      'Smooth lateral interior tracking',
      'Bedding & natural textile close-ups',
      'Handcrafted timber furnishings',
      'Natural morning window light',
      'Exterior cottage veranda view',
    ],
    styleNote: 'Temporary illustrative concept until verified room-category footage is supplied.',
    caveatNote:
      'Do not represent illustrative interiors as confirmed property-specific room inventory prior to final shoot replacement.',
    relatedGalleryLabel: 'Accommodation Gallery',
    relatedGalleryTo: '/gallery/accommodation',
    layoutClass: 'lg:col-span-5',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'dining-cafe',
    filmNumber: '04',
    title: 'Dining & Bit & Bits Café',
    category: 'Culinary & Café Craft',
    summary:
      'Warm restaurant tables, espresso bar craft, natural café wood textures, plated presentations, and unhurried conversation.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/dining-cafe.mp4',
    posterSrc: '/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg',
    posterAlt: 'Warm timber and brass café espresso counter with sunlit lounge seating',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Bit & Bits Café interior establishing view',
      'Coffee extraction & latte pour close-up',
      'Warm plated food presentation',
      'Relaxed café seating atmosphere',
      'Styled evening dining table details',
    ],
    styleNote: 'Macro culinary textures, natural window shadows, and unhurried café rhythm.',
    relatedGalleryLabel: 'Dining Gallery',
    relatedGalleryTo: '/gallery/dining',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'pool-nature',
    filmNumber: '05',
    title: 'Swimming Pool & Nature',
    category: 'Leisure & Grounds',
    summary:
      'Mirror-like morning water ripples, shaded teak pool decks, rustling palm canopies, and peaceful garden stillness.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/pool-nature.mp4',
    posterSrc: '/src/assets/images/videos_poster_pool_nature_1797946110106.jpg',
    posterAlt: 'Calm morning swimming pool reflecting palms and lush resort gardens',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Still pool water reflections',
      'Lush tropical garden foliage',
      'Low tracking glide across the pool deck',
      'Botanical dew & sunlight details',
      'Quiet natural sanctuary ambience',
    ],
    styleNote: 'Soft natural daylight with tranquil slow-motion water highlights.',
    relatedGalleryLabel: 'Swimming Pool',
    relatedGalleryTo: '/experiences/swimming-pool',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'corporate-events',
    filmNumber: '07',
    title: 'Corporate Events',
    category: 'Business & Summits',
    summary:
      'Architectural conference interiors, refined stage lighting, orderly boardroom setups, and poised hospitality between sessions.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/corporate-events.mp4',
    posterSrc: '/src/assets/images/events_gal_corporate_conference_1797945649156.jpg',
    posterAlt: 'Modern acoustic timber-lined corporate conference hall prepared for a summit',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Conference hall establishing view',
      'Presenter stage & projection framing',
      'Meeting table & stationery details',
      'Seminar seating geometry',
      'Executive gathering atmosphere',
    ],
    styleNote: 'Clean architectural symmetry, crisp depth of field, and neutral lighting tone.',
    relatedGalleryLabel: 'Corporate Events',
    relatedGalleryTo: '/events/corporate-events',
    layoutClass: 'lg:col-span-4 lg:mt-8',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'private-gatherings',
    filmNumber: '08',
    title: 'Private Gatherings',
    category: 'Intimate Hospitality',
    summary:
      'Candlelit garden dining for small circles, thoughtful table styling, floral simplicity, and attentive evening service.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/private-gatherings.mp4',
    posterSrc: '/src/assets/images/dining_gal_outdoor_garden_table_1797934708596.jpg',
    posterAlt: 'Outdoor fine dining table beneath garden canopy trees at golden hour',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Intimate private dining arrangement',
      'Warm lantern & candle glow',
      'Glassware, linen & floral table details',
      'Unhurried gathering ambience',
      'Warm hospitality closing beat',
    ],
    styleNote: 'Intimate focal lengths, glowing candle highlights, and restrained natural motion.',
    relatedGalleryLabel: 'Events Gallery',
    relatedGalleryTo: '/gallery/events',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'golden-hour-night',
    filmNumber: '09',
    title: 'Golden Hour to Night',
    category: 'Atmospheric Transition',
    summary:
      'A serene day-to-dusk study following warm sunlight across rooflines into cobalt twilight and glowing evening reflections.',
    videoSrc: null,
    proposedAssetPath: '/assets/gallery/videos/golden-hour-night.mp4',
    posterSrc: '/src/assets/images/resort_gal_evening_panorama_1797933283401.jpg',
    posterAlt: 'Twilight reflecting pool illuminating a timber resort pavilion against forested hills',
    posterWidth: 1376,
    posterHeight: 768,
    sequence: [
      'Golden-hour landscape wash',
      'Warm sunlit resort exterior',
      'Gradual sunset sky transition',
      'Blue-hour pathway illumination',
      'Final wide night reflection frame',
    ],
    styleNote: 'Slow time-lapse and dusk-graded static wide shots highlighting warm architectural light.',
    relatedGalleryLabel: 'Resort Gallery',
    relatedGalleryTo: '/gallery/resort',
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] lg:aspect-[21/9]',
  },
];
