import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MEDIA_REGISTRY, RESORT_VIDEO_CONFIG } from '../data/mediaRegistry';
import { ClipRevealFrame, EditorialReveal } from './MotionPrimitives';

export function VideoExperienceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasLoadedVideo, setHasLoadedVideo] = useState(false);
  const reduceMotion = useReducedMotion();

  const hasExternalVideo = Boolean(RESORT_VIDEO_CONFIG.videoUrl);

  const showcaseFrames = [
    {
      src: MEDIA_REGISTRY.heroMain.src,
      title: 'Poolside Sanctuary & Palm Courtyards',
      caption: 'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad',
    },
    {
      src: MEDIA_REGISTRY.treeCottage.src,
      title: 'Elevated Woodland Tree Cottages',
      caption: 'Timber architecture surrounded by lush foliage',
    },
    {
      src: MEDIA_REGISTRY.golBuilding.src,
      title: 'Gol Building & Private Splash Pools',
      caption: 'Signature shell cottages engineered for thermal calm',
    },
    {
      src: MEDIA_REGISTRY.bitBitsCafe.src,
      title: 'Bit & Bits Café & Evening Lounge',
      caption: 'Warm timber interiors and calm Indian hospitality',
    },
  ];
  const [frameIndex, setFrameIndex] = useState(0);

  // Storyboard reel playback when client MP4 is not yet mounted
  useEffect(() => {
    if (hasExternalVideo || !playing) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setFrameIndex((idx) => (idx + 1) % showcaseFrames.length);
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [hasExternalVideo, playing, showcaseFrames.length]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Pause video or reel automatically when scrolled off-screen or tab is hidden
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const pauseMedia = () => {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
      setPlaying(false);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry && !entry.isIntersecting) {
                pauseMedia();
              }
            },
            { threshold: 0.15 }
          )
        : null;

    observer?.observe(node);

    const onVisibilityChange = () => {
      if (document.hidden) {
        pauseMedia();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const togglePlay = () => {
    if (hasExternalVideo && videoRef.current) {
      if (!hasLoadedVideo) setHasLoadedVideo(true);
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setPlaying(true);
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
      return;
    }
    setPlaying((p) => !p);
  };

  const toggleMute = () => {
    if (hasExternalVideo && videoRef.current) {
      videoRef.current.muted = !muted;
    }
    setMuted((m) => !m);
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Embedded preview iframes may block fullscreen requests
    }
  };

  const currentFrame = showcaseFrames[frameIndex];

  return (
    <section className="py-24 lg:py-32 bg-[#101E19] text-[#F5F1E8] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 lg:mb-16">
          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              <span>In Motion</span>
              <span className="w-8 h-px bg-[#C6A66A]/60" aria-hidden="true" />
              <span>Architectural Resort Film</span>
            </div>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.05]">
              Step Into the Sambodhi Experience.
            </h2>
          </div>
          <p className="text-sm text-[#D9D0BD]/85 max-w-sm leading-relaxed">
            Golden morning stillness across open water, woodland timber balconies, and candlelit celebration lawns.
          </p>
        </EditorialReveal>
      </div>

      {/* Edge-to-edge Cinematic Frame */}
      <div className="max-w-[1600px] mx-auto sm:px-6 lg:px-8">
        <ClipRevealFrame>
          <div
            ref={containerRef}
            className="relative aspect-[16/10] sm:aspect-[21/10] w-full bg-[#09120f] border-y sm:border border-[#C6A66A]/30 overflow-hidden group"
          >
            {hasExternalVideo ? (
              <video
                ref={videoRef}
                src={hasLoadedVideo ? RESORT_VIDEO_CONFIG.videoUrl : undefined}
                poster={RESORT_VIDEO_CONFIG.poster}
                muted={muted}
                playsInline
                preload="none"
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (v.duration) setProgress((v.currentTime / v.duration) * 100);
                }}
                onEnded={() => setPlaying(false)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="relative w-full h-full">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentFrame.src}
                    src={currentFrame.src}
                    alt={currentFrame.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0.28, scale: 1.02 }}
                    animate={{
                      opacity: 1,
                      scale: playing && !reduceMotion ? 1.07 : 1,
                    }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0.2 }}
                    transition={{
                      opacity: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                      scale: { duration: 5.5, ease: 'easeOut' },
                    }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#101E19]/92 via-[#101E19]/25 to-[#101E19]/40" />
              </div>
            )}

            {/* Center Play/Pause Button */}
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause resort film preview' : 'Play resort film preview'}
              className="absolute inset-0 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#C6A66A]"
            >
              <span
                className={`w-16 h-16 sm:w-22 sm:h-22 rounded-full border border-[#C6A66A]/85 bg-[#101E19]/75 backdrop-blur-md flex items-center justify-center text-[#F5F1E8] transition-all duration-300 group-hover:scale-105 group-hover:border-[#C6A66A] ${
                  playing ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                }`}
              >
                {playing ? (
                  <Pause className="w-6 h-6 text-[#C6A66A]" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5 text-[#C6A66A]" />
                )}
              </span>
            </button>

            {/* Bottom Luxury Control Bar */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-8 bg-gradient-to-t from-[#09120f] via-[#101E19]/85 to-transparent">
              <div className="max-w-[1440px] mx-auto flex flex-col gap-3.5">
                <div className="flex items-center gap-2">
                  {!hasExternalVideo ? (
                    showcaseFrames.map((frame, i) => (
                      <button
                        key={frame.title}
                        type="button"
                        onClick={() => {
                          setFrameIndex(i);
                          setProgress(0);
                        }}
                        aria-label={`Preview chapter ${i + 1}: ${frame.title}`}
                        className="flex-1 h-1 bg-[#F5F1E8]/20 overflow-hidden cursor-pointer"
                      >
                        <div
                          className="h-full bg-[#C6A66A] transition-all duration-150"
                          style={{
                            width: i < frameIndex ? '100%' : i === frameIndex ? `${progress}%` : '0%',
                          }}
                        />
                      </button>
                    ))
                  ) : (
                    <div className="w-full h-1 bg-[#F5F1E8]/20 overflow-hidden">
                      <div className="h-full bg-[#C6A66A]" style={{ width: `${progress}%` }} />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-editorial text-xl sm:text-2xl text-[#F5F1E8] truncate">
                      {hasExternalVideo ? RESORT_VIDEO_CONFIG.title : currentFrame.title}
                    </p>
                    <p className="text-xs text-[#D9D0BD]/80 truncate">
                      {hasExternalVideo
                        ? 'Sambodhi Retreat Film · Muted by default'
                        : `${currentFrame.caption} · Visual Reel Preview`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={playing ? 'Pause' : 'Play'}
                      className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center border border-[#C6A66A]/40 bg-[#101E19]/65 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors cursor-pointer"
                    >
                      {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                      className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center border border-[#C6A66A]/40 bg-[#101E19]/65 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors cursor-pointer"
                    >
                      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                      className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center border border-[#C6A66A]/40 bg-[#101E19]/65 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors cursor-pointer"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-4 h-4" />
                      ) : (
                        <Maximize2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ClipRevealFrame>
      </div>
    </section>
  );
}
