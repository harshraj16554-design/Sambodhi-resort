import {
  Suspense,
  lazy,
  useCallback,
  useMemo,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Check,
  Compass,
  Orbit,
  Users,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { ACCOMMODATIONS, VERIFIED_CONTACT } from '../data/resortData';
import { getUniversalTourCategory } from '../data/universalTourRegistry';
import { ResilientImage } from '../components/ResilientImage';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  WordReveal,
} from '../components/MotionPrimitives';

const LazyUniversalRoomTour = lazy(() =>
  import('../components/UniversalRoomTour').then((m) => ({
    default: m.UniversalRoomTour,
  }))
);

interface BuddhaHeightsPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

export function BuddhaHeightsPage({ onOpenBooking }: BuddhaHeightsPageProps) {
  const reduceMotion = useReducedMotion();
  const room = useMemo(
    () => ACCOMMODATIONS.find((a) => a.slug === 'buddha-heights') ?? ACCOMMODATIONS[4],
    []
  );
  const tourCategory = useMemo(() => getUniversalTourCategory('buddha-heights'), []);

  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.1]);

  const [tourOpen, setTourOpen] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState(tourCategory.variants[0].id);

  const handleLaunchTour = useCallback((variantId?: string) => {
    if (variantId) setActiveVariantId(variantId);
    setTourOpen(true);
    window.setTimeout(() => {
      document.getElementById('buddha-360-tour')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const scrollToIntro = () => {
    document.getElementById('buddha-introduction')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — ARCHITECTURAL HERO (BUDDHA HEIGHTS)
         ===================================================================== */}
      <section className="relative min-h-[92svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.grandLawnEvents.src}
            alt="Sambodhi Retreat Dhanbad lawns and architectural wing grounds at twilight"
            priority
            className="w-full h-full object-cover opacity-55"
          />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/75 to-[#101E19]/62" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/92 via-[#101E19]/50 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          <div>
            <Link
              to="/stay"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85 hover:text-[#C6A66A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Accommodation</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  THE BUDDHA HEIGHTS COLLECTION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal lines={['CONTEMPORARY', 'ARCHITECTURAL CALM.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  {room.shortDescription}
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToIntro}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>EXPLORE BUDDHA HEIGHTS</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() => handleLaunchTour()}
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4 text-[#C6A66A]" />
                    <span>OPEN WING GALLERY & 360° SLOT</span>
                  </button>
                </div>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#172B22]/94 border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#C6A66A]/20 pb-3 text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    <span>Buddha Heights</span>
                    <span>Contemporary Wing</span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/75">
                      Reference Tariff
                    </p>
                    <p className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] mt-1">
                      {room.startingRate}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C6A66A]/20 flex flex-wrap items-center gap-2 text-xs text-[#D9D0BD]">
                    <span>{room.occupancy}</span>
                    <span aria-hidden="true">·</span>
                    <span>Conference Hall Proximity</span>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION B — CONTEMPORARY WING OVERVIEW & HONEST MEDIA SLOT
         ===================================================================== */}
      <section id="buddha-introduction" className="py-20 sm:py-28 bg-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-7">
              <EditorialReveal className="space-y-4">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  01 · Architectural Wing Overview
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
                  <WordReveal text="MODERN LINES. QUIET GREENS." />
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="space-y-4 max-w-xl">
                <p className="text-base text-[#344536] leading-relaxed">{room.overview}</p>
                <p className="text-sm text-[#344536]/90 leading-relaxed">
                  {room.rateNote}
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#292A25]/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {room.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2.5 text-sm text-[#101E19]">
                      <Check className="w-4 h-4 text-[#C6A66A] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-6 space-y-6">
              {/* Honest Upload-Ready Frame for Buddha Heights Dedicated Interior Photos */}
              <div className="relative bg-[#172B22] border border-[#C6A66A]/40 p-7 sm:p-10 text-[#F5F1E8] space-y-6">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-[#C6A66A]">
                  <span>Buddha Heights · Upload-Ready Media Slot</span>
                  <Camera className="w-4 h-4" />
                </div>
                <div className="space-y-3">
                  <p className="font-editorial text-3xl text-[#F5F1E8]">
                    Dedicated Wing Interiors Pending Upload
                  </p>
                  <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed">
                    In keeping with Sambodhi Retreat’s authenticity standard, interior photos from other cottage categories are never substituted here. Review our upload-ready gallery & 360° slot below or enquire directly with the Dhanbad reservations desk.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#C6A66A]/20 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/80">
                  <span>{room.architectureNote}</span>
                  <Building2 className="w-4 h-4 text-[#C6A66A] shrink-0" />
                </div>
              </div>

              <ClipRevealFrame className="border border-[#292A25]/15 bg-[#D9D0BD]">
                <ParallaxFrame className="aspect-[16/9]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.grandLawnEvents.src}
                    alt={MEDIA_REGISTRY.grandLawnEvents.alt}
                    caption="Adjacent Celebration Lawns & Conference Grounds · Dhanbad"
                    showCaption
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </ClipRevealFrame>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — IMMERSIVE UNIVERSAL 3D & 360° TOUR STAGE
         ===================================================================== */}
      <section
        id="buddha-360-tour"
        className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                02 · Upload-Ready 360° Wing Viewer
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.06]">
                Wing Gallery & 2:1 Panorama Slot.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                Genuine interior photography and 2:1 equirectangular 360° room captures for Buddha Heights are awaited here without inventing artificial rooms or mixing other cottage categories.
              </p>
            </div>
          </div>

          {!tourOpen ? (
            <div className="bg-[#172B22] border border-[#C6A66A]/35 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  <Compass className="w-4 h-4" />
                  <span>2D Photographic Panorama Slot · Upload-Ready</span>
                </div>

                <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                  Contemporary Wing Room Slots & Grounds Preview
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#D9D0BD]">
                  {tourCategory.viewpoints.map((vp, idx) => (
                    <div
                      key={vp.id}
                      className="px-3.5 py-2.5 bg-[#101E19] border border-[#C6A66A]/20 flex items-center gap-2.5"
                    >
                      <span className="text-[#C6A66A] tabular-nums">0{idx + 1}</span>
                      <span>{vp.label}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleLaunchTour()}
                    className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4" />
                    <span>Open Wing Viewer & Upload Slot</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] overflow-hidden border border-[#C6A66A]/35 bg-[#101E19] flex flex-col justify-between p-6 sm:p-8">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    Buddha Heights · Ready for 2:1 360° Assets
                  </span>
                  <div className="space-y-2">
                    <p className="font-editorial text-2xl text-[#F5F1E8]">
                      Contemporary Architectural Wing
                    </p>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                      Load any genuine 2:1 equirectangular wing photograph directly inside the viewer for smooth 360° × 180° exploration.
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#D9D0BD]/65">
                    Price on request · Dhanbad Sanctuary
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="h-[540px] bg-[#172B22] border border-[#C6A66A]/30 flex flex-col items-center justify-center gap-3 text-center px-6">
                  <Orbit className="w-7 h-7 text-[#C6A66A] animate-spin" />
                  <p className="text-xs uppercase tracking-[0.22em] text-[#D9D0BD]">
                    Opening Buddha Heights Wing Viewer...
                  </p>
                </div>
              }
            >
              <LazyUniversalRoomTour
                initialCategorySlug="buddha-heights"
                initialVariantId={activeVariantId}
                onVariantChange={setActiveVariantId}
                onCheckAvailability={(roomLabel) => onOpenBooking(roomLabel)}
                onClose={() => setTourOpen(false)}
              />
            </Suspense>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION D — AMENITIES & RESERVATION DETAILS
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#D9D0BD]/35 text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
              03 · Confirmed Wing Amenities
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
              Designed for Discerning Travelers & Leadership Retreats.
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {room.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="bg-white border border-[#292A25]/12 p-4 flex items-center gap-3 text-sm text-[#101E19]"
                >
                  <Check className="w-4 h-4 text-[#C6A66A] shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#172B22] text-[#F5F1E8] border border-[#C6A66A]/35 p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                <Users className="w-4 h-4" />
                <span>Direct Reservations · Dhanbad</span>
              </div>
              <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                Enquire for Suite Configuration & Availability
              </h3>
              <p className="text-sm text-[#D9D0BD] leading-relaxed">
                Buddha Heights suites are quoted individually based on travel dates, conference room requirements, and guest occupancy. Contact our desk at {VERIFIED_CONTACT.dhanbad.phone} or submit a direct request.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onOpenBooking('Buddha Heights')}
                className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
              >
                <span>ENQUIRE BUDDHA HEIGHTS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/stay"
                className="inline-flex items-center gap-2 px-6 py-4 border border-[#C6A66A]/45 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] transition-colors"
              >
                <span>All Stay Categories</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
