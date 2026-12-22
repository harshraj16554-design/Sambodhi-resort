import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Info,
  MapPin,
  Phone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { VERIFIED_CONTACT } from '../data/resortData';
import { ResilientImage } from '../components/ResilientImage';
import { ExperienceBreadcrumb } from '../components/ExperienceBreadcrumb';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  WordReveal,
} from '../components/MotionPrimitives';

interface ActivitiesPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type GalleryFilter = 'all' | 'gatherings' | 'recreation-archive';

interface RecreationActivity {
  id: string;
  index: string;
  name: string;
  categoryLabel: string;
  description: string;
  slotTitle: string;
  diagramType: 'racquetball' | 'tennis' | 'cricket' | 'volleyball';
}

interface ExtraCostActivity {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  description: string;
  slotTitle: string;
}

interface ActivityGalleryItem {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  aspectClass: string;
}

const ON_PROPERTY_ACTIVITIES: RecreationActivity[] = [
  {
    id: 'racquetball',
    index: '01',
    name: 'Racquetball',
    categoryLabel: 'Court Recreation · Property Grounds',
    description:
      'Brisk rally exchanges and friendly matches for guests looking to balance peaceful retreat mornings with energetic indoor-outdoor court time.',
    slotTitle: 'Racquetball Court · Upload-Ready Property Photo',
    diagramType: 'racquetball',
  },
  {
    id: 'tennis',
    index: '02',
    name: 'Tennis',
    categoryLabel: 'Court Recreation · Property Grounds',
    description:
      'Classic singles and doubles games in fresh resort air—ideal for morning movement or late-afternoon rallies with family and travel companions.',
    slotTitle: 'Tennis Court · Upload-Ready Property Photo',
    diagramType: 'tennis',
  },
  {
    id: 'cricket',
    index: '03',
    name: 'Cricket',
    categoryLabel: 'Outdoor Field Play · Group Leisure',
    description:
      'Lighthearted group matches that bring families, wedding parties, and corporate teams together across open property recreation space.',
    slotTitle: 'Cricket Play Area · Upload-Ready Property Photo',
    diagramType: 'cricket',
  },
  {
    id: 'volleyball',
    index: '04',
    name: 'Volleyball',
    categoryLabel: 'Outdoor Team Play · Shared Moments',
    description:
      'Lively team volleys and sunlit afternoon camaraderie built around effortless group fun without formal competition.',
    slotTitle: 'Volleyball Court · Upload-Ready Property Photo',
    diagramType: 'volleyball',
  },
];

const ADDITIONAL_ACTIVITIES: ExtraCostActivity[] = [
  {
    id: 'painting',
    index: '01',
    name: 'Painting',
    subtitle: 'Creative Expression · Extra Cost Arrangement',
    description:
      'Unhurried outdoor or veranda painting sessions tailored for quiet reflection, couples, and creative family afternoons.',
    slotTitle: 'Painting Experience · Upload-Ready Slot',
  },
  {
    id: 'horse-riding',
    index: '02',
    name: 'Horse Riding',
    subtitle: 'Outdoor Leisure · Extra Cost Arrangement',
    description:
      'Memorable equestrian experiences arranged upon prior enquiry for guests seeking an outdoor activity beyond the lawns.',
    slotTitle: 'Horse Riding · Upload-Ready Slot',
  },
  {
    id: 'table-tennis',
    index: '03',
    name: 'Table Tennis',
    subtitle: 'Friendly Matches · Extra Cost Arrangement',
    description:
      'Fast-paced rallies and casual evening rounds arranged on request for friends, siblings, and family stays.',
    slotTitle: 'Table Tennis · Upload-Ready Slot',
  },
];

const ACTIVITY_GALLERY_ITEMS: ActivityGalleryItem[] = [
  {
    id: 'twilight-lawn-gatherings',
    eyebrow: 'Evening Gathering Space',
    title: 'Twilight Pavilion & Open Lawn Seating',
    caption:
      'Manicured resort lawns illuminated by warm lantern pathways and covered pavilion seating for relaxed evening gatherings.',
    src: MEDIA_REGISTRY.grandLawnEvents.src,
    alt: 'Open resort lawn and timber pavilion illuminated with warm lanterns for twilight group gatherings at Sambodhi Retreat',
    aspectClass: 'lg:col-span-7 aspect-[16/10]',
  },
  {
    id: 'cafe-evening-lounge',
    eyebrow: 'Indoor Social Lounge',
    title: 'Bit & Bits Café Evening Conversations',
    caption:
      'Warm teakwood architecture, glowing pendant lamps, and garden-facing openings where guests linger over coffee and dinner.',
    src: MEDIA_REGISTRY.bitBitsCafe.src,
    alt: 'Guests conversing over coffee and dining inside warm teakwood Bit & Bits Café lounge at twilight',
    aspectClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'golden-hour-courtyard',
    eyebrow: 'Courtyard Gathering Atmosphere',
    title: 'Golden Hour Pavilion & Courtyard Decks',
    caption:
      'Calm open-air sanctuary framed by palms, stone walkways, and lantern-lit pavilion decks as afternoon turns to dusk.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: 'Palm-framed courtyard sanctuary and timber pavilion glowing at golden hour at Sambodhi Retreat',
    aspectClass: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'pergola-seating-nook',
    eyebrow: 'Intimate Outdoor Seating',
    title: 'Shaded Pergola Lounge Corner',
    caption:
      'Cushioned timber pergola seating tucked amidst tropical foliage for quiet late-afternoon conversation.',
    src: '/src/assets/images/gol_building_dip_pool_1797176967627.jpg',
    alt: 'Shaded wooden pergola outdoor lounge seating surrounded by palms and stone paving',
    aspectClass: 'lg:col-span-6 aspect-[16/10]',
  },
];

const RECREATION_ARCHIVE_SLOTS = [
  {
    id: 'slot-courts-outdoor',
    eyebrow: 'Upload-Ready Archive · Courts',
    title: 'Racquetball & Tennis Courts',
    note: 'Reserved for verified Dhanbad property photographs of the Racquetball and Tennis recreation areas.',
  },
  {
    id: 'slot-field-extra',
    eyebrow: 'Upload-Ready Archive · Recreation & Extra Cost',
    title: 'Cricket, Volleyball, Table Tennis & Creative Spaces',
    note: 'Reserved for authentic Sambodhi Retreat photography—never substituted with unrelated stock sports images.',
  },
];

function ActivityDiagram({
  type,
}: {
  type: RecreationActivity['diagramType'];
}) {
  return (
    <svg
      viewBox="0 0 320 200"
      aria-hidden="true"
      className="w-full h-full opacity-25 text-[#C6A66A]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      {type === 'racquetball' && (
        <>
          <rect x="44" y="28" width="232" height="144" rx="2" />
          <line x1="160" y1="28" x2="160" y2="172" />
          <line x1="112" y1="28" x2="112" y2="172" strokeDasharray="4 4" />
          <circle cx="160" cy="100" r="14" />
        </>
      )}
      {type === 'tennis' && (
        <>
          <rect x="34" y="34" width="252" height="132" rx="2" />
          <line x1="34" y1="54" x2="286" y2="54" />
          <line x1="34" y1="146" x2="286" y2="146" />
          <line x1="160" y1="30" x2="160" y2="170" strokeWidth="1.5" />
          <line x1="92" y1="54" x2="92" y2="146" />
          <line x1="228" y1="54" x2="228" y2="146" />
          <line x1="92" y1="100" x2="228" y2="100" />
        </>
      )}
      {type === 'cricket' && (
        <>
          <ellipse cx="160" cy="100" rx="116" ry="74" />
          <rect x="148" y="64" width="24" height="72" />
          <line x1="142" y1="74" x2="178" y2="74" />
          <line x1="142" y1="126" x2="178" y2="126" />
        </>
      )}
      {type === 'volleyball' && (
        <>
          <rect x="44" y="38" width="232" height="124" rx="2" />
          <line x1="160" y1="34" x2="160" y2="166" strokeWidth="1.5" />
          <line x1="122" y1="38" x2="122" y2="162" strokeDasharray="4 4" />
          <line x1="198" y1="38" x2="198" y2="162" strokeDasharray="4 4" />
        </>
      )}
    </svg>
  );
}

export function ActivitiesPage({ onOpenBooking }: ActivitiesPageProps) {
  const reduceMotion = useReducedMotion();

  // Gentle scroll parallax for Hero background
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  // Gallery Filter & Lightbox State
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const visibleGalleryPhotos =
    activeFilter === 'recreation-archive' ? [] : ACTIVITY_GALLERY_ITEMS;

  const activeLightboxItem =
    lightboxIdx !== null ? visibleGalleryPhotos[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || visibleGalleryPhotos.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % visibleGalleryPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + visibleGalleryPhotos.length) % visibleGalleryPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, visibleGalleryPhotos.length]);

  const scrollToRecreation = () => {
    document.getElementById('on-property-recreation')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — FULL-WIDTH CINEMATIC HERO
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.grandLawnEvents.src}
            alt="Outdoor twilight gathering on Sambodhi Retreat lawns with warm lanterns, palms, and central pavilion"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/64 to-[#101E19]/52" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/92 via-[#101E19]/46 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          <ExperienceBreadcrumb currentTitle="Activities" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  ACTIVITIES &amp; RECREATION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.4rem] text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal
                  lines={['MAKE EVERY MOMENT', 'PART OF THE EXPERIENCE.']}
                />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  From active afternoons to relaxed moments together, discover more ways to enjoy your time at Sambodhi Retreat.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToRecreation}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>Explore Activities</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking('Activities & Recreation · Dhanbad')
                    }
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <span>Enquire About Activities</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Subtle Activity Overview Box & Scroll Cue */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#101E19]/84 backdrop-blur-md border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                      Shared Leisure
                    </span>
                    <Users className="w-4 h-4 text-[#C6A66A]" />
                  </div>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
                    Recreation &amp; Evening Gatherings
                  </p>
                  <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                    On-property racquet and field games, curated extra-cost experiences on request, and unhurried evening gathering spaces in Dhanbad.
                  </p>
                  <button
                    type="button"
                    onClick={scrollToRecreation}
                    className="w-full pt-2 border-t border-[#C6A66A]/20 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                  >
                    <span>Scroll to discover</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION B — ON-PROPERTY RECREATION (RACQUETBALL, TENNIS, CRICKET, VOLLEYBALL)
         ===================================================================== */}
      <section
        id="on-property-recreation"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  01 · On-Property Recreation
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="FRIENDLY PLAY IN OPEN SURROUNDINGS." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal delay={0.1}>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  Designed for relaxed afternoons with family and friends, the property features dedicated recreational options spanning Racquetball, Tennis, Cricket, and Volleyball—rooted in calm hospitality rather than formal club schedules.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* Four Dedicated Activity Compositions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {ON_PROPERTY_ACTIVITIES.map((activity, idx) => (
              <EditorialReveal key={activity.id} delay={idx * 0.06}>
                <article className="group border border-[#292A25]/12 bg-white p-4 sm:p-6 transition-colors duration-300 hover:border-[#C6A66A]/60">
                  {/* Editorial Upload-Ready Visual Frame with Architectural Drafting Overlay */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#101E19] via-[#172B22] to-[#23382D] border border-[#292A25]/10 p-6 flex flex-col justify-between">
                    <div className="absolute inset-4 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                      <ActivityDiagram type={activity.diagramType} />
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A] tabular-nums">
                        {activity.index} · On-Property Activity
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#D9D0BD]/80">
                        <Camera className="w-3.5 h-3.5 text-[#C6A66A]" />
                        <span>Upload-Ready Slot</span>
                      </span>
                    </div>

                    <div className="relative z-10 space-y-1">
                      <p className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8] tracking-wide">
                        {activity.name}
                      </p>
                      <p className="text-xs text-[#D9D0BD]/75">
                        {activity.slotTitle}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 space-y-2.5">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                      {activity.categoryLabel}
                    </p>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                        {activity.name}
                      </h3>
                    </div>
                    <p className="text-sm text-[#344536] leading-relaxed">
                      {activity.description}
                    </p>
                  </div>
                </article>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — ADDITIONAL ACTIVITIES (MORE WAYS TO MAKE MEMORIES)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-y border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  02 · Curated Arrangements
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="MORE WAYS TO MAKE MEMORIES" />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <div className="border border-[#8E6F36]/35 bg-[#F5F1E8] p-5 flex items-start gap-3.5">
                  <Info className="w-4 h-4 text-[#8E6F36] shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs sm:text-sm text-[#101E19] leading-relaxed">
                    <p className="font-medium">
                      Selected activities can be arranged at an additional cost. Please enquire about availability and arrangements.
                    </p>
                    <p className="text-xs text-[#344536]">
                      These options are arranged separately and are not included automatically in standard accommodation tariffs.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {ADDITIONAL_ACTIVITIES.map((item, idx) => (
              <EditorialReveal key={item.id} delay={idx * 0.08}>
                <div className="group h-full flex flex-col justify-between border border-[#292A25]/12 bg-white p-6 transition-colors duration-300 hover:border-[#C6A66A]">
                  <div className="space-y-5">
                    <div className="aspect-[16/10] border border-dashed border-[#292A25]/22 bg-[#F5F1E8] p-5 flex flex-col justify-between transition-transform duration-500 ease-out group-hover:scale-[1.015]">
                      <div className="flex items-center justify-between text-[#8E6F36]">
                        <span className="text-[11px] uppercase tracking-[0.18em] tabular-nums">
                          {item.index} · Extra Cost Option
                        </span>
                        <Camera className="w-4 h-4 opacity-80" />
                      </div>
                      <div>
                        <p className="font-editorial text-2xl text-[#101E19]">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#344536]/80 mt-0.5">
                          {item.slotTitle}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                        {item.subtitle}
                      </p>
                      <h3 className="font-editorial text-3xl text-[#101E19]">
                        {item.name}
                      </h3>
                      <p className="text-sm text-[#344536] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#292A25]/12 flex items-center justify-between gap-4">
                    <span className="text-[11px] uppercase tracking-[0.15em] text-[#344536]">
                      Additional Cost · On Enquiry
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking(
                          `Activity Arrangement: ${item.name} (Additional Cost)`
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#101E19] hover:text-[#8E6F36] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION D — EVENING GATHERINGS (AS THE DAY SLOWS, THE MOMENTS CONTINUE.)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  03 · Evening Gatherings
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="AS THE DAY SLOWS, THE MOMENTS CONTINUE." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/85 leading-relaxed">
                  As twilight settles over Dhanbad, lantern-lit garden lawns, covered timber pavilions, and warm indoor lounge seating offer natural gathering spaces where families and friends stay connected into the evening.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* Asymmetrical Genuine Evening Architecture Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#C6A66A]/25 bg-[#172B22] p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.grandLawnEvents.src}
                    alt="Warmly illuminated open lawn, pavilion, and lantern walkways during an evening gathering at Sambodhi Retreat"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 px-2 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Open-Air Pavilion &amp; Lawns
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8] mt-1">
                      Warm Lantern Light &amp; Shared Lawn Evenings
                    </h3>
                  </div>
                  <Sparkles className="w-4 h-4 text-[#C6A66A] shrink-0" />
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-5 lg:mt-12 space-y-8">
              <ClipRevealFrame delay={0.12} className="border border-[#C6A66A]/25 bg-[#172B22] p-3">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src={MEDIA_REGISTRY.bitBitsCafe.src}
                    alt="Guests gathered inside warm teakwood Bit & Bits Café lounge with pendant light overlooking garden greens at dusk"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    Bit &amp; Bits Café &amp; Dining Pavilion
                  </p>
                  <h3 className="font-editorial text-2xl text-[#F5F1E8]">
                    Unhurried Table Conversations at Dusk
                  </h3>
                  <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                    Warm amber pendant lighting, teak seating, and open garden doorways create a welcoming indoor-outdoor setting after active afternoons.
                  </p>
                </div>
              </ClipRevealFrame>

              <EditorialReveal delay={0.18}>
                <div className="border border-[#C6A66A]/20 bg-[#172B22]/60 p-6 space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    Private Group Setups
                  </p>
                  <p className="text-sm text-[#D9D0BD]/85 leading-relaxed">
                    Planning a family reunion, milestone celebration, or corporate team outing? Reach our team to confirm suitable evening gathering spaces on the property.
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION E — ACTIVITY & GATHERING GALLERY + LIGHTBOX
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  04 · Visual Gallery
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="GATHERING SPACES & OUTDOOR SETTINGS." />
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter activity gallery"
              className="flex flex-wrap items-center gap-2 border border-[#292A25]/15 bg-white p-1.5"
            >
              {(
                [
                  { id: 'all', label: 'All Views' },
                  { id: 'gatherings', label: 'Gathering Spaces' },
                  { id: 'recreation-archive', label: 'Recreation Upload Slots' },
                ] as const
              ).map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveFilter(tab.id);
                      setLightboxIdx(null);
                    }}
                    className={`px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#101E19] text-[#F5F1E8]'
                        : 'text-[#344536] hover:text-[#101E19]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {visibleGalleryPhotos.map((item, idx) => (
              <div
                key={item.id}
                className={`${item.aspectClass} group relative overflow-hidden border border-[#292A25]/12 bg-[#101E19]`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Expand photograph: ${item.title}`}
                  className="w-full h-full block text-left relative cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A66A]"
                >
                  <ResilientImage
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19]/90 via-[#101E19]/20 to-transparent" />

                  <div className="absolute top-4 right-4 w-10 h-10 bg-[#101E19]/80 border border-[#C6A66A]/45 text-[#F5F1E8] inline-flex items-center justify-center opacity-90 group-hover:opacity-100 group-hover:border-[#C6A66A] transition-all">
                    <Expand className="w-4 h-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {item.eyebrow}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed max-w-xl">
                      {item.caption}
                    </p>
                  </div>
                </button>
              </div>
            ))}

            {activeFilter !== 'gatherings' &&
              RECREATION_ARCHIVE_SLOTS.map((slot) => (
                <div
                  key={slot.id}
                  className="lg:col-span-6 aspect-[16/10] border border-dashed border-[#292A25]/25 bg-[#EFE9DC] p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36] font-medium">
                      {slot.eyebrow}
                    </span>
                    <Camera className="w-4 h-4 text-[#8E6F36]" />
                  </div>
                  <div className="space-y-2 max-w-md">
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                      {slot.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                      {slot.note}
                    </p>
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#344536]/75 border-t border-[#292A25]/12 pt-3">
                    Verified Sambodhi Property Media Only
                  </p>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          FULLSCREEN LIGHTBOX MODAL (ESC / ARROWS / TOUCH SWIPE)
         ===================================================================== */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            if (delta > 50) {
              setLightboxIdx((i) =>
                i === null
                  ? null
                  : (i - 1 + visibleGalleryPhotos.length) %
                    visibleGalleryPhotos.length
              );
            } else if (delta < -50) {
              setLightboxIdx((i) =>
                i === null ? null : (i + 1) % visibleGalleryPhotos.length
              );
            }
            touchStartXRef.current = null;
          }}
          className="fixed inset-0 z-50 bg-[#0B1410]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8 text-[#F5F1E8]"
        >
          <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                {activeLightboxItem.eyebrow} ·{' '}
                <span className="tabular-nums">
                  {(lightboxIdx ?? 0) + 1} / {visibleGalleryPhotos.length}
                </span>
              </p>
              <h3 className="font-editorial text-xl sm:text-2xl text-[#F5F1E8]">
                {activeLightboxItem.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close fullscreen gallery"
              className="w-11 h-11 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-[1280px] w-full mx-auto my-auto py-4 flex items-center justify-center">
            <div className="relative w-full max-h-[72vh] aspect-[16/10] overflow-hidden border border-[#C6A66A]/25 bg-[#101E19]">
              <ResilientImage
                src={activeLightboxItem.src}
                alt={activeLightboxItem.alt}
                priority
                className="w-full h-full object-contain bg-[#0B1410]"
              />
            </div>
          </div>

          <div className="max-w-[1440px] w-full mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#C6A66A]/20 pt-4">
            <p className="text-xs sm:text-sm text-[#D9D0BD] max-w-2xl">
              {activeLightboxItem.caption}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null
                      ? null
                      : (i - 1 + visibleGalleryPhotos.length) %
                        visibleGalleryPhotos.length
                  )
                }
                aria-label="Previous photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null ? null : (i + 1) % visibleGalleryPhotos.length
                  )
                }
                aria-label="Next photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION F — ENQUIRY SECTION (PLAN YOUR NEXT EXPERIENCE.)
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 text-center space-y-8">
          <EditorialReveal>
            <div className="inline-flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                Sambodhi Retreat · Dhanbad Desk
              </span>
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
            </div>
          </EditorialReveal>

          <h2 className="font-editorial text-4xl sm:text-6xl text-[#F5F1E8] leading-[1.05] uppercase">
            <WordReveal text="PLAN YOUR NEXT EXPERIENCE." />
          </h2>

          <EditorialReveal delay={0.1}>
            <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl mx-auto leading-relaxed">
              Looking to make your stay more memorable? Contact our team to enquire about recreational activities and available arrangements.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.16}>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking('Activities & Recreation Enquiry')
                  }
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Enquire About Activities</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </MagneticCTA>

              <Link
                to="/stay"
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Accommodation</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
              </Link>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.22}>
            <div className="pt-8 border-t border-[#C6A66A]/20 max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-xs text-[#D9D0BD]/75">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
                <span>Jealgora, Govindpur, Dhanbad</span>
              </span>
              <span className="inline-flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
                <span>
                  {VERIFIED_CONTACT.dhanbad.phone} ·{' '}
                  {VERIFIED_CONTACT.dhanbad.email}
                </span>
              </span>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}
