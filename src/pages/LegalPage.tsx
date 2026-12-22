import { VERIFIED_CONTACT } from '../data/resortData';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="bg-[#F4F0E7] pt-28 pb-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-6">
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
          Sambodhi Retreat Policies
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#172C24]">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        <div className="space-y-4 text-sm text-[#344536] leading-relaxed">
          {isPrivacy ? (
            <>
              <p>
                Sambodhi Retreat respects the privacy of all guests and website visitors. Personal details submitted through our stay, wedding, event, or contact enquiry forms (including name, phone number, email address, and travel preferences) are used solely to respond to your hospitality enquiry and coordinate reservations.
              </p>
              <p>
                This website integrates Google Maps Platform features to assist guests with resort directions and verified place details. Use of Google Maps features is subject to the{' '}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#172C24]"
                >
                  Google Privacy Policy
                </a>
                .
              </p>
              <p>
                For data access or deletion enquiries, contact us at{' '}
                <a href={VERIFIED_CONTACT.dhanbad.emailHref} className="underline text-[#172C24]">
                  {VERIFIED_CONTACT.dhanbad.email}
                </a>
                .
              </p>
            </>
          ) : (
            <>
              <p>
                Submission of an availability, event, or contact enquiry on this website constitutes a request for quotation and does not represent a confirmed room or venue reservation until verified and confirmed in writing by Sambodhi Retreat’s reservations team.
              </p>
              <p>
                Published starting tariffs for Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms, and Buddha Heights serve as reference pricing and vary according to dates, seasonality, occupancy, and availability.
              </p>
              <p>
                Interactive maps and location services on this site integrate Google Maps features and are subject to the{' '}
                <a
                  href="https://maps.google.com/help/terms_maps/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#172C24]"
                >
                  Google Maps End User Additional Terms of Service
                </a>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
