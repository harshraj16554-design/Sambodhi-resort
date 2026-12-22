import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Loader2,
  MessageSquare,
  Phone,
  X,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ResilientImage } from '../components/ResilientImage';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
} from '../components/MotionPrimitives';
import { VERIFIED_CONTACT } from '../data/resortData';
import {
  CELEBRATIONS_CTA_IMAGE,
  CELEBRATIONS_HERO_IMAGE,
  CELEBRATION_DETAILS_CONCEPTS,
  CELEBRATION_OCCASION_TYPES,
  CELEBRATION_SHARED_GALLERY,
  CELEBRATION_WAY_CARDS,
  type CelebrationGallerySpread,
} from '../data/celebrationsMedia';

interface CelebrationEnquiryResponse {
  referenceId: string;
  status: string;
  message: string;
}

export function CelebrationsPage() {
  const reduceMotion = useReducedMotion();

  // Gentle scroll parallax for Hero photography
  const heroVisualRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroParallax } = useScroll({
    target: heroVisualRef,
    offset: ['start start', 'end start'],
  });
  const heroImageScale = useTransform(heroParallax, [0, 1], reduceMotion ? [1, 1] : [1, 1.07]);

  // Section C Interactive Inspiration Details state
  const [selectedDetailId, setSelectedDetailId] = useState<string>(
    CELEBRATION_DETAILS_CONCEPTS[0].id
  );
  const activeDetail =
    CELEBRATION_DETAILS_CONCEPTS.find((d) => d.id === selectedDetailId) ??
    CELEBRATION_DETAILS_CONCEPTS[0];

  // Section D Gallery Lightbox state
  const [lightboxItem, setLightboxItem] = useState<CelebrationGallerySpread | null>(null);

  // Celebration Enquiry Form state (connected to POST /api/enquiries/event)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [occasionType, setOccasionType] = useState<string>(CELEBRATION_OCCASION_TYPES[0]);
  const [preferredDate, setPreferredDate] = useState('');
  const [guestCount, setGuestCount] = useState('25–60 Guests');
  const [preferences, setPreferences] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<CelebrationEnquiryResponse | null>(null);

  // Keyboard navigation for gallery lightbox
  useEffect(() => {
    if (!lightboxItem) return;
    const currentIdx = CELEBRATION_SHARED_GALLERY.findIndex((g) => g.id === lightboxItem.id);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxItem(
          CELEBRATION_SHARED_GALLERY[(currentIdx + 1) % CELEBRATION_SHARED_GALLERY.length]
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxItem(
          CELEBRATION_SHARED_GALLERY[
            (currentIdx - 1 + CELEBRATION_SHARED_GALLERY.length) %
              CELEBRATION_SHARED_GALLERY.length
          ]
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem]);

  const scrollToEnquiry = (presetOccasion?: string) => {
    if (presetOccasion) {
      setOccasionType(presetOccasion);
    }
    const el = document.getElementById('celebration-enquiry');
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Please enter your full name so our hospitality team can respond.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please provide a valid email address.');
      return;
    }
    if (contactNumber.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10–15 digit contact number.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please choose your preferred celebration date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim(),
          phone: contactNumber.trim(),
          eventType: occasionType,
          eventDate: preferredDate,
          expectedGuests: guestCount.trim() || 'To be discussed',
          requirements: preferences.trim(),
          companyWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Unable to submit your celebration enquiry right now.');
      } else {
        setSubmitted(data);
      }
    } catch {
      setFormError('Network error submitting enquiry. Please call 8298314705.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F6F0E6] text-[#302720] selection:bg-[#D5B98C]/40 selection:text-[#302720]">
      {/* =================================================================== */}
      {/* HERO SECTION — SPLIT MAGAZINE EDITORIAL COMPOSITION                 */}
      {/* =================================================================== */}
      <section className="relative bg-[#F6F0E6] text-[#302720] pt-24 lg:pt-28 pb-16 sm:pb-24 border-b border-[#302720]/10 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10 lg:space-y-12">
          {/* Top Hairline Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#302720]/12 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#68745B]"
            >
              <Link to="/" className="hover:text-[#B87560] transition-colors">
                Home
              </Link>
              <span aria-hidden="true" className="text-[#D5B98C]">
                /
              </span>
              <Link to="/events" className="hover:text-[#B87560] transition-colors">
                Events
              </Link>
              <span aria-hidden="true" className="text-[#D5B98C]">
                /
              </span>
              <span className="text-[#302720] font-medium">Celebrations</span>
            </nav>

            <Link
              to="/events"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#302720]/75 hover:text-[#B87560] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Events</span>
            </Link>
          </div>

          {/* Asymmetric Split Editorial Spread */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Typography Column */}
            <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-4 space-y-8">
              <div className="space-y-6">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#B87560] font-semibold">
                  The Beauty of Celebrating Together · Milestone Occasions
                </p>

                <h1 className="font-editorial text-5xl sm:text-6xl xl:text-[4.5rem] leading-[0.98] tracking-[-0.015em] text-[#302720]">
                  <LineReveal lines={['LIFE IS MADE', 'OF MOMENTS']} />
                </h1>

                <div className="w-14 h-[1px] bg-[#D5B98C]" />

                <p className="text-base sm:text-lg text-[#302720]/80 leading-relaxed max-w-md font-light">
                  “Celebrate the milestones, memories and people who make every moment meaningful.”
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={() => scrollToEnquiry()}
                      className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#302720] text-[#F6F0E6] hover:bg-[#B87560] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                    >
                      <span>Plan Your Celebration</span>
                      <ArrowRight className="w-4 h-4 text-[#D5B98C]" />
                    </button>
                  </MagneticCTA>

                  <a
                    href="#celebrate-your-way"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#68745B] hover:text-[#302720] transition-colors py-2"
                  >
                    <span>Explore Occasions</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Clean Unboxed Editorial Metadata Footer */}
              <div className="pt-6 border-t border-[#302720]/12 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.18em] text-[#68745B]">
                <span>Birthdays</span>
                <span aria-hidden="true">·</span>
                <span>Anniversaries</span>
                <span aria-hidden="true">·</span>
                <span>Family Gatherings</span>
                <span aria-hidden="true">·</span>
                <span>Sambodhi Retreat Dhanbad</span>
              </div>
            </div>

            {/* Right Full-Height Editorial Photograph */}
            <div ref={heroVisualRef} className="lg:col-span-7">
              <div className="relative h-full min-h-[340px] sm:min-h-[460px] lg:min-h-[560px] overflow-hidden border border-[#D5B98C]/45 bg-[#302720]">
                <motion.div
                  style={{ scale: heroImageScale }}
                  className="w-full h-full will-change-transform"
                >
                  <ResilientImage
                    src={CELEBRATIONS_HERO_IMAGE.src}
                    alt={CELEBRATIONS_HERO_IMAGE.alt}
                    priority
                    className="w-full h-full object-cover object-center"
                  />
                </motion.div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#302720]/70 via-[#302720]/20 to-transparent"
                />
                <p className="pointer-events-none absolute bottom-4 left-5 right-5 text-[11px] uppercase tracking-[0.2em] text-[#F6F0E6]/90">
                  Intimate Pavilion Table · Warm Dusk Hospitality
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION A — MOMENTS WORTH CELEBRATING                               */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F6F0E6] text-[#302720]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#B87560] font-semibold">
                  Moments Worth Celebrating
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#302720] leading-[1.08] mt-3">
                  The Joy of Gathering Around One Table.
                </h2>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-7 space-y-5 lg:pt-2">
              <EditorialReveal delay={0.08}>
                <p className="text-base sm:text-lg text-[#302720]/85 leading-relaxed">
                  Some evenings deserve more than a passing dinner reservation. Whether marking a
                  parent’s milestone birthday, toasting decades of marriage, or bringing family
                  together under one calm roof, celebration feels deepest when everyone slows down.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.14}>
                <p className="text-sm sm:text-base text-[#68745B] leading-relaxed">
                  Tucked among palms and peaceful garden paths off NH-2 in Dhanbad, Sambodhi Retreat
                  offers warm dining spaces, tranquil greenery, and attentive personal hospitality
                  tailored to intimate family gatherings upon enquiry.
                </p>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION B — CELEBRATE YOUR WAY (4 EXCLUSIVE EDITORIAL CARDS)        */}
      {/* =================================================================== */}
      <section
        id="celebrate-your-way"
        className="py-20 sm:py-28 bg-[#EFE7DA] text-[#302720] border-y border-[#D5B98C]/35 scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#302720]/12 pb-8">
            <EditorialReveal className="space-y-3 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#B87560] font-semibold">
                Celebrate Your Way
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#302720] leading-[1.08]">
                Milestone Gatherings, Tailored with Care.
              </h2>
            </EditorialReveal>

            <EditorialReveal delay={0.08} className="max-w-md">
              <p className="text-sm text-[#302720]/75 leading-relaxed">
                Every family occasion carries its own rhythm. Please enquire in advance so our
                Dhanbad team can confirm suitable dining spaces, dates, and hospitality options.
              </p>
            </EditorialReveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {CELEBRATION_WAY_CARDS.map((card, idx) => (
              <EditorialReveal
                key={card.id}
                delay={idx * 0.06}
                className="group bg-[#F6F0E6] border border-[#D5B98C]/40 flex flex-col justify-between transition-colors hover:border-[#B87560]/60"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#302720]">
                    <ResilientImage
                      src={card.src}
                      alt={card.alt}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#302720]/55 via-transparent to-transparent"
                    />
                    <span className="absolute bottom-4 left-5 text-[11px] uppercase tracking-[0.22em] text-[#F6F0E6] font-medium tabular-nums">
                      {card.index} · {card.kicker}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 space-y-3">
                    <h3 className="font-editorial text-3xl sm:text-[2.15rem] text-[#302720]">
                      {card.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#302720]/80 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-[#302720]/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-[#68745B] italic">
                    {card.availabilityNote}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToEnquiry(card.occasionValue)}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#B87560] hover:text-[#302720] transition-colors cursor-pointer shrink-0"
                  >
                    <span>Enquire for {card.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION C — THE DETAILS THAT MAKE IT SPECIAL (INSPIRATION CONCEPTS) */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#302720] text-[#F6F0E6]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#D5B98C]/20 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#D5B98C]">
                The Details That Make It Special
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F6F0E6] leading-[1.08]">
                Visual Inspiration for Considered Celebrations.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm text-[#F6F0E6]/75 leading-relaxed">
                Select an atmosphere detail below to preview styling inspiration. Visual concepts
                highlight aesthetic possibilities and are arranged selectively upon consultation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Interactive List */}
            <div className="lg:col-span-5 divide-y divide-[#D5B98C]/20 border-y border-[#D5B98C]/20">
              {CELEBRATION_DETAILS_CONCEPTS.map((detail) => {
                const isActive = detail.id === activeDetail.id;
                return (
                  <button
                    key={detail.id}
                    type="button"
                    onClick={() => setSelectedDetailId(detail.id)}
                    aria-pressed={isActive}
                    className={`w-full text-left py-5 px-4 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                      isActive ? 'bg-[#B87560]/20' : 'hover:bg-[#F6F0E6]/5'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] uppercase tracking-[0.22em] text-[#D5B98C] tabular-nums">
                          {detail.number}
                        </span>
                        <h3 className="font-editorial text-2xl sm:text-[1.7rem] text-[#F6F0E6]">
                          {detail.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#F6F0E6]/65 pl-7">{detail.kicker}</p>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 mt-2 transition-transform ${
                        isActive ? 'text-[#D5B98C] translate-x-1' : 'text-[#F6F0E6]/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Interactive Image Study */}
            <div className="lg:col-span-7 space-y-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDetail.id}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="relative aspect-[4/3] overflow-hidden border border-[#D5B98C]/35 bg-[#1F1915]">
                    <ResilientImage
                      src={activeDetail.src}
                      alt={activeDetail.alt}
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#302720]/75 to-transparent"
                    />
                    <p className="absolute bottom-4 left-5 right-5 text-[11px] uppercase tracking-[0.2em] text-[#D5B98C]">
                      Concept {activeDetail.number} · {activeDetail.title}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-base text-[#F6F0E6]/90 leading-relaxed">
                      {activeDetail.description}
                    </p>
                    <p className="text-xs text-[#D5B98C]/85 italic">{activeDetail.conceptNote}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION D — SHARED MOMENTS (EDITORIAL MAGAZINE SPREAD GALLERY)      */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F6F0E6] text-[#302720]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#302720]/12 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#68745B] font-semibold">
                Shared Moments
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#302720] leading-[1.08]">
                A Portrait of Togetherness.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <p className="text-sm text-[#302720]/75 leading-relaxed">
                Select any photograph below to open a fullscreen editorial view.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {CELEBRATION_SHARED_GALLERY.map((item, idx) => (
              <ClipRevealFrame
                key={item.id}
                delay={idx * 0.05}
                className={`${item.layoutClass} group`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  aria-label={`Open ${item.title} in gallery viewer`}
                  className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B87560]"
                >
                  <ParallaxFrame
                    className={`${item.aspectClass} border border-[#D5B98C]/40 bg-[#302720]`}
                    range={['-4%', '4%']}
                  >
                    <ResilientImage
                      src={item.src}
                      alt={item.alt}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#302720]/82 text-[#F6F0E6] border border-[#D5B98C]/40 text-[10px] uppercase tracking-[0.2em]">
                      <Expand className="w-3 h-3 text-[#D5B98C]" />
                      <span>Expand</span>
                    </span>
                  </ParallaxFrame>

                  <div className="pt-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#302720]/10 pb-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#B87560] font-semibold">
                        {item.eyebrow}
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#302720] mt-0.5">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#68745B] max-w-md">{item.caption}</p>
                  </div>
                </button>
              </ClipRevealFrame>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION E — MAKE IT MEMORABLE (WARM INVITING CTA SECTION)           */}
      {/* =================================================================== */}
      <section className="relative py-24 sm:py-36 bg-[#302720] text-[#F6F0E6] overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src={CELEBRATIONS_CTA_IMAGE.src}
            alt={CELEBRATIONS_CTA_IMAGE.alt}
            className="w-full h-full object-cover opacity-70"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#302720]/90 via-[#302720]/70 to-[#302720]/45"
          />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8">
          <EditorialReveal className="max-w-2xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D5B98C]">
              Warm Hospitality · Dhanbad
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl leading-[1.04] text-[#F6F0E6]">
              LET&apos;S MAKE YOUR NEXT MOMENT UNFORGETTABLE.
            </h2>
            <p className="text-base sm:text-lg text-[#F6F0E6]/85 leading-relaxed font-light">
              Share your milestone date and preferred atmosphere with our events desk to explore
              table availability, family stay options, and dining concepts tailored to your guests.
            </p>
            <div className="pt-2">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() => scrollToEnquiry()}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-[#D5B98C] text-[#302720] hover:bg-[#e1c9a2] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  <span>Enquire About Your Celebration</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </MagneticCTA>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION F — CELEBRATION ENQUIRY FORM                                */}
      {/* =================================================================== */}
      <section
        id="celebration-enquiry"
        className="py-20 sm:py-28 bg-[#EFE7DA] text-[#302720] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Editorial Contact Column */}
            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal>
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#B87560] font-semibold">
                  Celebration Consultation
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#302720] leading-[1.08] mt-3">
                  Share Your Occasion With Our Team.
                </h2>
                <p className="text-sm sm:text-base text-[#302720]/80 leading-relaxed mt-4">
                  Submit your preferred date, guest estimate, and milestone details below. Every
                  request is routed directly to our Dhanbad reservations and hospitality desk for
                  genuine availability and arrangement confirmation.
                </p>
              </EditorialReveal>

              <div className="bg-[#302720] text-[#F6F0E6] p-7 sm:p-8 border border-[#D5B98C]/35 space-y-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#D5B98C]">
                  Direct Hospitality Desk · Dhanbad
                </p>
                <p className="text-sm text-[#F6F0E6]/85 leading-relaxed">
                  {VERIFIED_CONTACT.dhanbad.address}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                  <a
                    href={VERIFIED_CONTACT.dhanbad.phoneHref}
                    className="inline-flex items-center gap-2 text-[#D5B98C] hover:text-[#F6F0E6] transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{VERIFIED_CONTACT.dhanbad.phone}</span>
                  </a>
                  <span aria-hidden="true" className="text-[#F6F0E6]/30">
                    ·
                  </span>
                  <a
                    href={VERIFIED_CONTACT.dhanbad.emailHref}
                    className="text-[#F6F0E6]/85 hover:text-[#D5B98C] transition-colors underline underline-offset-4"
                  >
                    {VERIFIED_CONTACT.dhanbad.email}
                  </a>
                </div>
                <p className="text-xs text-[#D5B98C]/80 leading-relaxed border-t border-[#D5B98C]/20 pt-4">
                  Note: Specific table styling, custom cakes, floral themes, and seating areas are
                  optional arrangements confirmed individually by our team after enquiry review.
                </p>
              </div>
            </div>

            {/* Real Backend-Connected Form */}
            <div className="lg:col-span-7 bg-[#F6F0E6] border border-[#D5B98C]/50 p-6 sm:p-10">
              {submitted ? (
                <div className="bg-[#302720] text-[#F6F0E6] p-8 border border-[#D5B98C]/40 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#D5B98C] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.22em] text-[#D5B98C]">
                        Celebration Enquiry Received
                      </p>
                      <h3 className="font-editorial text-3xl mt-1">
                        Reference: <span className="tabular-nums">{submitted.referenceId}</span>
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#F6F0E6]/90 leading-relaxed">{submitted.message}</p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/${VERIFIED_CONTACT.dhanbad.whatsappDigits}?text=${encodeURIComponent(
                        `Hello Sambodhi Retreat Desk,\nReference: ${submitted.referenceId}\nOccasion: ${occasionType}\nPreferred Date: ${preferredDate}\nGuests: ${guestCount}\nName: ${fullName} (${contactNumber})`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#D5B98C] text-[#302720] hover:bg-[#e1c9a2] transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Continue on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="px-6 py-3.5 text-xs tracking-[0.18em] uppercase border border-[#D5B98C]/45 text-[#F6F0E6] hover:border-[#D5B98C] transition-colors cursor-pointer"
                    >
                      New Celebration Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {/* Honeypot field */}
                  <input
                    type="text"
                    name="companyWebsite"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="border-b border-[#302720]/12 pb-4">
                    <h3 className="font-editorial text-3xl text-[#302720]">
                      Enquire About Your Celebration
                    </h3>
                    <p className="text-xs text-[#68745B] mt-1">
                      Direct review with our Dhanbad hospitality specialists
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 bg-[#B87560]/12 border border-[#B87560]/45 text-[#302720] text-sm"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B87560]" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="cel-fullname"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#302720] font-medium mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="cel-fullname"
                        type="text"
                        required
                        placeholder="Your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#302720]/18 text-sm text-[#302720] focus:outline-none focus:border-[#B87560]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cel-email"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#302720] font-medium mb-1.5"
                      >
                        Email *
                      </label>
                      <input
                        id="cel-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#302720]/18 text-sm text-[#302720] focus:outline-none focus:border-[#B87560]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cel-phone"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#302720] font-medium mb-1.5"
                      >
                        Contact Number *
                      </label>
                      <input
                        id="cel-phone"
                        type="tel"
                        required
                        placeholder="+91 98XXXXXXXX"
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#302720]/18 text-sm text-[#302720] tabular-nums focus:outline-none focus:border-[#B87560]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cel-occasion"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#302720] font-medium mb-1.5"
                      >
                        Occasion Type
                      </label>
                      <select
                        id="cel-occasion"
                        value={occasionType}
                        onChange={(e) => setOccasionType(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#302720]/18 text-sm text-[#302720] focus:outline-none focus:border-[#B87560]"
                      >
                        {CELEBRATION_OCCASION_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="cel-date"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#302720] font-medium mb-1.5"
                      >
                        Preferred Date *
                      </label>
                      <input
                        id="cel-date"
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#302720]/18 text-sm text-[#302720] tabular-nums focus:outline-none focus:border-[#B87560]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cel-guests"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#302720] font-medium mb-1.5"
                      >
                        Approximate Number of Guests
                      </label>
                      <input
                        id="cel-guests"
                        type="text"
                        placeholder="e.g. 40 Guests"
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#302720]/18 text-sm text-[#302720] tabular-nums focus:outline-none focus:border-[#B87560]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cel-preferences"
                      className="block text-[11px] uppercase tracking-[0.18em] text-[#302720] font-medium mb-1.5"
                    >
                      Additional Preferences
                    </label>
                    <textarea
                      id="cel-preferences"
                      rows={4}
                      placeholder="Share preferred dining atmosphere (lunch/evening), family room requirements, dietary notes, or celebration ideas..."
                      value={preferences}
                      onChange={(e) => setPreferences(e.target.value)}
                      className="w-full p-3.5 bg-white border border-[#302720]/18 text-sm text-[#302720] focus:outline-none focus:border-[#B87560]"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#302720] text-[#F6F0E6] hover:bg-[#B87560] disabled:opacity-60 text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{submitting ? 'Sending Enquiry...' : 'Plan Your Celebration'}</span>
                    </button>

                    <Link
                      to="/events"
                      className="text-xs uppercase tracking-[0.18em] text-[#68745B] hover:text-[#302720] transition-colors"
                    >
                      Back to All Events →
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* LIGHTBOX FOR SHARED MOMENTS GALLERY                                 */}
      {/* =================================================================== */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            className="fixed inset-0 z-50 bg-[#302720]/94 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="relative max-w-5xl w-full bg-[#F6F0E6] text-[#302720] border border-[#D5B98C]/50 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close gallery view"
                className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-[#302720]/85 text-[#F6F0E6] hover:text-[#D5B98C] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-[16/10] bg-[#302720]">
                <ResilientImage
                  src={lightboxItem.src}
                  alt={lightboxItem.alt}
                  className="w-full h-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => {
                    const idx = CELEBRATION_SHARED_GALLERY.findIndex(
                      (item) => item.id === lightboxItem.id
                    );
                    setLightboxItem(
                      CELEBRATION_SHARED_GALLERY[
                        (idx - 1 + CELEBRATION_SHARED_GALLERY.length) %
                          CELEBRATION_SHARED_GALLERY.length
                      ]
                    );
                  }}
                  aria-label="Previous celebration photograph"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#302720]/80 text-[#F6F0E6] hover:text-[#D5B98C] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const idx = CELEBRATION_SHARED_GALLERY.findIndex(
                      (item) => item.id === lightboxItem.id
                    );
                    setLightboxItem(
                      CELEBRATION_SHARED_GALLERY[(idx + 1) % CELEBRATION_SHARED_GALLERY.length]
                    );
                  }}
                  aria-label="Next celebration photograph"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#302720]/80 text-[#F6F0E6] hover:text-[#D5B98C] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#B87560] font-semibold">
                    {lightboxItem.eyebrow}
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#302720] mt-0.5">
                    {lightboxItem.title}
                  </h3>
                </div>
                <p className="text-sm text-[#68745B] max-w-md">{lightboxItem.caption}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
