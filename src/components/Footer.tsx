import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { OFFICIAL_LOGO_PATH } from '../data/mediaRegistry';
import { VERIFIED_CONTACT } from '../data/resortData';
import { usePublicCms } from '../context/PublicCmsContext';

interface FooterProps {
  onOpenBooking?: (preselectedRoom?: string) => void;
}

export function Footer({ onOpenBooking }: FooterProps) {
  const cms = usePublicCms();
  const liveAddress = cms?.siteSettings?.contact?.address || cms?.footer?.address || VERIFIED_CONTACT.dhanbad.address;
  const livePhone = cms?.siteSettings?.contact?.phone || cms?.footer?.phone || VERIFIED_CONTACT.dhanbad.phone;
  const livePhoneHref = cms?.siteSettings?.contact?.phoneHref || VERIFIED_CONTACT.dhanbad.phoneHref;
  const liveEmail = cms?.siteSettings?.contact?.email || cms?.footer?.email || VERIFIED_CONTACT.dhanbad.email;
  const liveEmailHref = liveEmail ? `mailto:${liveEmail}` : VERIFIED_CONTACT.dhanbad.emailHref;
  const liveTagline =
    cms?.footer?.tagline ||
    'Where tranquil nature, timeless Indian warmth, and bespoke architecture convene across Dhanbad and Bodhgaya.';
  const liveCopyright =
    cms?.footer?.copyright_text || `© ${new Date().getFullYear()} Sambodhi Retreat. All rights reserved.`;

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, companyWebsite: honeypot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || 'Please provide a valid email address.' });
      } else {
        setFeedback({ ok: true, text: data.message });
        setNewsletterEmail('');
      }
    } catch {
      setFeedback({ ok: false, text: 'Unable to subscribe right now. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/25">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 lg:py-24">
        {/* Top Dramatic Editorial Row: Brand Statement + Direct Booking CTA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-14 border-b border-[#C6A66A]/20">
          <div className="space-y-5 max-w-xl">
            <div className="inline-block bg-white px-3 py-2 border border-[#C6A66A]/45">
              <img
                src={OFFICIAL_LOGO_PATH}
                alt="Sambodhi Retreat"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
              {liveTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {onOpenBooking ? (
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="group inline-flex items-center gap-3 px-7 py-4 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Reserve Your Stay</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            ) : (
              <Link
                to="/#reservation-experience"
                className="group inline-flex items-center gap-3 px-7 py-4 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap"
              >
                <span>Reserve Your Stay</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        </div>

        {/* Middle Grid: Navigation, Contact & Functional Newsletter */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10 py-14 border-b border-[#C6A66A]/20">
          {/* Column 1: Explore */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#C6A66A]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9D0BD]/90">
              <li>
                <Link to="/" className="hover:text-[#C6A66A] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C6A66A] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/stay" className="hover:text-[#C6A66A] transition-colors">
                  Accommodation
                </Link>
              </li>
              <li>
                <Link to="/experiences" className="hover:text-[#C6A66A] transition-colors">
                  Experiences
                </Link>
              </li>
              <li>
                <Link to="/dining" className="hover:text-[#C6A66A] transition-colors">
                  Dining &amp; Café
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Discover */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#C6A66A]">
              Sanctuaries
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9D0BD]/90">
              <li>
                <Link to="/events" className="hover:text-[#C6A66A] transition-colors">
                  Weddings &amp; Events
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#C6A66A] transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/destinations/dhanbad" className="hover:text-[#C6A66A] transition-colors">
                  Dhanbad Retreat
                </Link>
              </li>
              <li>
                <Link to="/destinations/bodhgaya" className="hover:text-[#C6A66A] transition-colors">
                  Bodhgaya Retreat
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C6A66A] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Details */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#C6A66A]">
              Dhanbad Flagship
            </h3>
            <div className="space-y-3 text-sm text-[#D9D0BD]/90">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C6A66A] shrink-0 mt-1" strokeWidth={1.5} />
                <span>{liveAddress}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C6A66A] shrink-0" strokeWidth={1.5} />
                <a
                  href={livePhoneHref}
                  className="hover:text-[#C6A66A] transition-colors tabular-nums"
                >
                  {livePhone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C6A66A] shrink-0" strokeWidth={1.5} />
                <a
                  href={liveEmailHref}
                  className="hover:text-[#C6A66A] transition-colors break-all"
                >
                  {liveEmail}
                </a>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs tracking-[0.14em] uppercase text-[#C6A66A]">
              <a
                href={`https://wa.me/${VERIFIED_CONTACT.dhanbad.whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F5F1E8] transition-colors"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <span aria-hidden="true" className="text-[#C6A66A]/40">
                ·
              </span>
              <a
                href={VERIFIED_CONTACT.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F5F1E8] transition-colors"
              >
                <span>Official Website</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Column 4: Functional Seasonal Dispatch Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#C6A66A]">
              Private Notes &amp; Seasons
            </h3>
            <p className="text-sm text-[#D9D0BD]/85 leading-relaxed">
              Receive seasonal retreat updates, celebration dates, and invitations directly from Sambodhi Retreat.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3" noValidate>
              <input
                type="text"
                name="companyWebsite"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />
              <div className="flex items-stretch border border-[#C6A66A]/40 bg-[#172B22]">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  aria-label="Email address for seasonal updates"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="flex-1 min-w-0 bg-transparent px-4 py-3 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-3 text-[11px] font-semibold tracking-[0.16em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? 'Sending' : 'Subscribe'}
                </button>
              </div>
              {feedback && (
                <p
                  className={`text-xs flex items-center gap-1.5 ${
                    feedback.ok ? 'text-[#C6A66A]' : 'text-red-300'
                  }`}
                >
                  {feedback.ok && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span>{feedback.text}</span>
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D9D0BD]/70">
          <p>{liveCopyright}</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#C6A66A] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-[#C6A66A] transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
