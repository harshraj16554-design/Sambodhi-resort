import { ArrowUpRight, Mail, MapPin, MessageSquare, Navigation, Phone } from 'lucide-react';
import { VERIFIED_CONTACT } from '../data/resortData';
import { ContactEnquiryForm } from '../components/ContactEnquiryForm';
import { GoogleMapsResortPanel } from '../components/GoogleMapsResortPanel';
import { EditorialReveal } from '../components/MotionPrimitives';

export function ContactPage() {
  const { dhanbad } = VERIFIED_CONTACT;

  return (
    <div className="bg-[#F4F0E7] text-[#292B26] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
        {/* Editorial Heading */}
        <EditorialReveal className="max-w-3xl space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C5A46D] font-semibold">
            Guest Relations &amp; Reservations
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#172C24] leading-[1.06]">
            Let Us Make Your Stay Special.
          </h1>
          <p className="text-sm sm:text-base text-[#344536]/88 max-w-2xl leading-relaxed">
            Connect directly with Sambodhi Retreat in Dhanbad for stay enquiries, directions, and
            hospitality assistance.
          </p>
        </EditorialReveal>

        {/* Prominent Official Contact Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Card 1: Phone */}
          <EditorialReveal delay={0} className="h-full">
            <div className="h-full bg-[#172C24] text-[#F4F0E7] border border-[#C5A46D]/40 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-11 h-11 border border-[#C5A46D]/45 flex items-center justify-center text-[#C5A46D]">
                  <Phone className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
                    Direct Telephone
                  </p>
                  <a
                    href={dhanbad.phoneHref}
                    className="block font-editorial text-3xl sm:text-[2.1rem] text-[#F4F0E7] hover:text-[#C5A46D] transition-colors tabular-nums tracking-[0.02em]"
                  >
                    {dhanbad.phone}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#F4F0E7]/12">
                <a
                  href={dhanbad.phoneHref}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C5A46D] hover:text-[#F4F0E7] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Directly</span>
                </a>
                <span aria-hidden="true" className="text-[#F4F0E7]/25">
                  ·
                </span>
                <a
                  href={`https://wa.me/${dhanbad.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F4F0E7]/85 hover:text-[#C5A46D] transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </EditorialReveal>

          {/* Card 2: Complete Address & Google Maps Directions */}
          <EditorialReveal delay={0.06} className="h-full">
            <div className="h-full bg-white border border-[#292B26]/12 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-11 h-11 border border-[#C5A46D]/50 flex items-center justify-center text-[#172C24]">
                  <MapPin className="w-5 h-5 text-[#C5A46D]" strokeWidth={1.5} />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#344536] font-semibold">
                    Retreat Address
                  </p>
                  <p className="text-base sm:text-[1.05rem] text-[#172C24] leading-relaxed font-medium">
                    {dhanbad.address}.
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#292B26]/10">
                <a
                  href={dhanbad.mapsDirectionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#172C24] hover:text-[#C5A46D] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Google Maps Directions</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </EditorialReveal>

          {/* Card 3: Existing Official Email */}
          <EditorialReveal delay={0.12} className="h-full">
            <div className="h-full bg-white border border-[#292B26]/12 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-11 h-11 border border-[#C5A46D]/50 flex items-center justify-center text-[#172C24]">
                  <Mail className="w-5 h-5 text-[#C5A46D]" strokeWidth={1.5} />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#344536] font-semibold">
                    Email Desk
                  </p>
                  <a
                    href={dhanbad.emailHref}
                    className="block text-base sm:text-[1.05rem] text-[#172C24] hover:text-[#C5A46D] transition-colors font-medium break-all"
                  >
                    {dhanbad.email}
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-[#292B26]/10">
                <a
                  href={dhanbad.emailHref}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#172C24] hover:text-[#C5A46D] transition-colors whitespace-nowrap"
                >
                  <span>Write to Reservations</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </EditorialReveal>
        </div>

        {/* Contact Details Summary + Existing Enquiry Form */}
        <div id="contact-desk" className="grid grid-cols-1 lg:grid-cols-12 gap-10 scroll-mt-24">
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#292B26]/10 p-8 sm:p-10 space-y-6 h-full flex flex-col justify-between">
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] font-semibold">
                    Dhanbad Flagship
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-4xl text-[#172C24] leading-tight">
                    Sambodhi Retreat — Dhanbad
                  </h2>
                </div>

                <div className="space-y-4 text-sm text-[#344536] border-t border-[#292B26]/10 pt-5">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" strokeWidth={1.5} />
                    <span className="leading-relaxed">{dhanbad.address}.</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" strokeWidth={1.5} />
                    <a
                      href={dhanbad.phoneHref}
                      className="text-base font-semibold text-[#172C24] tabular-nums hover:text-[#C5A46D] transition-colors"
                    >
                      {dhanbad.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" strokeWidth={1.5} />
                    <a
                      href={dhanbad.emailHref}
                      className="break-all hover:text-[#172C24] transition-colors"
                    >
                      {dhanbad.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <a
                  href={dhanbad.phoneHref}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.15em] uppercase bg-[#172C24] text-[#F4F0E7] hover:bg-[#344536] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Call {dhanbad.phone}</span>
                </a>
                <a
                  href={dhanbad.mapsDirectionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.15em] uppercase border border-[#172C24] text-[#172C24] hover:bg-[#172C24] hover:text-[#F4F0E7] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#292B26]/10 p-8 sm:p-10">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#172C24] mb-6">
              Contact Enquiry
            </h2>
            <ContactEnquiryForm />
          </div>
        </div>

        {/* Existing Interactive Maps Panel */}
        <div id="find-us" className="scroll-mt-24">
          <GoogleMapsResortPanel initialProperty="dhanbad" />
        </div>
      </div>
    </div>
  );
}
