import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Film,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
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
} from '../components/MotionPrimitives';
import {
  VIDEOS_HERO,
  VIDEO_FILMS,
  type VideoFilmItem,
} from '../data/videosGalleryMedia';

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function VideosGalleryPage() {
  const reduceMotion = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(heroScroll, [0, 1], reduceMotion ? [1, 1] : [1, 1.07]);
  const heroTextY = useTransform(heroScroll, [0, 1], reduceMotion ? [0, 0] : [0, 36]);

  const [selectedFilm, setSelectedFilm] = useState<VideoFilmItem | null>(null);

  // Real HTML5 video player state (mounted lazily only when a playable film is opened)
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<0.75 | 1 | 1.25>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const featuredFilm = VIDEO_FILMS.find((film) => film.featured) ?? VIDEO_FILMS[0];
  const supportingFilms = VIDEO_FILMS.filter((film) => film.id !== featuredFilm.id);
  const heroPreviewFilm =
    VIDEO_FILMS.find((film) => film.id === VIDEOS_HERO.previewFilmId && film.videoSrc) ??
    null;

  const openFilm = (film: VideoFilmItem) => {
    setSelectedFilm(film);
    setVideoError(null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsBuffering(Boolean(film.videoSrc));
    setPlaybackRate(1);
    setIsMuted(film.hasAudio === false ? true : false);
  };

  const closeModal = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setSelectedFilm(null);
    setIsPlaying(false);
    setIsBuffering(false);
    setVideoError(null);
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {
        setVideoError('Playback could not start automatically. Please tap Play again.');
      });
    } else {
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && el.volume === 0) {
      el.volume = 0.7;
      setVolume(0.7);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    const el = videoRef.current;
    setVolume(nextVol);
    if (el) {
      el.volume = nextVol;
      const shouldMute = nextVol === 0;
      el.muted = shouldMute;
      setIsMuted(shouldMute);
    }
  };

  const handleSeek = (nextTime: number) => {
    const el = videoRef.current;
    if (!el || !Number.isFinite(nextTime)) return;
    el.currentTime = Math.max(0, Math.min(nextTime, duration || el.duration || 0));
    setCurrentTime(el.currentTime);
  };

  const cycleSpeed = () => {
    const order: Array<0.75 | 1 | 1.25> = [0.75, 1, 1.25];
    const next = order[(order.indexOf(playbackRate) + 1) % order.length];
    setPlaybackRate(next);
    if (videoRef.current) {
      videoRef.current.playbackRate = next;
    }
  };

  const toggleFullscreen = () => {
    const target = playerContainerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Body scroll lock & keyboard support while modal is open
  useEffect(() => {
    if (!selectedFilm) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      if (!selectedFilm.videoSrc) return;
      if (e.key === ' ' || e.key.toLowerCase() === 'k') {
        if ((e.target as HTMLElement)?.tagName === 'BUTTON') return;
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        handleSeek((videoRef.current?.currentTime ?? 0) + 5);
      } else if (e.key === 'ArrowLeft') {
        handleSeek((videoRef.current?.currentTime ?? 0) - 5);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedFilm, duration]);

  // Start playback once user explicitly opens a playable film modal
  useEffect(() => {
    if (!selectedFilm?.videoSrc) return;
    const el = videoRef.current;
    if (!el) return;
    el.muted = selectedFilm.hasAudio === false ? true : isMuted;
    el.volume = volume;
    el.playbackRate = playbackRate;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsBuffering(false);
        setIsPlaying(false);
      });
    }
  }, [selectedFilm?.id]);

  return (
    <div className="bg-[#101E19] text-[#F5F1E8] selection:bg-[#C6A66A]/35 selection:text-[#101E19]">
      {/* =================================================================== */}
      {/* CINEMATIC HERO SCREENING (POSTER ONLY — NO AUTOPLAY AUDIO)          */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[84vh] lg:min-h-[90vh] flex flex-col justify-between bg-[#101E19] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={{ scale: heroScale }}
          className="absolute inset-0 will-change-transform"
        >
          <ResilientImage
            src={VIDEOS_HERO.posterSrc}
            alt={VIDEOS_HERO.posterAlt}
            priority
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#101E19]/78 via-[#101E19]/36 to-[#101E19]"
          />
        </motion.div>

        {/* Breadcrumb Bar */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-24 lg:pt-28">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F1E8]/18 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#F5F1E8]/85"
            >
              <Link to="/" className="hover:text-[#C6A66A] transition-colors">
                Home
              </Link>
              <span aria-hidden="true" className="text-[#C6A66A]">
                →
              </span>
              <Link to="/gallery" className="hover:text-[#C6A66A] transition-colors">
                Gallery
              </Link>
              <span aria-hidden="true" className="text-[#C6A66A]">
                →
              </span>
              <span className="text-[#C6A66A] font-medium">Videos</span>
            </nav>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#F5F1E8]/85 hover:text-[#C6A66A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Gallery Categories</span>
            </Link>
          </div>
        </div>

        {/* Hero Title & Real Play Action */}
        <motion.div
          style={{ y: heroTextY }}
          className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-22 flex flex-col lg:flex-row lg:items-end justify-between gap-10"
        >
          <div className="max-w-3xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Experience Sambodhi in Motion · Film Collection
            </p>

            <h1 className="font-editorial text-5xl sm:text-7xl xl:text-[5.15rem] leading-[0.96] tracking-[-0.015em] text-[#F5F1E8]">
              <LineReveal lines={['BEYOND THE FRAME.', 'INTO THE EXPERIENCE.']} />
            </h1>

            <p className="font-editorial italic text-xl sm:text-2xl text-[#F5F1E8]/90 max-w-xl leading-relaxed font-light">
              “Explore the atmosphere, architecture, hospitality and moments that make Sambodhi
              Retreat memorable.”
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
            {heroPreviewFilm ? (
              <>
                <button
                  type="button"
                  onClick={() => openFilm(heroPreviewFilm)}
                  className="group inline-flex items-center gap-3.5 px-7 py-4 bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="w-7 h-7 border border-[#101E19]/40 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </span>
                  <span>Play Preview Film · {heroPreviewFilm.durationLabel}</span>
                </button>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#D9D0BD]/80 text-left lg:text-right max-w-xs leading-relaxed">
                  Opens Wedding &amp; Celebrations Reel (1080p HD · Silent) · Resort Overview Film
                  awaiting master file
                </p>
              </>
            ) : (
              <a
                href="#film-archive"
                className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors whitespace-nowrap"
              >
                <span>Browse Film Collection</span>
                <ArrowDown className="w-4 h-4" />
              </a>
            )}
          </div>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* FEATURED PLAYABLE FILM                                              */}
      {/* =================================================================== */}
      <section
        id="film-archive"
        className="py-20 sm:py-28 bg-[#172B22] border-t border-[#F5F1E8]/10 scroll-mt-16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#F5F1E8]/14 pb-8">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                Now Screening · Film {featuredFilm.filmNumber}
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                {featuredFilm.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/85 tabular-nums">
              {featuredFilm.resolutionLabel && <span>{featuredFilm.resolutionLabel}</span>}
              {featuredFilm.durationLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{featuredFilm.durationLabel}</span>
                </>
              )}
              {featuredFilm.hasAudio === false && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Silent Reel</span>
                </>
              )}
            </div>
          </EditorialReveal>

          <ClipRevealFrame>
            <button
              type="button"
              onClick={() => openFilm(featuredFilm)}
              aria-label={`Play Film ${featuredFilm.filmNumber}: ${featuredFilm.title}`}
              className={`group relative block w-full overflow-hidden border border-[#C6A66A]/40 bg-[#101E19] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A66A] ${featuredFilm.aspectClass}`}
            >
              <img
                src={featuredFilm.posterSrc}
                alt={featuredFilm.posterAlt}
                width={featuredFilm.posterWidth}
                height={featuredFilm.posterHeight}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#101E19]/88 via-[#101E19]/28 to-[#101E19]/15"
              />

              {/* Centered Play Affordance */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-20 h-20 sm:w-24 sm:h-24 border border-[#C6A66A] bg-[#101E19]/70 backdrop-blur-sm text-[#C6A66A] flex items-center justify-center transition-all duration-300 group-hover:bg-[#C6A66A] group-hover:text-[#101E19] group-hover:scale-105">
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                    Playable Video · {featuredFilm.codecLabel} · {featuredFilm.fileSizeLabel}
                  </p>
                  <p className="text-sm sm:text-base text-[#F5F1E8]/92 leading-relaxed">
                    {featuredFilm.summary}
                  </p>
                </div>

                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A66A] shrink-0">
                  <span>Open Cinema Player</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          </ClipRevealFrame>
        </div>
      </section>

      {/* =================================================================== */}
      {/* EIGHT SUPPORTING FILM CHAPTERS (VARIED ASYMMETRICAL LAYOUT)         */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#101E19]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#F5F1E8]/12 pb-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                Curated Film Archive · 08 Additional Chapters
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                Storyboard Treatments &amp; Master Slots.
              </h2>
            </div>

            <p className="text-xs text-[#D9D0BD]/78 max-w-sm leading-relaxed">
              Each chapter below uses an optimised poster frame and reserves a replaceable MP4
              path. Selecting a chapter opens its complete shot sequence until live master footage
              is uploaded—no static images are disguised as playable videos.
            </p>
          </EditorialReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 items-start">
            {supportingFilms.map((film, idx) => {
              const isPlayable = Boolean(film.videoSrc);
              return (
                <ClipRevealFrame
                  key={film.id}
                  delay={Math.min((idx % 4) * 0.05, 0.18)}
                  className={film.layoutClass}
                >
                  <article className="group space-y-4">
                    <button
                      type="button"
                      onClick={() => openFilm(film)}
                      aria-label={
                        isPlayable
                          ? `Play Film ${film.filmNumber}: ${film.title}`
                          : `View storyboard treatment for Film ${film.filmNumber}: ${film.title}`
                      }
                      className={`relative block w-full overflow-hidden border border-[#F5F1E8]/14 hover:border-[#C6A66A]/65 bg-[#172B22] text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A66A] ${film.aspectClass}`}
                    >
                      <img
                        src={film.posterSrc}
                        alt={film.posterAlt}
                        width={film.posterWidth}
                        height={film.posterHeight}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#101E19]/88 via-[#101E19]/18 to-transparent"
                      />

                      {isPlayable ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="w-14 h-14 border border-[#C6A66A] bg-[#101E19]/75 text-[#C6A66A] flex items-center justify-center group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-colors">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </span>
                        </div>
                      ) : (
                        <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#101E19]/82 border border-[#F5F1E8]/20 text-[10px] uppercase tracking-[0.18em] text-[#D9D0BD]">
                          <Film className="w-3 h-3 text-[#C6A66A]" />
                          <span>Awaiting Master File</span>
                        </span>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                          Film {film.filmNumber} · {film.category}
                        </span>
                        {isPlayable && film.durationLabel && (
                          <span className="text-[10px] uppercase tracking-[0.18em] text-[#F5F1E8]/90 tabular-nums">
                            {film.durationLabel}
                          </span>
                        )}
                      </div>
                    </button>

                    <div className="space-y-2 border-b border-[#F5F1E8]/12 pb-4">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-editorial text-2xl sm:text-[1.8rem] text-[#F5F1E8] leading-tight">
                          {film.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => openFilm(film)}
                          className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isPlayable ? 'Watch Film' : 'View Storyboard'}
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm text-[#D9D0BD]/82 leading-relaxed">
                        {film.summary}
                      </p>
                    </div>
                  </article>
                </ClipRevealFrame>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* REPLACEABLE MEDIA DIRECTORY (EXACT PROPOSED PATHS)                  */}
      {/* =================================================================== */}
      <section className="py-16 sm:py-20 bg-[#172B22] border-t border-[#F5F1E8]/12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              Production Asset Manifest
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
              Replaceable Film Delivery Structure
            </h2>
            <p className="text-xs sm:text-sm text-[#D9D0BD]/82 leading-relaxed">
              Proposed target paths for uploading final H.264/H.265 MP4 or WebM masters inside{' '}
              <span className="font-mono text-[#F5F1E8]">/public</span>. Only Film 06 currently
              resolves to a live video file.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#F5F1E8]/15">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#F5F1E8]/15 bg-[#101E19]/70 text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                  <th className="py-3.5 px-4 font-semibold">Film</th>
                  <th className="py-3.5 px-4 font-semibold">Chapter Title</th>
                  <th className="py-3.5 px-4 font-semibold">Proposed Asset Path</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E8]/10 text-[#D9D0BD]/88">
                {VIDEO_FILMS.slice()
                  .sort((a, b) => a.filmNumber.localeCompare(b.filmNumber))
                  .map((film) => (
                    <tr key={film.id} className="hover:bg-[#101E19]/40 transition-colors">
                      <td className="py-3 px-4 tabular-nums text-[#C6A66A]">{film.filmNumber}</td>
                      <td className="py-3 px-4 font-medium text-[#F5F1E8] whitespace-nowrap">
                        {film.title}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#D9D0BD]/82 whitespace-nowrap">
                        {film.proposedAssetPath}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {film.videoSrc ? (
                          <span className="text-[#C6A66A] font-medium">
                            Live Preview ({film.durationLabel} · 1080p)
                          </span>
                        ) : (
                          <span className="text-[#D9D0BD]/68">Proposed Path · Awaiting File</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* CINEMA PLAYER & STORYBOARD DOSSIER MODAL                            */}
      {/* =================================================================== */}
      <AnimatePresence>
        {selectedFilm && (
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={selectedFilm.title}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-[#0A1310]/96 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
          >
            <motion.div
              ref={playerContainerRef}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.985 }}
              transition={{ duration: 0.28, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl bg-[#101E19] border border-[#C6A66A]/35 text-[#F5F1E8] overflow-hidden my-auto"
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#F5F1E8]/12">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                    Film {selectedFilm.filmNumber} · {selectedFilm.category}
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] truncate">
                    {selectedFilm.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close film viewer"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#F5F1E8] hover:text-[#C6A66A] cursor-pointer shrink-0"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {selectedFilm.videoSrc ? (
                /* REAL PLAYABLE HTML5 VIDEO PLAYER */
                <div className="bg-black">
                  <div className="relative aspect-[16/9] w-full bg-black">
                    <video
                      ref={videoRef}
                      src={selectedFilm.videoSrc}
                      poster={selectedFilm.posterSrc}
                      playsInline
                      preload="metadata"
                      muted={isMuted}
                      onPlay={() => {
                        setIsPlaying(true);
                        setIsBuffering(false);
                      }}
                      onPause={() => setIsPlaying(false)}
                      onWaiting={() => setIsBuffering(true)}
                      onCanPlay={() => setIsBuffering(false)}
                      onLoadedMetadata={(e) => {
                        const target = e.currentTarget;
                        if (Number.isFinite(target.duration)) {
                          setDuration(target.duration);
                        }
                      }}
                      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                      onEnded={() => setIsPlaying(false)}
                      onError={() => {
                        setIsBuffering(false);
                        setVideoError(
                          'Unable to load this video file right now. Please try again shortly.'
                        );
                      }}
                      onClick={togglePlay}
                      className="w-full h-full object-contain cursor-pointer"
                    />

                    {isBuffering && !videoError && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
                        <Loader2 className="w-9 h-9 text-[#C6A66A] animate-spin" />
                      </div>
                    )}

                    {videoError && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#101E19]/92 px-6 text-center">
                        <p className="text-sm text-[#F5F1E8]">{videoError}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setVideoError(null);
                            videoRef.current?.load();
                            videoRef.current?.play().catch(() => {});
                          }}
                          className="px-5 py-2.5 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                        >
                          Retry Playback
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Accessible Controls Bar */}
                  <div className="bg-[#101E19] border-t border-[#F5F1E8]/12 px-4 sm:px-6 py-4 space-y-3">
                    {/* Scrub Bar */}
                    <input
                      type="range"
                      min={0}
                      max={duration || 1}
                      step={0.05}
                      value={currentTime}
                      aria-label="Video playback progress"
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      className="w-full h-1.5 accent-[#C6A66A] bg-[#F5F1E8]/20 cursor-pointer"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? 'Pause video' : 'Play video'}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors cursor-pointer"
                        >
                          {isPlaying ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#F5F1E8]/85 hover:text-[#C6A66A] transition-colors cursor-pointer"
                        >
                          {isMuted ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>

                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          aria-label="Volume level"
                          onChange={(e) => handleVolumeChange(Number(e.target.value))}
                          className="w-20 h-1 accent-[#C6A66A] cursor-pointer hidden sm:block"
                        />

                        <span className="text-[11px] uppercase tracking-[0.14em] text-[#D9D0BD] tabular-nums ml-1">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {selectedFilm.hasAudio === false && (
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#D9D0BD]/70 hidden md:inline">
                            Silent Reel (No Audio Track)
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={cycleSpeed}
                          aria-label="Change playback speed"
                          className="px-2.5 py-1.5 text-[11px] uppercase tracking-[0.14em] border border-[#F5F1E8]/20 text-[#F5F1E8]/85 hover:border-[#C6A66A] hover:text-[#C6A66A] tabular-nums cursor-pointer"
                        >
                          {playbackRate}×
                        </button>

                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#F5F1E8]/85 hover:text-[#C6A66A] transition-colors cursor-pointer"
                        >
                          {isFullscreen ? (
                            <Minimize className="w-4 h-4" />
                          ) : (
                            <Maximize className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* HONEST STORYBOARD TREATMENT SHEET FOR UNUPLOADED FILMS */
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto bg-[#172B22]">
                    <img
                      src={selectedFilm.posterSrc}
                      alt={selectedFilm.posterAlt}
                      width={selectedFilm.posterWidth}
                      height={selectedFilm.posterHeight}
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#101E19]/85 via-transparent to-transparent"
                    />
                    <p className="absolute bottom-4 left-5 right-5 text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Still Poster Frame · Video File Not Yet Uploaded
                    </p>
                  </div>

                  <div className="lg:col-span-5 p-6 sm:p-8 space-y-6 bg-[#172B22]">
                    <div className="space-y-2">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        Proposed Shot Sequence
                      </p>
                      <ol className="space-y-2 text-xs sm:text-sm text-[#F5F1E8]/90 list-decimal list-inside">
                        {selectedFilm.sequence.map((shot) => (
                          <li key={shot} className="leading-relaxed">
                            {shot}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="space-y-1.5 border-t border-[#F5F1E8]/12 pt-4">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        Target Asset Path
                      </p>
                      <p className="font-mono text-[11px] text-[#D9D0BD] break-all">
                        {selectedFilm.proposedAssetPath}
                      </p>
                      <p className="text-[11px] text-[#D9D0BD]/72 leading-relaxed pt-1">
                        Recommended format: 16:9 H.264/H.265 MP4 or WebM with optional stereo
                        audio. Once uploaded, this slot converts directly into a playable cinema
                        screen.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Shared Modal Footer */}
              <div className="px-5 sm:px-6 py-4 border-t border-[#F5F1E8]/12 bg-[#101E19] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#D9D0BD]/82">
                <div className="space-y-1 max-w-2xl">
                  <p>{selectedFilm.styleNote}</p>
                  {selectedFilm.caveatNote && (
                    <p className="text-[11px] text-[#C6A66A]/90">{selectedFilm.caveatNote}</p>
                  )}
                </div>

                <Link
                  to={selectedFilm.relatedGalleryTo}
                  onClick={closeModal}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore {selectedFilm.relatedGalleryLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
