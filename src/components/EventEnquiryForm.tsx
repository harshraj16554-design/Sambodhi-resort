import { FormEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageSquare } from 'lucide-react';
import { VERIFIED_CONTACT } from '../data/resortData';

export function EventEnquiryForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState('Wedding Celebration');
  const [eventDate, setEventDate] = useState('');
  const [expectedGuests, setExpectedGuests] = useState('150–300');
  const [requirements, setRequirements] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ referenceId: string; message: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          eventType,
          eventDate,
          expectedGuests,
          requirements,
          companyWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit event enquiry.');
      } else {
        setSubmitted(data);
      }
    } catch {
      setError('Network error submitting event enquiry. Please call 8298314705.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waText = encodeURIComponent(
      `Hello Sambodhi Retreat Events Desk,\nReference: ${submitted.referenceId}\nEvent Type: ${eventType}\nPreferred Date: ${eventDate}\nExpected Guests: ${expectedGuests}\nName: ${name} (${phone})`
    );
    return (
      <div className="bg-[#172C24] text-[#F4F0E7] p-8 border border-[#C5A46D]/40 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#C5A46D] shrink-0 mt-0.5" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
              Events Enquiry Logged
            </p>
            <h3 className="font-editorial text-2xl mt-1">
              Reference: <span className="tabular-nums">{submitted.referenceId}</span>
            </h3>
          </div>
        </div>
        <p className="text-sm text-[#E7DFD0]/90 leading-relaxed">{submitted.message}</p>
        <div className="pt-2 flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${VERIFIED_CONTACT.dhanbad.whatsappDigits}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium tracking-[0.15em] uppercase bg-[#C5A46D] text-[#172C24] hover:bg-[#d4b682] transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Discuss on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="px-5 py-3 text-xs tracking-[0.15em] uppercase border border-[#C5A46D]/40 text-[#F4F0E7] hover:border-[#C5A46D] cursor-pointer"
          >
            New Event Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
        <div role="alert" className="flex items-start gap-2.5 p-3.5 bg-red-950/10 border border-red-700/40 text-red-900 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{error}</span>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm focus:outline-none focus:border-[#172C24]"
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
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm tabular-nums focus:outline-none focus:border-[#172C24]"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm focus:outline-none focus:border-[#172C24]"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Event Type
          </label>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm focus:outline-none focus:border-[#172C24]"
          >
            <option>Wedding Celebration</option>
            <option>Private Function / Reception</option>
            <option>Corporate Gathering</option>
            <option>Conference / Seminar</option>
            <option>Banquet Dinner</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Preferred Event Date
          </label>
          <input
            type="date"
            required
            min={new Date().toISOString().split('T')[0]}
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm tabular-nums focus:outline-none focus:border-[#172C24]"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
            Expected Guests
          </label>
          <input
            type="text"
            placeholder="e.g. 250 guests"
            value={expectedGuests}
            onChange={(e) => setExpectedGuests(e.target.value)}
            className="w-full h-11 px-3.5 bg-white border border-[#292B26]/20 text-sm tabular-nums focus:outline-none focus:border-[#172C24]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#344536] mb-1.5">
          Additional Requirements
        </label>
        <textarea
          rows={3}
          placeholder="Lawn preferences, soundproof conference setup, room blocks, or catering notes..."
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          className="w-full p-3.5 bg-white border border-[#292B26]/20 text-sm focus:outline-none focus:border-[#172C24]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#172C24] text-[#F4F0E7] hover:bg-[#344536] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{submitting ? 'Submitting Plan...' : 'Plan Your Event'}</span>
      </button>
    </form>
  );
}
