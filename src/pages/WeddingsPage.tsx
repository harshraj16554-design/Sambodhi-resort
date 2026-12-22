import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarHeart,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Loader2,
  Maximize2,
  MessageSquare,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Sparkles,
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
  WordReveal,
} from '../components/MotionPrimitives';
import { VERIFIED_CONTACT } from '../data/resortData';
import {
  WEDDING_CELEBRATION_TYPES,
  WEDDING_EXPERIENCE_PILLARS,
  WEDDING_FILM_CONFIG,
  WEDDING_HERO_IMAGE,
  WEDDING_MOMENTS,
  WEDDING_NIGHT_FEATURE_IMAGE,
  WEDDING_STORY_SETTING_IMAGE,
  type WeddingMomentItem,
} from '../data/weddingMedia';

interface WeddingEnquiryResponse {
  referenceId: string;
  status: string;
  message: string;
}

export function WeddingsPage() {
  const reduceMotion = useReducedMotion();

  // Parallax hero frame
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageScale = useTransform(
    heroScrollProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [1, 1.08]
  );
  const heroImageOpacity = useTransform(
    heroScrollProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [1, 0.72]
  );

  // Wedding Film Player state
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(WEDDING_FILM_CONFIG.durationSec);
  const [videoError, setVideoError] = useState(false);

  // Lightbox for Wedding Moments
  const [lightboxMoment, setLightboxMoment] = useState<WeddingMomentItem | null>(null);

  // Section F Enquiry Form state (connected to POST /api/enquiries/event)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [guestCount, setGuestCount] = useState('150–300 Guests');
  const [celebrationType, setCelebrationType] = useState<string>(WEDDING_CELEBRATION_TYPES[0]);
  const [requirements, setRequirements] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<WeddingEnquiryResponse | null>(null);

  // Lightbox keyboard handling
  useEffect(() => {
    if (!lightboxMoment) return;

    const currentIndex = WEDDING_MOMENTS.findIndex((item) => item.id === lightboxMoment.id);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxMoment(null);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (currentIndex + 1) % WEDDING_MOMENTS.length;
        setLightboxMoment(WEDDING_MOMENTS[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = (currentIndex - 1 + WEDDING_MOMENTS.length) % WEDDING_MOMENTS.length;
        setLightboxMoment(WEDDING_MOMENTS[prevIdx]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxMoment]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  // Determine active scene in the 5-scene wedding film
  const activeScene =
    WEDDING_FILM_CONFIG.scenes.find(
      (scene) => currentTime >= scene.startSec && currentTime < scene.endSec
    ) ?? WEDDING_FILM_CONFIG.scenes[WEDDING_FILM_CONFIG.scenes.length - 1];

  const showFinalOverlay =
    videoEnded || (hasStarted && duration > 0 && currentTime >= Math.max(14.5, duration - 2.6));

  const toggleVideoPlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (videoEnded) {
      video.currentTime = 0;
      setVideoEnded(false);
    }

    if (video.paused) {
      try {
        await video.play();
        setIsPlaying(true);
        setHasStarted(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const replayWeddingFilm = async () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setVideoEnded(false);
    setHasStarted(true);
    try {
      await video.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const seekToScene = async (startSec: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = startSec;
    setCurrentTime(startSec);
    setVideoEnded(false);
    setHasStarted(true);
    try {
      await video.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleTimelineScrub = (nextSec: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = nextSec;
    setCurrentTime(nextSec);
    if (nextSec < duration - 0.3) {
      setVideoEnded(false);
    }
  };

  const toggleFullscreen = () => {
    const el = videoContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const formatTime = (sec: number) => {
    const rounded = Math.max(0, Math.floor(sec));
    const mins = Math.floor(rounded / 60);
    const secs = rounded % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || name.trim().length < 2) {
      setFormError('Please enter your name so our wedding desk can address your enquiry.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10–15 digit contact number.');
      return;
    }
    if (!weddingDate) {
      setFormError('Please select a preferred wedding or celebration date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          eventType: celebrationType,
          eventDate: weddingDate,
          expectedGuests: guestCount.trim() || 'To be discussed',
          requirements: requirements.trim(),
          companyWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Unable to submit your wedding enquiry right now.');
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
    <div className="bg-[#F7F0E7] text-[#172B22] selection:bg-[#C6A66A]/30 selection:text-[#421D2B]">
      {/* =================================================================== */}
      {/* HERO — CINEMATIC WEDDING EXPERIENCE                                 */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#101E19] text-[#F7F0E7] pt-24 lg:pt-28 pb-10 sm:pb-14"
      >
        {/* Background photography with smooth scroll scale */}
        <motion.div
          style={{ scale: heroImageScale, opacity: heroImageOpacity }}
          className="absolute inset-0 will-change-transform"
        >
          <ResilientImage
            src={WEDDING_HERO_IMAGE.src}
            alt={WEDDING_HERO_IMAGE.alt}
            priority
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Rich wine-to-midnight protective gradient scrim for crisp WCAG AA contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#101E19]/75 via-[#421D2B]/35 to-[#101E19]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#101E19]/82 via-[#101E19]/35 to-transparent"
        />

        {/* Top Breadcrumb Bar */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F7F0E7]/15 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#F7F0E7]/80"
            >
              <Link to="/" className="hover:text-[#C6A66A] transition-colors">
                Home
              </Link>
              <span aria-hidden="true" className="text-[#C6A66A]">
                →
              </span>
              <Link to="/events" className="hover:text-[#C6A66A] transition-colors">
                Events
              </Link>
              <span aria-hidden="true" className="text-[#C6A66A]">
                →
              </span>
              <span className="text-[#C6A66A]">Weddings</span>
            </nav>

            <Link
              to="/events"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#F7F0E7]/85 hover:text-[#C6A66A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Events</span>
            </Link>
          </div>
        </div>

        {/* Hero Copy Block */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="max-w-4xl space-y-6 sm:space-y-7">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.3em] text-[#C6A66A] font-medium">
              Sambodhi Retreat · Royal Celebrations &amp; Receptions
            </p>

            <h1 className="font-editorial text-5xl sm:text-7xl lg:text-[5.5rem] leading-[0.98] tracking-[-0.015em] text-[#F7F0E7] uppercase">
              <LineReveal lines={['WHERE FOREVER', 'BEGINS']} />
            </h1>

            <p className="font-editorial italic text-xl sm:text-2xl lg:text-[1.75rem] text-[#F7F0E7]/90 leading-relaxed max-w-2xl font-light">
              “Celebrate your most beautiful beginning in an atmosphere of timeless elegance,
              extraordinary hospitality and unforgettable moments.”
            </p>

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() => scrollToSection('plan-your-wedding')}
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#C6A66A] text-[#101E19] hover:bg-[#d6b981] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  <span>Enquire for Your Wedding</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </MagneticCTA>

              <button
                type="button"
                onClick={() => scrollToSection('wedding-film')}
                className="inline-flex items-center justify-center gap-3 px-7 py-4 border border-[#F7F0E7]/40 bg-[#421D2B]/45 backdrop-blur-sm text-[#F7F0E7] hover:border-[#C6A66A] hover:text-[#C6A66A] text-xs font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Explore the Experience</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Unboxed Editorial Meta + Scroll Cue */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 flex flex-wrap items-end justify-between gap-6 border-t border-[#F7F0E7]/15 pt-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#F7F0E7]/75">
            Open-Air Wedding Lawns · 3,500 sq. ft. Soundproof Hall · On-Site Cottages · NH-2 Dhanbad
          </p>

          <button
            type="button"
            onClick={() => scrollToSection('wedding-film')}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] hover:text-[#F7F0E7] transition-colors cursor-pointer"
          >
            <span>Scroll to Film</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SPECIAL FEATURE — SIGNATURE WEDDING FILM                            */}
      {/* =================================================================== */}
      <section
        id="wedding-film"
        className="relative bg-[#421D2B] text-[#F7F0E7] py-20 sm:py-28 scroll-mt-20 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          {/* Header Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                <Film className="w-3.5 h-3.5" />
                <span>{WEDDING_FILM_CONFIG.eyebrow}</span>
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl lg:text-[3.35rem] leading-[1.08] tracking-tight text-[#F7F0E7]">
                <WordReveal text={WEDDING_FILM_CONFIG.title} />
              </h2>
            </div>

            <div className="lg:col-span-4 lg:text-right space-y-1.5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#B98782]">
                Five-Chapter Celebration Preview
              </p>
              <p className="text-sm text-[#F7F0E7]/80 leading-relaxed">
                From twilight arrival across manicured lawns to candlelit reception glow under open night skies.
              </p>
            </div>
          </div>

          {/* Cinematic 16:9 HTML5 Video Player */}
          <div
            ref={videoContainerRef}
            className="relative bg-[#101E19] border border-[#C6A66A]/35 shadow-2xl overflow-hidden"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#101E19]">
              {!videoError ? (
                <video
                  ref={videoRef}
                  src={WEDDING_FILM_CONFIG.videoUrl}
                  poster={WEDDING_FILM_CONFIG.posterUrl}
                  playsInline
                  muted
                  preload="none"
                  aria-label="An Evening to Remember — The Sambodhi Wedding Film"
                  onLoadedMetadata={(e) => {
                    const vid = e.currentTarget;
                    if (vid.duration && Number.isFinite(vid.duration)) {
                      setDuration(vid.duration);
                    }
                  }}
                  onTimeUpdate={(e) => {
                    setCurrentTime(e.currentTarget.currentTime);
                  }}
                  onEnded={() => {
                    setIsPlaying(false);
                    setVideoEnded(true);
                  }}
                  onPlay={() => {
                    setIsPlaying(true);
                    setHasStarted(true);
                    setVideoEnded(false);
                  }}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setVideoError(true)}
                  onClick={toggleVideoPlay}
                  className="w-full h-full object-cover cursor-pointer"
                />
              ) : (
                <ResilientImage
                  src={WEDDING_FILM_CONFIG.posterUrl}
                  alt={WEDDING_FILM_CONFIG.posterAlt}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Subtle Top Vignette & Active Scene Tag */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#101E19]/75 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#101E19]/90 via-[#101E19]/45 to-transparent"
              />

              {/* Top-left subtle scene counter */}
              <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#F7F0E7]/90">
                <span className="text-[#C6A66A] font-medium tabular-nums">
                  Scene {activeScene.number} / 05
                </span>
                <span className="text-[#F7F0E7]/40">·</span>
                <span className="hidden sm:inline">{activeScene.title}</span>
              </div>

              {/* Center Play Button Overlay before start */}
              {!isPlaying && !showFinalOverlay && !videoError && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#101E19]/30">
                  <button
                    type="button"
                    onClick={toggleVideoPlay}
                    aria-label="Play Sambodhi Wedding Film"
                    className="group flex flex-col items-center gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A66A]"
                  >
                    <span className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center border border-[#C6A66A]/70 bg-[#421D2B]/80 backdrop-blur-md text-[#C6A66A] group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-all duration-300">
                      <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-current ml-1" />
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.28em] text-[#F7F0E7] font-medium">
                      {hasStarted ? 'Resume Film' : 'Play Wedding Film'}
                    </span>
                  </button>
                </div>
              )}

              {/* Final Frame Overlay Message ("MAKE YOUR MOST BEAUTIFUL MOMENTS TIMELESS.") */}
              <AnimatePresence>
                {showFinalOverlay && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="absolute inset-0 bg-[#101E19]/65 backdrop-blur-[2px] flex flex-col items-center justify-center text-center px-6 py-8"
                  >
                    <p className="text-[11px] uppercase tracking-[0.3em] text-[#C6A66A] mb-3">
                      Sambodhi Retreat · Dhanbad
                    </p>
                    <p className="font-editorial text-2xl sm:text-4xl lg:text-5xl text-[#F7F0E7] max-w-3xl leading-[1.12] tracking-wide">
                      {WEDDING_FILM_CONFIG.finalFrameMessage}
                    </p>
                    {videoEnded && (
                      <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                        <button
                          type="button"
                          onClick={replayWeddingFilm}
                          className="inline-flex items-center gap-2 px-6 py-3 bg-[#C6A66A] text-[#101E19] hover:bg-[#d6b981] text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Replay Film</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToSection('plan-your-wedding')}
                          className="inline-flex items-center gap-2 px-6 py-3 border border-[#F7F0E7]/45 text-[#F7F0E7] hover:border-[#C6A66A] hover:text-[#C6A66A] text-[11px] uppercase tracking-[0.2em] transition-colors cursor-pointer"
                        >
                          <span>Begin Wedding Enquiry</span>
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom Controls Bar */}
              {!videoError && (
                <div className="absolute inset-x-0 bottom-0 z-20 px-4 sm:px-6 pb-4 pt-6 flex flex-col gap-3">
                  {/* Scrubber */}
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={duration || 17.29}
                      step={0.05}
                      value={currentTime}
                      onChange={(e) => handleTimelineScrub(Number(e.target.value))}
                      aria-label="Scrub wedding film timeline"
                      className="w-full accent-[#C6A66A] h-1 bg-[#F7F0E7]/25 cursor-pointer"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={toggleVideoPlay}
                        aria-label={isPlaying ? 'Pause film' : 'Play film'}
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#F7F0E7] hover:text-[#C6A66A] transition-colors cursor-pointer"
                      >
                        {isPlaying ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                        <span>{isPlaying ? 'Pause' : 'Play'}</span>
                      </button>

                      <span className="text-xs text-[#F7F0E7]/75 tabular-nums">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>

                      <span className="hidden md:inline-block text-xs text-[#B98782] truncate max-w-md">
                        — {activeScene.description}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={replayWeddingFilm}
                        aria-label="Restart wedding film"
                        className="p-2 text-[#F7F0E7]/80 hover:text-[#C6A66A] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label="Toggle fullscreen film player"
                        className="p-2 text-[#F7F0E7]/80 hover:text-[#C6A66A] transition-colors cursor-pointer"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5-Chapter Storyline Interactive Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#C6A66A]/20 bg-[#172B22] border-t border-[#C6A66A]/25">
              {WEDDING_FILM_CONFIG.scenes.map((scene) => {
                const isActive = activeScene.id === scene.id;
                const progressWidth = isActive
                  ? Math.min(
                      100,
                      Math.max(
                        0,
                        ((currentTime - scene.startSec) /
                          Math.max(0.5, scene.endSec - scene.startSec)) *
                          100
                      )
                    )
                  : currentTime >= scene.endSec
                    ? 100
                    : 0;

                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => seekToScene(scene.startSec)}
                    className={`relative text-left p-4 sm:p-5 transition-colors cursor-pointer ${
                      isActive ? 'bg-[#421D2B]/70' : 'hover:bg-[#421D2B]/35'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      style={{ width: `${progressWidth}%` }}
                      className="absolute top-0 left-0 h-[2px] bg-[#C6A66A] transition-all duration-150"
                    />
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                      <span>Chapter {scene.number}</span>
                      <span>
                        {scene.startSec.toFixed(0)}s–{scene.endSec.toFixed(0)}s
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg text-[#F7F0E7] mt-1.5">{scene.title}</h3>
                    <p className="text-xs text-[#F7F0E7]/70 mt-1 line-clamp-2">{scene.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transparent Film & Fireworks Notice */}
          <EditorialReveal>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-[#C6A66A]/25 pt-6 text-xs text-[#F7F0E7]/80 leading-relaxed">
              <p className="max-w-4xl">{WEDDING_FILM_CONFIG.honestyNotice}</p>
              <span className="shrink-0 uppercase tracking-[0.2em] text-[#C6A66A]">
                Concept Film · Replaceable MP4
              </span>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION A — THE ART OF CELEBRATION                                  */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F7F0E7] text-[#172B22]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <EditorialReveal>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#421D2B] font-semibold">
                Section A · The Art of Celebration
              </p>
              <h2 className="font-editorial text-4xl sm:text-6xl text-[#172B22] leading-[1.08] mt-3">
                Crafted for Families, Vows &amp; Timeless Hospitality.
              </h2>
              <div className="w-16 h-[1px] bg-[#C6A66A] mx-auto my-6" />
              <p className="text-base sm:text-lg text-[#344536] leading-relaxed">
                A wedding at Sambodhi Retreat is shaped by stillness and grandeur in equal measure.
                Set amidst lush greenery off NH-2 in Dhanbad, our sanctuary welcomes families into an
                unhurried celebration environment — where open twilight lawns, pinewood cottages, and
                attentive culinary service frame every ritual with quiet grace.
              </p>
            </EditorialReveal>

            <div className="pt-4 flex flex-wrap justify-center gap-x-8 gap-y-2 text-xs uppercase tracking-[0.2em] text-[#421D2B]">
              <span>Grand Open-Air Lawns</span>
              <span aria-hidden="true" className="text-[#C6A66A]">
                ·
              </span>
              <span>3,500 sq. ft. Soundproof Hall</span>
              <span aria-hidden="true" className="text-[#C6A66A]">
                ·
              </span>
              <span>On-Site Guest Cottages</span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION B — A SETTING FOR YOUR STORY                                */}
      {/* =================================================================== */}
      <section className="py-16 sm:py-24 bg-[#EFE5D7] text-[#172B22] border-y border-[#C6A66A]/25">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Landscape Frame */}
            <div className="lg:col-span-7">
              <ClipRevealFrame>
                <div className="border border-[#C6A66A]/40 bg-[#101E19] overflow-hidden">
                  <ParallaxFrame className="aspect-[4/3]">
                    <ResilientImage
                      src={WEDDING_STORY_SETTING_IMAGE.src}
                      alt={WEDDING_STORY_SETTING_IMAGE.alt}
                      className="w-full h-full object-cover"
                    />
                  </ParallaxFrame>
                </div>
              </ClipRevealFrame>
            </div>

            {/* Editorial Narrative */}
            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal>
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#421D2B] font-semibold">
                  Section B · A Setting for Your Story
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#172B22] leading-[1.08] mt-3">
                  Where Open Lawns Meet Warm Sanctuary Calm.
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1}>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  From daytime haldi gatherings shaded by mature foliage to evening pheras beneath
                  floral arches and warm chandelier light, our expansive lawns adapt gracefully to
                  custom celebration layouts.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.16}>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  For air-conditioned sangeet evenings, milestone meals, or weather-ready indoor
                  seating, our soundproof Conference Hall (~3,500 sq. ft., 100–400 guests) sits just
                  steps away — alongside cottage accommodations so close relatives never leave the
                  serenity of the retreat.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 border-t border-[#421D2B]/15 space-y-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#421D2B] font-medium">
                    Verified Dhanbad Grounds &amp; Sister Convention Access
                  </p>
                  <p className="text-xs text-[#344536] leading-relaxed">
                    Enquire directly for custom outdoor lawn dimensions, guest cottage room blocks,
                    or large-format Sambodhi group convention requirements.
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToSection('plan-your-wedding')}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#421D2B] hover:text-[#172B22] border-b border-[#C6A66A] pb-1 transition-colors cursor-pointer"
                  >
                    <span>Discuss Venue Layouts</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION C — WEDDING MOMENTS (3 DISTINCT FULL-FRAME PHOTO BLOCKS)    */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F7F0E7] text-[#172B22]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#421D2B]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#421D2B] font-semibold">
                Section C · Wedding Moments
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#172B22] leading-[1.08]">
                Three Chapters of a Celebration.
              </h2>
            </div>
            <p className="text-sm text-[#344536] max-w-md leading-relaxed">
              Every milestone carries its own cadence — from sacred morning and twilight rituals to
              joyous music and candlelit banquet toasts. Click any visual to inspect in detail.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {WEDDING_MOMENTS.map((moment, idx) => (
              <EditorialReveal key={moment.id} delay={idx * 0.08} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setLightboxMoment(moment)}
                  aria-label={`View ${moment.title} photograph in fullscreen`}
                  className="relative aspect-[4/3] w-full overflow-hidden border border-[#C6A66A]/35 bg-[#101E19] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#421D2B]"
                >
                  <ResilientImage
                    src={moment.src}
                    alt={moment.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#101E19]/75 via-transparent to-transparent"
                  />
                  <span className="absolute top-4 left-4 text-[11px] uppercase tracking-[0.24em] text-[#F7F0E7]/90 font-medium tabular-nums">
                    {moment.index} · {moment.label}
                  </span>
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#C6A66A] bg-[#101E19]/75 px-3 py-1.5 border border-[#C6A66A]/35">
                    <Expand className="w-3 h-3" />
                    <span>Inspect</span>
                  </span>
                </button>

                <div className="pt-6 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-editorial text-3xl text-[#421D2B]">{moment.title}</h3>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#172B22]/75 font-medium">
                      {moment.subtitle}
                    </p>
                    <p className="text-sm text-[#344536] leading-relaxed">{moment.description}</p>
                  </div>
                  <p className="pt-3 border-t border-[#421D2B]/12 text-[11px] text-[#421D2B]/80 italic">
                    {moment.conceptNote}
                  </p>
                </div>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION D — THE WEDDING EXPERIENCE (ENQUIRY-BASED PILLARS)          */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#172B22] text-[#F7F0E7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/25 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                Section D · The Wedding Experience
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F7F0E7] leading-[1.08]">
                Thoughtful Hospitality, Tailored Upon Consultation.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm text-[#F7F0E7]/80 leading-relaxed">
                Every celebration at Sambodhi Retreat is bespoke rather than pre-packaged. All décor
                concepts, catering spreads, room blocks, and outdoor arrangements are finalized with
                our events desk upon enquiry.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#C6A66A]/20 border-b border-[#C6A66A]/20">
            {WEDDING_EXPERIENCE_PILLARS.map((pillar, idx) => (
              <EditorialReveal
                key={pillar.number}
                delay={idx * 0.04}
                className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
              >
                <div className="lg:col-span-4 space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-[#C6A66A] tabular-nums">
                    {pillar.number}
                  </span>
                  <h3 className="font-editorial text-3xl text-[#F7F0E7]">{pillar.title}</h3>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#B98782]">
                    {pillar.arrangementStatus}
                  </p>
                </div>

                <div className="lg:col-span-8 space-y-4">
                  <p className="text-base text-[#F7F0E7]/95 leading-relaxed">{pillar.summary}</p>
                  <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {pillar.details.map((detail) => (
                      <li
                        key={detail}
                        className="text-xs sm:text-sm text-[#F7F0E7]/75 leading-relaxed border-t border-[#C6A66A]/20 pt-3"
                      >
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION E — A NIGHT TO REMEMBER                                     */}
      {/* =================================================================== */}
      <section className="relative py-24 sm:py-36 bg-[#101E19] text-[#F7F0E7] overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src={WEDDING_NIGHT_FEATURE_IMAGE.src}
            alt={WEDDING_NIGHT_FEATURE_IMAGE.alt}
            className="w-full h-full object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#101E19]/85 via-[#421D2B]/45 to-[#101E19]/92"
          />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 text-center">
          <EditorialReveal className="max-w-3xl mx-auto space-y-6">
            <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Section E · Twilight Panorama</span>
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] leading-[1.06] text-[#F7F0E7]">
              A Night to Remember
            </h2>
            <p className="font-editorial italic text-xl sm:text-2xl text-[#F7F0E7]/90 leading-relaxed">
              “When warm lights mirror the quiet night across manicured lawns, the smallest toast
              becomes an heirloom memory.”
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('wedding-film')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#C6A66A] text-[#C6A66A] hover:bg-[#C6A66A] hover:text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Watch the Wedding Film</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('plan-your-wedding')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#421D2B] border border-[#F7F0E7]/25 text-[#F7F0E7] hover:border-[#C6A66A] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <span>Reserve Consultation Dates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION F — PLAN YOUR WEDDING (CONNECTED ENQUIRY FORM)              */}
      {/* =================================================================== */}
      <section
        id="plan-your-wedding"
        className="py-20 sm:py-28 bg-[#F7F0E7] text-[#172B22] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Editorial Desk Column */}
            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal>
                <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#421D2B] font-semibold">
                  <CalendarHeart className="w-3.5 h-3.5" />
                  <span>Section F · Plan Your Wedding</span>
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#172B22] leading-[1.08] mt-3">
                  Begin the Conversation with Our Weddings Desk.
                </h2>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed mt-4">
                  Share your preferred celebration dates, guest estimate, and vision. Our Dhanbad
                  events specialists will confirm venue availability, room-block options, and
                  custom layout possibilities directly.
                </p>
              </EditorialReveal>

              <div className="bg-[#421D2B] text-[#F7F0E7] p-7 sm:p-8 border border-[#C6A66A]/35 space-y-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  Direct Hospitality Desk · Dhanbad
                </p>
                <div className="space-y-3 text-sm">
                  <p className="text-[#F7F0E7]/90 leading-relaxed">
                    {VERIFIED_CONTACT.dhanbad.address}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href={VERIFIED_CONTACT.dhanbad.phoneHref}
                      className="inline-flex items-center gap-2 text-[#C6A66A] hover:text-[#F7F0E7] transition-colors tabular-nums"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{VERIFIED_CONTACT.dhanbad.phone}</span>
                    </a>
                    <span className="text-[#F7F0E7]/30">·</span>
                    <a
                      href={VERIFIED_CONTACT.dhanbad.emailHref}
                      className="text-[#F7F0E7]/85 hover:text-[#C6A66A] transition-colors underline underline-offset-4"
                    >
                      {VERIFIED_CONTACT.dhanbad.email}
                    </a>
                  </div>
                </div>
                <p className="text-xs text-[#B98782] leading-relaxed border-t border-[#C6A66A]/20 pt-4">
                  Note: Decor concepts, celebration styling, and outdoor fireworks permissions are
                  confirmed individually upon enquiry in accordance with resort and local guidelines.
                </p>
              </div>
            </div>

            {/* Right Connected Wedding Enquiry Form */}
            <div className="lg:col-span-7 bg-white border border-[#C6A66A]/40 p-6 sm:p-10 shadow-sm">
              {submitted ? (
                <div className="bg-[#421D2B] text-[#F7F0E7] p-8 border border-[#C6A66A]/45 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#C6A66A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        Wedding Consultation Logged
                      </p>
                      <h3 className="font-editorial text-3xl mt-1">
                        Reference: <span className="tabular-nums">{submitted.referenceId}</span>
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#F7F0E7]/90 leading-relaxed">{submitted.message}</p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/${VERIFIED_CONTACT.dhanbad.whatsappDigits}?text=${encodeURIComponent(
                        `Hello Sambodhi Retreat Weddings Desk,\nReference: ${submitted.referenceId}\nCelebration: ${celebrationType}\nPreferred Date: ${weddingDate}\nGuest Count: ${guestCount}\nName: ${name} (${phone})`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d6b981] transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Continue on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="px-6 py-3.5 text-xs tracking-[0.18em] uppercase border border-[#C6A66A]/45 text-[#F7F0E7] hover:border-[#C6A66A] transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {/* Honeypot field matching backend spam guard */}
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

                  <div className="border-b border-[#421D2B]/12 pb-4">
                    <h3 className="font-editorial text-3xl text-[#421D2B]">
                      Wedding Enquiry &amp; Date Check
                    </h3>
                    <p className="text-xs text-[#344536] mt-1">
                      Complimentary initial layout consultation · Response within 24 hours
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 bg-[#421D2B]/8 border border-[#421D2B]/35 text-[#421D2B] text-sm"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="wedding-name"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#421D2B] font-medium mb-1.5"
                      >
                        Name *
                      </label>
                      <input
                        id="wedding-name"
                        type="text"
                        required
                        placeholder="Bride, Groom or Family Host Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F7F0E7]/45 border border-[#421D2B]/20 text-sm text-[#172B22] focus:outline-none focus:border-[#421D2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wedding-email"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#421D2B] font-medium mb-1.5"
                      >
                        Email *
                      </label>
                      <input
                        id="wedding-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F7F0E7]/45 border border-[#421D2B]/20 text-sm text-[#172B22] focus:outline-none focus:border-[#421D2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wedding-phone"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#421D2B] font-medium mb-1.5"
                      >
                        Phone *
                      </label>
                      <input
                        id="wedding-phone"
                        type="tel"
                        required
                        placeholder="+91 98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F7F0E7]/45 border border-[#421D2B]/20 text-sm text-[#172B22] tabular-nums focus:outline-none focus:border-[#421D2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wedding-date"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#421D2B] font-medium mb-1.5"
                      >
                        Preferred Wedding Date *
                      </label>
                      <input
                        id="wedding-date"
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={weddingDate}
                        onChange={(e) => setWeddingDate(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F7F0E7]/45 border border-[#421D2B]/20 text-sm text-[#172B22] tabular-nums focus:outline-none focus:border-[#421D2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wedding-guests"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#421D2B] font-medium mb-1.5"
                      >
                        Approximate Guest Count
                      </label>
                      <input
                        id="wedding-guests"
                        type="text"
                        placeholder="e.g. 250 Guests"
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F7F0E7]/45 border border-[#421D2B]/20 text-sm text-[#172B22] tabular-nums focus:outline-none focus:border-[#421D2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wedding-type"
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#421D2B] font-medium mb-1.5"
                      >
                        Type of Celebration
                      </label>
                      <select
                        id="wedding-type"
                        value={celebrationType}
                        onChange={(e) => setCelebrationType(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F7F0E7]/45 border border-[#421D2B]/20 text-sm text-[#172B22] focus:outline-none focus:border-[#421D2B]"
                      >
                        {WEDDING_CELEBRATION_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="wedding-requirements"
                      className="block text-[11px] uppercase tracking-[0.18em] text-[#421D2B] font-medium mb-1.5"
                    >
                      Additional Requirements
                    </label>
                    <textarea
                      id="wedding-requirements"
                      rows={4}
                      placeholder="Share lawn preferences, cottage room-block needs, sangeet or mandap décor ideas, or catering notes..."
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      className="w-full p-3.5 bg-[#F7F0E7]/45 border border-[#421D2B]/20 text-sm text-[#172B22] focus:outline-none focus:border-[#421D2B]"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#421D2B] text-[#F7F0E7] hover:bg-[#572638] disabled:opacity-60 text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>
                        {submitting ? 'Submitting Enquiry...' : 'Begin Your Wedding Journey'}
                      </span>
                    </button>

                    <Link
                      to="/events"
                      className="text-xs uppercase tracking-[0.18em] text-[#344536] hover:text-[#421D2B] transition-colors"
                    >
                      Explore Corporate &amp; Other Events →
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* FULLSCREEN LIGHTBOX FOR WEDDING MOMENTS                             */}
      {/* =================================================================== */}
      <AnimatePresence>
        {lightboxMoment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxMoment.title}
            className="fixed inset-0 z-50 bg-[#101E19]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxMoment(null)}
          >
            <div
              className="relative max-w-5xl w-full bg-[#172B22] border border-[#C6A66A]/40 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxMoment(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-[#101E19]/80 border border-[#C6A66A]/40 text-[#F7F0E7] hover:text-[#C6A66A] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-[16/10] bg-[#101E19]">
                <ResilientImage
                  src={lightboxMoment.src}
                  alt={lightboxMoment.alt}
                  className="w-full h-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => {
                    const idx = WEDDING_MOMENTS.findIndex((m) => m.id === lightboxMoment.id);
                    const prev =
                      WEDDING_MOMENTS[(idx - 1 + WEDDING_MOMENTS.length) % WEDDING_MOMENTS.length];
                    setLightboxMoment(prev);
                  }}
                  aria-label="Previous moment"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#101E19]/80 border border-[#C6A66A]/35 text-[#F7F0E7] hover:text-[#C6A66A] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const idx = WEDDING_MOMENTS.findIndex((m) => m.id === lightboxMoment.id);
                    const next = WEDDING_MOMENTS[(idx + 1) % WEDDING_MOMENTS.length];
                    setLightboxMoment(next);
                  }}
                  aria-label="Next moment"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#101E19]/80 border border-[#C6A66A]/35 text-[#F7F0E7] hover:text-[#C6A66A] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#F7F0E7]">
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                    {lightboxMoment.index} · {lightboxMoment.label}
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl">{lightboxMoment.title}</h3>
                  <p className="text-sm text-[#F7F0E7]/80 max-w-2xl">
                    {lightboxMoment.description}
                  </p>
                </div>
                <p className="text-xs text-[#B98782] shrink-0 max-w-xs">
                  {lightboxMoment.conceptNote}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
