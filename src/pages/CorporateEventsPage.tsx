import { FormEvent, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Phone,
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
  ParallaxFrame,
} from '../components/MotionPrimitives';
import { VERIFIED_CONTACT } from '../data/resortData';
import {
  CORPORATE_ENVIRONMENT_SLIDES,
  CORPORATE_EVENT_TYPES,
  CORPORATE_EXPERIENCE_IMAGE,
  CORPORATE_EXPERIENCE_PRINCIPLES,
  CORPORATE_HERO_IMAGE,
  CORPORATE_OCCASIONS,
  CORPORATE_VENUE_IMAGE,
} from '../data/corporateEventsMedia';

interface CorporateEnquiryResponse {
  referenceId: string;
  status: string;
  message: string;
}

const ARCHITECTURAL_EASE = [0.16, 1, 0.3, 1] as const;

export function CorporateEventsPage() {
  const reduceMotion = useReducedMotion();

  // Restrained scroll parallax for hero architecture image
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageScale = useTransform(heroScroll, [0, 1], reduceMotion ? [1, 1] : [1, 1.06]);

  // Section D interactive environment showcase
  const [activeEnvId, setActiveEnvId] = useState<string>(CORPORATE_ENVIRONMENT_SLIDES[0].id);
  const activeEnv =
    CORPORATE_ENVIRONMENT_SLIDES.find((item) => item.id === activeEnvId) ??
    CORPORATE_ENVIRONMENT_SLIDES[0];

  // Section F Corporate Enquiry Form state (connected to POST /api/enquiries/event)
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState<string>(CORPORATE_EVENT_TYPES[0]);
  const [preferredDate, setPreferredDate] = useState('');
  const [attendeeCount, setAttendeeCount] = useState('');
  const [requirements, setRequirements] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<CorporateEnquiryResponse | null>(null);

  const scrollToSection = (id: string, presetEventType?: string) => {
    if (presetEventType) {
      setEventType(presetEventType);
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!companyName.trim() || companyName.trim().length < 2) {
      setFormError('Please enter your company or organization name.');
      return;
    }
    if (!contactPerson.trim() || contactPerson.trim().length < 2) {
      setFormError('Please provide the name of the primary contact person.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid business or personal email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10–15 digit phone number.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please select a preferred event date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactPerson.trim(),
          companyName: companyName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          eventType: `Corporate — ${eventType}`,
          eventDate: preferredDate,
          expectedGuests: attendeeCount.trim() || 'To be confirmed',
          requirements: requirements.trim(),
          companyWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Unable to submit your corporate event enquiry right now.');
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
    <div className="bg-[#F5F5F1] text-[#172334] selection:bg-[#BCA477]/35 selection:text-[#172334]">
      {/* =================================================================== */}
      {/* HERO SECTION — ARCHITECTURAL FULL-WIDTH CORPORATE SHOWCASE          */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[92svh] flex flex-col justify-between bg-[#172334] text-[#F5F5F1] pt-24 lg:pt-28 pb-10 sm:pb-12 overflow-hidden"
      >
        <motion.div
          style={{ scale: heroImageScale }}
          className="absolute inset-0 will-change-transform"
        >
          <ResilientImage
            src={CORPORATE_HERO_IMAGE.src}
            alt={CORPORATE_HERO_IMAGE.alt}
            priority
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Controlled architectural midnight-navy gradient scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#172334]/82 via-[#172334]/48 to-[#172334]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#172334]/88 via-[#172334]/52 to-transparent"
        />

        {/* Top Breadcrumb Bar */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C8CDD1]/20 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C8CDD1]"
            >
              <Link to="/" className="hover:text-[#BCA477] transition-colors">
                Home
              </Link>
              <span aria-hidden="true" className="text-[#BCA477]">
                /
              </span>
              <Link to="/events" className="hover:text-[#BCA477] transition-colors">
                Events
              </Link>
              <span aria-hidden="true" className="text-[#BCA477]">
                /
              </span>
              <span className="text-[#F5F5F1] font-medium">Corporate Events</span>
            </nav>

            <Link
              to="/events"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#C8CDD1] hover:text-[#BCA477] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Events</span>
            </Link>
          </div>
        </div>

        {/* Hero Statement */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 sm:py-20">
          <div className="max-w-4xl space-y-6">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#BCA477] font-medium">
              Where Business Meets Exceptional Hospitality
            </p>

            <h1 className="font-editorial text-5xl sm:text-7xl lg:text-[5rem] leading-[0.99] tracking-[-0.015em] text-[#F5F5F1]">
              <LineReveal lines={['GATHER WITH PURPOSE.', 'ACHIEVE MORE.']} />
            </h1>

            <div className="w-16 h-[1px] bg-[#BCA477]" />

            <p className="text-base sm:text-lg text-[#F5F5F1]/85 leading-relaxed max-w-2xl font-light">
              Thoughtfully designed spaces for professional gatherings, meaningful conversations and
              memorable business occasions.
            </p>

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('corporate-enquiry')}
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#BCA477] text-[#172334] hover:bg-[#cbb58d] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <span>Enquire About Corporate Events</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('the-corporate-venue')}
                className="inline-flex items-center justify-center gap-3 px-7 py-4 border border-[#C8CDD1]/45 bg-[#172334]/55 text-[#F5F5F1] hover:border-[#BCA477] hover:text-[#BCA477] text-xs font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <span>Explore the Venue</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Architectural Strip */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 border-t border-[#C8CDD1]/20 pt-5 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[#C8CDD1]">
          <span>Conferences · Executive Meetings · Seminars · Gatherings</span>
          <span className="text-[#BCA477]">Sambodhi Retreat · NH-2, Dhanbad</span>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION A — A SPACE FOR IDEAS                                       */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F5F1] text-[#172334] border-b border-[#C8CDD1]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-3">
              <EditorialReveal>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#BCA477] font-semibold">
                  Section A · A Space for Ideas
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#172334] leading-[1.08] mt-2">
                  Composed Environments for Meaningful Decisions.
                </h2>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-7 space-y-5 lg:pt-1">
              <EditorialReveal delay={0.08}>
                <p className="text-base sm:text-lg text-[#30363D] leading-relaxed">
                  Successful conferences, offsites, and leadership meetings demand more than a room
                  with chairs. They benefit from acoustic stillness, clear spatial rhythm, and a
                  hospitality setting that allows every participant to stay focused.
                </p>
              </EditorialReveal>
              <EditorialReveal delay={0.14}>
                <p className="text-sm sm:text-base text-[#30363D]/80 leading-relaxed">
                  Located conveniently off NH-2 in Dhanbad, Sambodhi Retreat brings together a
                  calm resort atmosphere and dedicated indoor event hosting for organizations
                  planning conferences, executive meetings, seminars, and business gatherings.
                </p>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION B — THE CORPORATE VENUE (ARCHITECTURAL SHOWCASE)            */}
      {/* =================================================================== */}
      <section
        id="the-corporate-venue"
        className="py-20 sm:py-28 bg-[#172334] text-[#F5F5F1] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C8CDD1]/18 pb-8">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#BCA477]">
                Section B · The Corporate Venue
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[3.45rem] leading-[1.05] text-[#F5F5F1] tabular-nums">
                3,500 SQ. FT. SOUNDPROOF HALL
              </h2>
            </div>

            <div className="lg:col-span-4 lg:text-right">
              <p className="text-xs uppercase tracking-[0.18em] text-[#C8CDD1]/80">
                Supplied Venue Descriptor · Verify Prior to Final Booking
              </p>
            </div>
          </div>

          <ClipRevealFrame>
            <div className="border border-[#C8CDD1]/20 bg-[#30363D] overflow-hidden">
              <ParallaxFrame className="aspect-[16/9] max-h-[600px]" range={['-4%', '4%']}>
                <ResilientImage
                  src={CORPORATE_VENUE_IMAGE.src}
                  alt={CORPORATE_VENUE_IMAGE.alt}
                  className="w-full h-full object-cover"
                />
              </ParallaxFrame>
            </div>
          </ClipRevealFrame>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
            <div className="lg:col-span-7">
              <p className="text-base sm:text-lg text-[#F5F5F1]/90 leading-relaxed">
                Referenced across the Sambodhi Retreat Events overview as a{' '}
                <span className="text-[#BCA477] font-medium">3,500 sq. ft. soundproof hall</span>,
                the Dhanbad conference venue provides a quiet, climate-controlled indoor footprint
                suited for structured corporate assemblies, executive workshops, and private
                business sessions.
              </p>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[#C8CDD1]/20 lg:pl-8 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#BCA477]">
                Specification Confirmation
              </p>
              <p className="text-xs sm:text-sm text-[#C8CDD1] leading-relaxed">
                Final hall dimensions, permissible seating layouts, acoustic details, and any
                technical or audio-visual requirements are confirmed directly against current
                property records upon enquiry.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('corporate-enquiry')}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#BCA477] hover:text-[#F5F5F1] transition-colors pt-1 cursor-pointer"
              >
                <span>Request Current Venue Specifications</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION C — CORPORATE OCCASIONS (4 DISTINCT VISUAL CARDS)           */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F5F1] text-[#172334]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#C8CDD1]/70 pb-8">
            <EditorialReveal className="space-y-3 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#BCA477] font-semibold">
                Section C · Corporate Occasions
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#172334] leading-[1.08]">
                Formats Tailored to Your Agenda.
              </h2>
            </EditorialReveal>

            <EditorialReveal delay={0.08} className="max-w-md">
              <p className="text-sm text-[#30363D]/80 leading-relaxed">
                Explore four primary corporate hosting styles. Availability, setup geometry, and
                schedule requirements are confirmed per enquiry.
              </p>
            </EditorialReveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {CORPORATE_OCCASIONS.map((item, idx) => (
              <EditorialReveal
                key={item.id}
                delay={idx * 0.06}
                className="group bg-white border border-[#C8CDD1]/75 flex flex-col justify-between transition-colors hover:border-[#172334]/45"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#172334]">
                    <ResilientImage
                      src={item.src}
                      alt={item.alt}
                      className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                        item.objectPositionClass ?? 'object-center'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#172334]/60 via-transparent to-transparent"
                    />
                    <span className="absolute bottom-4 left-5 text-[11px] uppercase tracking-[0.22em] text-[#F5F5F1] font-medium tabular-nums">
                      {item.index} · {item.subtitle}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 space-y-3">
                    <h3 className="font-editorial text-3xl text-[#172334]">{item.title}</h3>
                    <p className="text-sm sm:text-base text-[#30363D]/85 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-[#C8CDD1]/50 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-[#30363D]/65">{item.inquiryNote}</span>
                  <button
                    type="button"
                    onClick={() => scrollToSection('corporate-enquiry', item.eventTypeValue)}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#172334] hover:text-[#BCA477] transition-colors cursor-pointer shrink-0"
                  >
                    <span>Enquire</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION D — THE EVENT ENVIRONMENT (INTERACTIVE ARCHITECTURAL TABS)  */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#30363D] text-[#F5F5F1]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C8CDD1]/20 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#BCA477]">
                Section D · The Event Environment
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F5F1] leading-[1.08]">
                Every Detail Organized With Restraint.
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm text-[#C8CDD1] leading-relaxed">
                Select a focus area below to inspect setup, presentation, seating, and hospitality
                concepts. Specific equipment, connectivity, or catering packages are not assumed
                and are verified upon enquiry.
              </p>
            </div>
          </div>

          {/* Interactive Horizontal Tab Selector */}
          <div
            role="tablist"
            aria-label="Corporate event environment views"
            className="grid grid-cols-2 lg:grid-cols-4 border border-[#C8CDD1]/25 divide-x divide-[#C8CDD1]/20 bg-[#172334]/60"
          >
            {CORPORATE_ENVIRONMENT_SLIDES.map((slide) => {
              const isActive = slide.id === activeEnv.id;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveEnvId(slide.id)}
                  className={`relative px-4 sm:px-6 py-4 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#172334] text-[#F5F5F1]'
                      : 'text-[#C8CDD1] hover:bg-[#172334]/45 hover:text-[#F5F5F1]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="corp-env-active-line"
                      transition={{ duration: 0.3, ease: ARCHITECTURAL_EASE }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#BCA477]"
                    />
                  )}
                  <span className="block text-[10px] uppercase tracking-[0.22em] text-[#BCA477] tabular-nums">
                    {slide.index}
                  </span>
                  <span className="block text-xs sm:text-sm font-medium mt-1 whitespace-nowrap truncate">
                    {slide.tabLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Environment Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeEnv.id}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -14 }}
              transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <div className="lg:col-span-7">
                <div className="aspect-[16/10] overflow-hidden border border-[#C8CDD1]/25 bg-[#172334]">
                  <ResilientImage
                    src={activeEnv.src}
                    alt={activeEnv.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#BCA477]">
                  {activeEnv.kicker}
                </p>
                <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F5F1] leading-[1.12]">
                  {activeEnv.title}
                </h3>
                <p className="text-sm sm:text-base text-[#F5F5F1]/85 leading-relaxed">
                  {activeEnv.description}
                </p>
                <div className="border-t border-[#C8CDD1]/20 pt-4">
                  <p className="text-xs text-[#C8CDD1] leading-relaxed">{activeEnv.note}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION E — A PROFESSIONAL EXPERIENCE                               */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F5F1] text-[#172334] border-b border-[#C8CDD1]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <ClipRevealFrame>
                <div className="border border-[#C8CDD1]/80 bg-[#172334] overflow-hidden">
                  <ResilientImage
                    src={CORPORATE_EXPERIENCE_IMAGE.src}
                    alt={CORPORATE_EXPERIENCE_IMAGE.alt}
                    className="w-full h-full aspect-[16/10] object-cover"
                  />
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#BCA477] font-semibold">
                  Section E · A Professional Experience
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#172334] leading-[1.08] mt-2">
                  Calm Architecture Elevates Every Conversation.
                </h2>
                <p className="text-sm sm:text-base text-[#30363D]/85 leading-relaxed mt-4">
                  From quiet arrival lobbies to well-paced transitions between sessions, a
                  well-organized hospitality setting lets teams focus on ideas, partnerships, and
                  long-term decisions without distraction.
                </p>
              </EditorialReveal>

              <div className="divide-y divide-[#C8CDD1]/70 border-y border-[#C8CDD1]/70">
                {CORPORATE_EXPERIENCE_PRINCIPLES.map((item) => (
                  <div key={item.number} className="py-4 space-y-1">
                    <div className="flex items-baseline gap-3">
                      <span className="text-[11px] uppercase tracking-[0.22em] text-[#BCA477] font-semibold tabular-nums">
                        {item.number}
                      </span>
                      <h3 className="text-sm font-semibold text-[#172334]">{item.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#30363D]/80 leading-relaxed pl-7">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION F — CORPORATE ENQUIRY FORM                                  */}
      {/* =================================================================== */}
      <section
        id="corporate-enquiry"
        className="py-20 sm:py-28 bg-[#EAEAE4] text-[#172334] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Desk Summary */}
            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal>
                <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#172334] font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-[#BCA477]" />
                  <span>Section F · Corporate Enquiry</span>
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#172334] leading-[1.08] mt-3">
                  Discuss Your Upcoming Event.
                </h2>
                <p className="text-sm sm:text-base text-[#30363D]/85 leading-relaxed mt-4">
                  Provide your organization’s preferred schedule, approximate attendee count, and
                  meeting format. Our Dhanbad events desk will follow up directly with verified
                  venue specifications, date availability, and tailored planning options.
                </p>
              </EditorialReveal>

              <div className="bg-[#172334] text-[#F5F5F1] p-7 sm:p-8 border border-[#BCA477]/35 space-y-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#BCA477]">
                  Corporate Events Desk · Dhanbad
                </p>
                <p className="text-sm text-[#F5F5F1]/85 leading-relaxed">
                  {VERIFIED_CONTACT.dhanbad.address}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                  <a
                    href={VERIFIED_CONTACT.dhanbad.phoneHref}
                    className="inline-flex items-center gap-2 text-[#BCA477] hover:text-[#F5F5F1] transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{VERIFIED_CONTACT.dhanbad.phone}</span>
                  </a>
                  <span aria-hidden="true" className="text-[#C8CDD1]/35">
                    ·
                  </span>
                  <a
                    href={VERIFIED_CONTACT.dhanbad.emailHref}
                    className="text-[#F5F5F1]/85 hover:text-[#BCA477] transition-colors underline underline-offset-4"
                  >
                    {VERIFIED_CONTACT.dhanbad.email}
                  </a>
                </div>
                <p className="text-xs text-[#C8CDD1]/80 leading-relaxed border-t border-[#C8CDD1]/18 pt-4">
                  Note: Specific seating capacities, technical AV setups, internet bandwidth,
                  catering inclusions, and corporate stay rates are confirmed directly upon enquiry.
                </p>
              </div>
            </div>

            {/* Right Connected Corporate Enquiry Form */}
            <div className="lg:col-span-7 bg-white border border-[#C8CDD1]/90 p-6 sm:p-10">
              {submitted ? (
                <div className="bg-[#172334] text-[#F5F5F1] p-8 border border-[#BCA477]/45 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#BCA477] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.22em] text-[#BCA477]">
                        Corporate Enquiry Logged
                      </p>
                      <h3 className="font-editorial text-3xl mt-1">
                        Reference: <span className="tabular-nums">{submitted.referenceId}</span>
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#F5F5F1]/88 leading-relaxed">{submitted.message}</p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/${VERIFIED_CONTACT.dhanbad.whatsappDigits}?text=${encodeURIComponent(
                        `Hello Sambodhi Retreat Corporate Events Desk,\nReference: ${submitted.referenceId}\nCompany: ${companyName}\nContact: ${contactPerson} (${phone})\nEvent Type: ${eventType}\nPreferred Date: ${preferredDate}\nAttendees: ${attendeeCount || 'To be confirmed'}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#BCA477] text-[#172334] hover:bg-[#cbb58d] transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Continue on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="px-6 py-3.5 text-xs tracking-[0.18em] uppercase border border-[#C8CDD1]/45 text-[#F5F5F1] hover:border-[#BCA477] transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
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

                  <div className="border-b border-[#C8CDD1]/60 pb-4">
                    <h3 className="font-editorial text-3xl text-[#172334]">
                      Corporate Event Brief
                    </h3>
                    <p className="text-xs text-[#30363D]/70 mt-1">
                      Submitted directly to the Sambodhi Retreat events backend (/api/enquiries/event)
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 bg-red-950/6 border border-red-800/35 text-red-950 text-sm"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-800" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="corp-company"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                      >
                        Company Name *
                      </label>
                      <input
                        id="corp-company"
                        type="text"
                        required
                        placeholder="Organization or company"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] focus:outline-none focus:border-[#172334]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="corp-contact"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                      >
                        Contact Person *
                      </label>
                      <input
                        id="corp-contact"
                        type="text"
                        required
                        placeholder="Full name"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] focus:outline-none focus:border-[#172334]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="corp-email"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                      >
                        Email *
                      </label>
                      <input
                        id="corp-email"
                        type="email"
                        required
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] focus:outline-none focus:border-[#172334]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="corp-phone"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="corp-phone"
                        type="tel"
                        required
                        placeholder="+91 98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] tabular-nums focus:outline-none focus:border-[#172334]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="corp-type"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                      >
                        Event Type
                      </label>
                      <select
                        id="corp-type"
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] focus:outline-none focus:border-[#172334]"
                      >
                        {CORPORATE_EVENT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="corp-date"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                      >
                        Preferred Date *
                      </label>
                      <input
                        id="corp-date"
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] tabular-nums focus:outline-none focus:border-[#172334]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="corp-attendees"
                      className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                    >
                      Approximate Attendee Count
                    </label>
                    <input
                      id="corp-attendees"
                      type="text"
                      placeholder="e.g. 120 attendees"
                      value={attendeeCount}
                      onChange={(e) => setAttendeeCount(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] tabular-nums focus:outline-none focus:border-[#172334]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="corp-requirements"
                      className="block text-[11px] uppercase tracking-[0.18em] text-[#30363D] font-medium mb-1.5"
                    >
                      Additional Requirements
                    </label>
                    <textarea
                      id="corp-requirements"
                      rows={4}
                      placeholder="Preferred seating arrangement, session schedule, technical or refreshment needs, or overnight stay enquiries..."
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      className="w-full p-3.5 bg-[#F5F5F1]/60 border border-[#C8CDD1] text-sm text-[#172334] focus:outline-none focus:border-[#172334]"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#172334] text-[#F5F5F1] hover:bg-[#30363D] disabled:opacity-60 text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>
                        {submitting ? 'Submitting Brief...' : 'Discuss Your Corporate Event'}
                      </span>
                    </button>

                    <Link
                      to="/events"
                      className="text-xs uppercase tracking-[0.18em] text-[#30363D] hover:text-[#172334] transition-colors"
                    >
                      Back to Events Overview →
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
