import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { DESTINATIONS } from '../data/resortData';
import { ResilientImage } from '../components/ResilientImage';
import { GoogleMapsResortPanel } from '../components/GoogleMapsResortPanel';
import { BookingEnquiryForm } from '../components/BookingEnquiryForm';

export function DestinationPage({ property }: { property: 'dhanbad' | 'bodhgaya' }) {
  const dest = DESTINATIONS[property];
  return (
    <div className="bg-[#F4F0E7] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
              {dest.eyebrow} · {dest.locationLabel}
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl text-[#172C24] leading-[1.08]">
              {dest.name}
            </h1>
            <p className="text-base text-[#344536] leading-relaxed">{dest.description}</p>
            <ul className="space-y-2.5 text-sm text-[#292B26]">
              {dest.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 text-sm text-[#344536] space-y-1">
              <p>
                <strong className="text-[#172C24]">Address:</strong> {dest.address}
              </p>
              <p className="tabular-nums">
                <strong className="text-[#172C24]">Telephone:</strong> {dest.phone}
                {dest.secondaryPhone ? ` / ${dest.secondaryPhone}` : ''}
              </p>
            </div>
            {property === 'dhanbad' && (
              <div className="pt-2">
                <Link
                  to="/stay"
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase bg-[#172C24] text-[#F4F0E7]"
                >
                  <span>Explore Dhanbad Rooms</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 aspect-[4/3] overflow-hidden border border-[#C5A46D]/30">
            <ResilientImage
              src={dest.media.src}
              alt={dest.name}
              caption={dest.media.caption}
              showCaption
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <GoogleMapsResortPanel initialProperty={property} />

        <div className="bg-white border border-[#C5A46D]/35 p-6 sm:p-10">
          <h2 className="font-editorial text-3xl text-[#172C24] mb-6">
            Enquire for {property === 'dhanbad' ? 'Dhanbad' : 'Bodhgaya'}
          </h2>
          <BookingEnquiryForm defaultDestination={property === 'dhanbad' ? 'Dhanbad' : 'Bodhgaya'} />
        </div>
      </div>
    </div>
  );
}
