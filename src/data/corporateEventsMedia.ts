export interface CorporateOccasionItem {
  id: string;
  index: string;
  eventTypeValue: string;
  title: string;
  subtitle: string;
  description: string;
  inquiryNote: string;
  src: string;
  alt: string;
  objectPositionClass?: string;
}

export interface CorporateEnvironmentSlide {
  id: string;
  index: string;
  tabLabel: string;
  title: string;
  kicker: string;
  description: string;
  note: string;
  src: string;
  alt: string;
}

export interface CorporateExperiencePrinciple {
  number: string;
  title: string;
  summary: string;
}

export const CORPORATE_EVENT_TYPES = [
  'Conference',
  'Executive Meeting',
  'Seminar / Workshop',
  'Corporate Gathering / Reception',
  'Leadership Retreat / Custom Event',
] as const;

export const CORPORATE_HERO_IMAGE = {
  src: '/src/assets/images/corporate_hero_conference_hall_1797841461004.jpg',
  alt: 'Contemporary architectural conference hall featuring midnight navy theatre seating, walnut acoustic wall paneling, stage podium, and recessed warm linear lighting',
};

export const CORPORATE_VENUE_IMAGE = {
  src: '/src/assets/images/corporate_venue_showcase_1797841460416.jpg',
  alt: 'Spacious high-ceiling conference hall arranged in executive classroom seating with muted graphite acoustic walls, champagne linear ceiling lights, and clean navy table linens',
};

export const CORPORATE_EXPERIENCE_IMAGE = {
  src: '/src/assets/images/corporate_professional_foyer_1797841463011.jpg',
  alt: 'Serene architectural pre-function foyer featuring honed cool ivory limestone floors, dark charcoal acoustic columns, low lounge seating, and warm champagne cove lighting',
};

export const CORPORATE_OCCASIONS: CorporateOccasionItem[] = [
  {
    id: 'occ-conferences',
    index: '01',
    eventTypeValue: 'Conference',
    title: 'Conferences',
    subtitle: 'Theatre Seating & Focused Plenaries',
    description:
      'Purposefully proportioned spaces suited for annual assemblies, leadership forums, and structured keynote sessions with calm acoustic focus.',
    inquiryNote: 'Floor layouts and attendee counts confirmed against current hall availability',
    src: '/src/assets/images/corporate_hero_conference_hall_1797841461004.jpg',
    alt: 'Conference hall auditorium view showing aligned rows of midnight navy seating facing the stage and presentation backdrop',
    objectPositionClass: 'object-[50%_72%]',
  },
  {
    id: 'occ-meetings',
    index: '02',
    eventTypeValue: 'Executive Meeting',
    title: 'Meetings',
    subtitle: 'Executive Discussions & Board Reviews',
    description:
      'A quiet, composed setting away from everyday office distractions — supporting strategy offsites, partner briefings, and focused leadership alignment.',
    inquiryNote: 'Room configuration and seating style arranged upon enquiry',
    src: '/src/assets/images/corporate_boardroom_meeting_1797841460780.jpg',
    alt: 'Executive boardroom with honed stone and walnut conference table, tailored graphite armchairs, sheer draped daylight windows, and understated glassware',
  },
  {
    id: 'occ-seminars',
    index: '03',
    eventTypeValue: 'Seminar / Workshop',
    title: 'Seminars',
    subtitle: 'Knowledge Sharing & Training Sessions',
    description:
      'Clear sightlines, attentive seating geometry, and calm interior lighting designed to keep participants engaged across full-day workshops and presentations.',
    inquiryNote: 'Stage arrangement and session requirements reviewed individually',
    src: '/src/assets/images/corporate_seminar_stage_1797841461960.jpg',
    alt: 'Modern corporate seminar auditorium with a speaker addressing seated professionals from a polished wooden stage',
  },
  {
    id: 'occ-gatherings',
    index: '04',
    eventTypeValue: 'Corporate Gathering / Reception',
    title: 'Corporate Gatherings',
    subtitle: 'Networking Receptions & Hospitality',
    description:
      'Transition smoothly from formal sessions into relaxed evening conversations, client appreciation gatherings, and team hospitality moments.',
    inquiryNote: 'Reception seating and hospitality arrangements confirmed per brief',
    src: '/src/assets/images/corporate_networking_lounge_1797841463713.jpg',
    alt: 'Upscale corporate networking lounge with dark marble and brushed brass cocktail tables, neat glassware, and professionals in warm conversation',
  },
];

export const CORPORATE_ENVIRONMENT_SLIDES: CorporateEnvironmentSlide[] = [
  {
    id: 'env-setup',
    index: '01',
    tabLabel: 'Event Setup',
    title: 'Disciplined Spatial Preparation',
    kicker: 'Clean Geometry & Intentional Flow',
    description:
      'Every event environment begins with balanced circulation, uncluttered sightlines, and quiet architectural lines so guests settle into the agenda without friction.',
    note: 'Representative environment concept. Final floor plans are tailored after consultation with our Dhanbad events desk.',
    src: '/src/assets/images/corporate_venue_showcase_1797841460416.jpg',
    alt: 'Architectural overview of classroom seating alignment with clean aisles and warm acoustic wall paneling',
  },
  {
    id: 'env-stage',
    index: '02',
    tabLabel: 'Stage Presentation',
    title: 'Composed Stage & Sightlines',
    kicker: 'Focused Lighting & Speaker Presence',
    description:
      'Low architectural staging and restrained neutral illumination direct attention calmly toward keynote speakers, panels, and leadership presentations.',
    note: 'Representative staging concept. Any specific audio-visual, screen, or technical needs must be confirmed individually prior to booking.',
    src: '/src/assets/images/corporate_seminar_stage_1797841461960.jpg',
    alt: 'Speaker presenting calmly on an architectural seminar stage before an attentive seated business audience',
  },
  {
    id: 'env-seating',
    index: '03',
    tabLabel: 'Seating Arrangements',
    title: 'Adaptable Professional Seating',
    kicker: 'Executive Tables & Aligned Rows',
    description:
      'From focused boardroom tables for small leadership conversations to structured classroom or theatre rows, seating layouts are planned around how your team works best.',
    note: 'Exact table counts, chairs, and allowable configurations are verified directly with current venue records.',
    src: '/src/assets/images/corporate_boardroom_meeting_1797841460780.jpg',
    alt: 'Tailored graphite leather chairs aligned cleanly around a long walnut and honed stone executive meeting table',
  },
  {
    id: 'env-hospitality',
    index: '04',
    tabLabel: 'Hospitality',
    title: 'Attentive Break & Reception Hosting',
    kicker: 'Calm Pacing Between Sessions',
    description:
      'Thoughtful arrival desks, quiet foyer seating, and coordinated refreshment pauses maintain momentum while giving attendees room to connect informally.',
    note: 'Catering menus, beverage service, and overnight cottage blocks are coordinated separately upon enquiry.',
    src: '/src/assets/images/corporate_networking_lounge_1797841463713.jpg',
    alt: 'Corporate hospitality reception featuring marble and brass standing tables, refined glassware, and understated lighting',
  },
];

export const CORPORATE_EXPERIENCE_PRINCIPLES: CorporateExperiencePrinciple[] = [
  {
    number: '01',
    title: 'Quiet Focus Away from Routine',
    summary:
      'Positioned off NH-2 amidst landscaped surroundings in Dhanbad, guests step out of busy urban corridors into a calm environment built for concentrated discussion.',
  },
  {
    number: '02',
    title: 'Architectural Comfort & Composure',
    summary:
      'Clean proportions, restrained lighting, and orderly arrival spaces reflect the standards of visiting executives, partners, and organizational hosts.',
  },
  {
    number: '03',
    title: 'Coordinated On-Property Support',
    summary:
      'A single Dhanbad events point of contact helps align dates, layout enquiries, refreshment timings, and optional stay requirements with clarity.',
  },
];
