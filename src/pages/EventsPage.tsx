import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { EVENT_VENUES_VERIFIED } from '../data/resortData';
import { ResilientImage } from '../components/ResilientImage';
import { EventEnquiryForm } from '../components/EventEnquiryForm';

export function EventsPage() {
  return (
    <div className="bg-[#F4F0E7] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16">
        <div className="max-w-3xl space-y-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
            Weddings, Conferences &amp; Celebrations
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#172C24] leading-[1.08]">
            Make Every Occasion Unforgettable.
          </h1>
          <p className="text-base text-[#344536] leading-relaxed">
            From intimate milestone functions and corporate seminars in our soundproof Conference Hall to grand weddings across manicured open lawns, Sambodhi Retreat hosts gatherings with poise.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/events/weddings"
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#172C24] text-[#F4F0E7] hover:bg-[#344536] text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              <span>Explore Sambodhi Weddings</span>
              <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
            </Link>
            <Link
              to="/events/celebrations"
              className="inline-flex items-center gap-2.5 px-6 py-3 border border-[#172C24]/30 bg-white text-[#172C24] hover:border-[#C5A46D] hover:bg-[#F7F0E7] text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              <span>Explore Celebrations</span>
              <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
            </Link>
            <Link
              to="/events/corporate-events"
              className="inline-flex items-center gap-2.5 px-6 py-3 border border-[#172334]/35 bg-[#172334] text-[#F5F5F1] hover:bg-[#30363D] text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              <span>Explore Corporate Events</span>
              <ArrowRight className="w-4 h-4 text-[#BCA477]" />
            </Link>
          </div>
        </div>

        <div id="weddings" className="relative aspect-[16/9] max-h-[520px] overflow-hidden border border-[#C5A46D]/30 scroll-mt-24 group">
          <ResilientImage
            src={MEDIA_REGISTRY.grandLawnEvents.src}
            alt={MEDIA_REGISTRY.grandLawnEvents.alt}
            caption={MEDIA_REGISTRY.grandLawnEvents.caption}
            showCaption
            priority
            className="w-full h-full object-cover"
          />
          <div className="absolute top-5 right-5 z-10">
            <Link
              to="/events/weddings"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#101E19]/88 backdrop-blur-sm border border-[#C6A66A]/60 text-[#F7F0E7] hover:bg-[#C6A66A] hover:text-[#101E19] text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              <span>Enter Weddings Showcase</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div id="corporate" className="grid grid-cols-1 md:grid-cols-3 gap-6 scroll-mt-24">
          {EVENT_VENUES_VERIFIED.map((venue, idx) => (
            <div
              key={venue.name}
              id={idx === 1 ? 'celebrations' : idx === 2 ? 'gatherings' : undefined}
              className="bg-white border border-[#292B26]/10 p-6 space-y-3 scroll-mt-24 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[#C5A46D] tabular-nums">
                  {venue.capacity}
                </p>
                <h2 className="font-editorial text-3xl text-[#172C24]">{venue.name}</h2>
                <p className="text-xs font-medium text-[#344536]">{venue.area}</p>
                <p className="text-sm text-[#344536] leading-relaxed">{venue.details}</p>
              </div>
              {idx === 0 && (
                <div className="pt-4 border-t border-[#292B26]/10">
                  <Link
                    to="/events/corporate-events"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#172334] hover:text-[#BCA477] transition-colors"
                  >
                    <span>Explore Corporate Events</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
              {idx === 1 && (
                <div className="pt-4 border-t border-[#292B26]/10 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link
                    to="/events/weddings"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#172C24] hover:text-[#C5A46D] transition-colors"
                  >
                    <span>Explore Weddings</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/events/celebrations"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#172C24] hover:text-[#C5A46D] transition-colors"
                  >
                    <span>Explore Celebrations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#C5A46D]/35 p-6 sm:p-10 lg:p-12">
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#172C24] mb-2">
            Plan Your Event
          </h2>
          <p className="text-sm text-[#344536] mb-8">
            Submit your event preferences for tailored venue layouts and availability from our Dhanbad events specialists.
          </p>
          <EventEnquiryForm />
        </div>
      </div>
    </div>
  );
}
