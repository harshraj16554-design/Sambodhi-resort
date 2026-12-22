import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Users } from 'lucide-react';
import { ACCOMMODATIONS } from '../data/resortData';
import { ResilientImage } from '../components/ResilientImage';
import { BookingEnquiryForm } from '../components/BookingEnquiryForm';
import { SubtleTiltCard } from '../components/MotionPrimitives';

interface AccommodationPagesProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

export function AccommodationListPage({ onOpenBooking }: AccommodationPagesProps) {
  const { pathname } = useLocation();
  const stayBasePath = pathname.startsWith('/stay') ? '/stay' : '/accommodation';
  return (
    <div className="bg-[#F4F0E7] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="max-w-3xl mb-14 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
            Sambodhi Retreat · Dhanbad Accommodation
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#172C24] leading-[1.08]">
            Your Private Escape Awaits.
          </h1>
          <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
            Discover five distinctive room and cottage categories crafted with timber, pine, brick-corbelled, and thermal-shell architecture. Published starting rates serve as reference tariffs and vary by travel dates, occupancy, and availability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {ACCOMMODATIONS.map((room) => (
            <SubtleTiltCard
              key={room.slug}
              className="bg-white border border-[#292B26]/10 flex flex-col justify-between"
            >
              <div>
                <Link
                  to={`${stayBasePath}/${room.slug}`}
                  className="block aspect-[4/3] overflow-hidden bg-[#E7DFD0]"
                >
                  <ResilientImage
                    src={room.media.src}
                    alt={room.name}
                    caption={room.media.caption}
                    showCaption
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </Link>
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#344536]">
                    <Users className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>{room.occupancy}</span>
                  </div>
                  <h2 className="font-editorial text-3xl text-[#172C24]">{room.name}</h2>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#C5A46D]">
                    {room.tagline}
                  </p>
                  <p className="text-sm text-[#344536] leading-relaxed">{room.shortDescription}</p>
                </div>
              </div>

              <div className="p-6 pt-0 space-y-4">
                <div className="pt-4 border-t border-[#292B26]/10 flex items-baseline justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#344536]">
                    Starting Reference
                  </span>
                  <span className="font-editorial text-2xl text-[#172C24] tabular-nums">
                    {room.startingRate}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to={`${stayBasePath}/${room.slug}`}
                    className="py-2.5 px-3 text-center text-[11px] font-medium tracking-[0.14em] uppercase border border-[#172C24]/30 text-[#172C24] hover:border-[#172C24]"
                  >
                    Explore Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(room.name)}
                    className="py-2.5 px-3 text-center text-[11px] font-semibold tracking-[0.14em] uppercase bg-[#172C24] text-[#F4F0E7] hover:bg-[#344536] cursor-pointer"
                  >
                    Check Availability
                  </button>
                </div>
              </div>
            </SubtleTiltCard>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AccommodationDetailPage() {
  const { slug } = useParams();
  const { pathname } = useLocation();
  const stayBasePath = pathname.startsWith('/stay') ? '/stay' : '/accommodation';
  const room = ACCOMMODATIONS.find((r) => r.slug === slug) ?? ACCOMMODATIONS[0];
  const related = ACCOMMODATIONS.filter((r) => r.slug !== room.slug).slice(0, 3);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const activeMedia = room.gallery[selectedImageIdx] ?? room.media;

  return (
    <div className="bg-[#F4F0E7] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16">
        <div>
          <Link
            to={stayBasePath}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#344536] hover:text-[#172C24] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Stays</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Gallery Viewer */}
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-[16/11] bg-[#E7DFD0] border border-[#292B26]/10 overflow-hidden">
                <ResilientImage
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  caption={activeMedia.caption}
                  showCaption
                  priority
                  className="w-full h-full object-cover"
                />
              </div>

              {room.gallery.length > 1 && (
                <div className="flex items-center gap-3">
                  {room.gallery.map((img, i) => (
                    <button
                      key={img.src + i}
                      type="button"
                      onClick={() => setSelectedImageIdx(i)}
                      className={`w-28 aspect-[4/3] overflow-hidden border transition-opacity cursor-pointer ${
                        selectedImageIdx === i
                          ? 'border-[#172C24] opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage
                        src={img.src}
                        alt={img.alt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Room Details & Specs */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] mb-2">
                  Dhanbad Sanctuary · Accommodation
                </p>
                <h1 className="font-editorial text-4xl sm:text-5xl text-[#172C24] leading-[1.08]">
                  {room.name}
                </h1>
                <p className="text-sm text-[#344536] mt-2">{room.tagline}</p>
              </div>

              <div className="p-5 bg-white border border-[#C5A46D]/35 space-y-1">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#344536]">
                    Reference Tariff
                  </span>
                  <span className="font-editorial text-3xl text-[#172C24] tabular-nums">
                    {room.startingRate}
                  </span>
                </div>
                <p className="text-xs text-[#344536]">{room.rateNote}</p>
              </div>

              <p className="text-sm sm:text-base text-[#292B26] leading-relaxed">{room.overview}</p>

              <dl className="divide-y divide-[#292B26]/10 border-y border-[#292B26]/10 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#344536]">Guest Capacity</dt>
                  <dd className="text-[#172C24] font-medium text-right">{room.occupancy}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#344536]">Architecture</dt>
                  <dd className="text-[#172C24] font-medium text-right">{room.architectureNote}</dd>
                </div>
              </dl>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-xs uppercase tracking-[0.18em] text-[#172C24] font-semibold mb-3">
                    Room Features
                  </h2>
                  <ul className="space-y-2 text-sm text-[#344536]">
                    {room.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xs uppercase tracking-[0.18em] text-[#172C24] font-semibold mb-3">
                    Available Amenities
                  </h2>
                  <ul className="space-y-2 text-sm text-[#344536]">
                    {room.amenities.map((a) => (
                      <li key={a} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Booking Enquiry for This Category */}
        <section className="bg-white border border-[#C5A46D]/35 p-6 sm:p-10 lg:p-12">
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#172C24] mb-2">
            Enquire About {room.name}
          </h2>
          <p className="text-sm text-[#344536] mb-8">
            Submit your preferred dates to verify live availability and bespoke tariff quotes for {room.name}.
          </p>
          <BookingEnquiryForm key={room.slug} defaultAccommodation={room.name} />
        </section>

        {/* Related Accommodation Recommendations */}
        <section className="space-y-8">
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#172C24]">
            Explore Other Sanctuaries
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`${stayBasePath}/${item.slug}`}
                className="group bg-white border border-[#292B26]/10 overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src={item.media.src}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex items-baseline justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-2xl text-[#172C24]">{item.name}</h3>
                    <p className="text-xs text-[#344536] mt-0.5 tabular-nums">{item.startingRate}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#C5A46D] shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
