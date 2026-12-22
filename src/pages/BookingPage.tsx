import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { BookingEnquiryForm } from '../components/BookingEnquiryForm';
import { VERIFIED_CONTACT } from '../data/resortData';

export function BookingPage() {
  return (
    <div className="bg-[#F4F0E7] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
            Direct Stay Enquiries · Sambodhi Retreat
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#172C24] leading-[1.08]">
            Reserve Your Stay.
          </h1>
          <p className="text-base text-[#344536] leading-relaxed">
            Submit your preferred dates, cottage category, and party size to receive verified room availability directly from our Dhanbad or Bodhgaya reservations desk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-white border border-[#C5A46D]/35 p-6 sm:p-10">
            <BookingEnquiryForm />
          </div>

          <aside className="lg:col-span-4 space-y-6 bg-[#101E19] text-[#F5F1E8] p-8 border border-[#C6A66A]/30">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
              Reservations Desk
            </p>
            <h2 className="font-editorial text-3xl text-[#F5F1E8]">
              Direct Concierge Assistance
            </h2>
            <div className="space-y-4 text-sm text-[#D9D0BD]/90">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C6A66A] shrink-0 mt-1" />
                <span>{VERIFIED_CONTACT.dhanbad.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C6A66A] shrink-0" />
                <a href={VERIFIED_CONTACT.dhanbad.phoneHref} className="tabular-nums hover:text-[#C6A66A]">
                  {VERIFIED_CONTACT.dhanbad.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C6A66A] shrink-0" />
                <a href={VERIFIED_CONTACT.dhanbad.emailHref} className="break-all hover:text-[#C6A66A]">
                  {VERIFIED_CONTACT.dhanbad.email}
                </a>
              </div>
            </div>
            <div className="pt-4 border-t border-[#C6A66A]/20">
              <Link
                to="/stay"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#C6A66A] hover:text-[#F5F1E8]"
              >
                <span>Compare All Cottages &amp; Suites</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
