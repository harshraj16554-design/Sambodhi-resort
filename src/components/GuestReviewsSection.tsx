import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Star } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useResortPlaces } from './ResortPlacesContext';
import { EditorialReveal } from './MotionPrimitives';

export function GuestReviewsSection() {
  const { dhanbadPlace, isLoading } = useResortPlaces();
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  const liveReviews = dhanbadPlace?.reviews ?? [];
  const hasLiveReviews = liveReviews.length > 0;

  const mapsLink =
    dhanbadPlace?.googleMapsURI ||
    'https://www.google.com/maps/search/?api=1&query=Sambodhi+Retreat+Jealgora+Govindpur+Dhanbad';

  const currentReview = hasLiveReviews ? liveReviews[activeIndex % liveReviews.length] : null;

  return (
    <section className="py-24 lg:py-36 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Minimalist Heading & Live Google Rating */}
          <EditorialReveal className="lg:col-span-4 space-y-6">
            <div>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] mb-3">
                <span>Guest Voices</span>
                <span className="w-8 h-px bg-[#C6A66A]/60" aria-hidden="true" />
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                Memories That Stay.
              </h2>
            </div>

            {typeof dhanbadPlace?.rating === 'number' && (
              <div className="pt-5 border-t border-[#C6A66A]/25 flex items-center gap-4">
                <span className="font-editorial text-5xl text-[#F5F1E8] tabular-nums">
                  {dhanbadPlace.rating.toFixed(1)}
                </span>
                <div>
                  <div className="flex items-center gap-1 text-[#C6A66A]">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4"
                        fill={idx < Math.round(dhanbadPlace.rating ?? 0) ? '#C6A66A' : 'none'}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#D9D0BD]/85 mt-1 tabular-nums">
                    {dhanbadPlace.userRatingCount
                      ? `${dhanbadPlace.userRatingCount.toLocaleString()} verified Google reviews`
                      : 'Sambodhi Retreat, Dhanbad'}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2">
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#C6A66A] border-b border-[#C6A66A]/60 pb-1.5 hover:text-[#F5F1E8] transition-colors"
              >
                <span>Read Verified Google Reviews</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </EditorialReveal>

          {/* Right Column: Oversized Editorial Quotation Typography */}
          <div className="lg:col-span-8 lg:pl-10 lg:border-l border-[#C6A66A]/20">
            {currentReview ? (
              <div className="space-y-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentReview.authorName}-${activeIndex}`}
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-8"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-1 text-[#C6A66A]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5"
                            fill={idx < Math.round(currentReview.rating) ? '#C6A66A' : 'none'}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#D9D0BD]/75 tracking-wide">
                        Google Maps · {currentReview.relativePublishTimeDescription}
                      </span>
                    </div>

                    <blockquote className="font-editorial italic text-3xl sm:text-4xl lg:text-[2.65rem] text-[#F5F1E8] leading-[1.28]">
                      “{currentReview.text}”
                    </blockquote>

                    <div className="flex items-center gap-3 text-xs text-[#D9D0BD]">
                      <span className="font-semibold uppercase tracking-[0.18em] text-[#C6A66A]">
                        {currentReview.authorName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Verified Google Guest</span>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {liveReviews.length > 1 && (
                  <div className="pt-6 border-t border-[#C6A66A]/20 flex items-center justify-between gap-4">
                    <span className="text-xs uppercase tracking-[0.18em] text-[#D9D0BD]/75 tabular-nums">
                      0{(activeIndex % liveReviews.length) + 1} / 0{liveReviews.length}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex((prev) => (prev - 1 + liveReviews.length) % liveReviews.length)
                        }
                        aria-label="Previous guest review"
                        className="min-w-[44px] min-h-[44px] border border-[#C6A66A]/35 flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveIndex((prev) => (prev + 1) % liveReviews.length)}
                        aria-label="Next guest review"
                        className="min-w-[44px] min-h-[44px] border border-[#C6A66A]/35 flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-4 space-y-6">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  Verified Review Standard
                </p>
                <blockquote className="font-editorial italic text-3xl sm:text-4xl text-[#F5F1E8] leading-[1.28]">
                  {isLoading
                    ? 'Retrieving live verified guest impressions from Google Maps...'
                    : 'Sambodhi Retreat publishes only genuine, unedited guest reviews directly from verified Google Maps listings.'}
                </blockquote>
                <p className="text-sm text-[#D9D0BD]/85 leading-relaxed max-w-2xl">
                  Guests consistently remark upon our lush gardens off NH-2, elevated Tree Cottages, shell-cooled Gol Building residences, poolside calm, and warm hospitality at Bit &amp; Bits Café.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
