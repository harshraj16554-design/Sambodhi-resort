import { FormEvent, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, MessageSquare } from 'lucide-react';
import { ACCOMMODATIONS, VERIFIED_CONTACT } from '../data/resortData';

interface BookingEnquiryFormProps {
  defaultDestination?: 'Dhanbad' | 'Bodhgaya';
  defaultAccommodation?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

interface BookingResponse {
  referenceId: string;
  status: string;
  message: string;
}

export function BookingEnquiryForm({
  defaultDestination = 'Dhanbad',
  defaultAccommodation = '',
  compact = false,
}: BookingEnquiryFormProps) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const tomorrowStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const [destination, setDestination] = useState<'Dhanbad' | 'Bodhgaya'>(defaultDestination);
  const [checkIn, setCheckIn] = useState(todayStr);
  const [checkOut, setCheckOut] = useState(tomorrowStr);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [accommodationPreference, setAccommodationPreference] = useState(
    defaultAccommodation || ACCOMMODATIONS[0].name
  );
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<BookingResponse | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (new Date(checkOut) <= new Date(checkIn)) {
      setError('Check-out date must be after check-in date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          checkIn,
          checkOut,
          adults,
          children,
          accommodationPreference,
          guestName,
          phone,
          email,
          notes,
          companyWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit enquiry. Please check your details.');
      } else {
        setSubmitted(data as BookingResponse);
      }
    } catch {
      setError('Network error while contacting reservations desk. Please call 8298314705.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const whatsappSummary = encodeURIComponent(
      `Hello Sambodhi Retreat Reservations,\nReference: ${submitted.referenceId}\nDestination: ${destination}\nDates: ${checkIn} to ${checkOut}\nGuests: ${adults} Adults, ${children} Children\nPreference: ${accommodationPreference}\nGuest: ${guestName} (${phone})`
    );
    return (
      <div className="bg-[#172C24] text-[#F4F0E7] p-8 sm:p-10 border border-[#C5A46D]/40 space-y-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#C5A46D] shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
              Availability Enquiry Received
            </p>
            <h3 className="font-editorial text-3xl text-[#F4F0E7]">
              Reference ID: <span className="tabular-nums">{submitted.referenceId}</span>
            </h3>
          </div>
        </div>
        <p className="text-sm text-[#E7DFD0]/90 leading-relaxed">{submitted.message}</p>
        <p className="text-xs text-[#E7DFD0]/70">
          Note: Rates and room allocation are verified by our front desk prior to reservation confirmation.
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-4">
          <a
            href={`https://wa.me/${VERIFIED_CONTACT.dhanbad.whatsappDigits}?text=${whatsappSummary}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium tracking-[0.15em] uppercase bg-[#C5A46D] text-[#172C24] hover:bg-[#d4b682] transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Continue on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="px-5 py-3 text-xs tracking-[0.15em] uppercase border border-[#C5A46D]/40 text-[#F4F0E7] hover:border-[#C5A46D] transition-colors cursor-pointer"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Honeypot anti-spam field */}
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

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 bg-red-950/10 border border-red-700/40 text-red-900 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{error}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Destination
          </label>
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value as 'Dhanbad' | 'Bodhgaya')}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] focus:outline-none focus:border-[#172C24]"
          >
            <option value="Dhanbad">Sambodhi Retreat — Dhanbad</option>
            <option value="Bodhgaya">Sambodhi Retreat — Bodhgaya</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Check-in Date
          </label>
          <input
            type="date"
            required
            min={todayStr}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] tabular-nums focus:outline-none focus:border-[#172C24]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Check-out Date
          </label>
          <input
            type="date"
            required
            min={checkIn || todayStr}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] tabular-nums focus:outline-none focus:border-[#172C24]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Accommodation Preference
          </label>
          <select
            value={accommodationPreference}
            onChange={(e) => setAccommodationPreference(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] focus:outline-none focus:border-[#172C24]"
          >
            {ACCOMMODATIONS.map((room) => (
              <option key={room.slug} value={room.name}>
                {room.name} ({room.startingRate})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
              Adults
            </label>
            <input
              type="number"
              min={1}
              max={20}
              required
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] tabular-nums focus:outline-none focus:border-[#172C24]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
              Children
            </label>
            <input
              type="number"
              min={0}
              max={15}
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] tabular-nums focus:outline-none focus:border-[#172C24]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Guest Full Name
          </label>
          <input
            type="text"
            required
            placeholder="Your full name"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] focus:outline-none focus:border-[#172C24]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Phone Number
          </label>
          <input
            type="tel"
            required
            placeholder="+91 98XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] tabular-nums focus:outline-none focus:border-[#172C24]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            required
            placeholder="guest@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] focus:outline-none focus:border-[#172C24]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Special Requests (Optional)
          </label>
          <input
            type="text"
            placeholder="Early check-in, private splash pool..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm text-[#292B26] focus:outline-none focus:border-[#172C24]"
          />
        </div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#344536]">
          Tariffs vary by dates, occupancy, and live availability. Enquiries are verified directly by our reservations desk.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#172C24] text-[#F4F0E7] hover:bg-[#344536] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{submitting ? 'Submitting Enquiry...' : 'Check Availability'}</span>
        </button>
      </div>
    </form>
  );
}
