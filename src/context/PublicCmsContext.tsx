import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export interface PublicCmsContact {
  businessName?: string;
  phone?: string;
  phoneHref?: string;
  whatsappDigits?: string;
  email?: string;
  address?: string;
  mapsDirectionsHref?: string;
}

export interface PublicCmsFooter {
  logo_url?: string;
  tagline?: string;
  address?: string;
  phone?: string;
  email?: string;
  copyright_text?: string;
}

export interface PublicCmsSeoRow {
  page_slug: string;
  seo_title: string;
  meta_description: string;
  canonical_url: string;
  og_title: string;
  og_description: string;
  og_image: string;
  robots_index: number;
}

export interface PublicCmsBootstrap {
  siteSettings?: {
    contact?: PublicCmsContact;
    header?: { logoUrl?: string; ctaLabel?: string; ctaLink?: string };
  };
  theme?: {
    primary_color?: string;
    secondary_color?: string;
    accent_color?: string;
    background_color?: string;
    heading_font?: string;
    body_font?: string;
    button_radius?: string;
    image_radius?: string;
  } | null;
  footer?: PublicCmsFooter | null;
  seo?: PublicCmsSeoRow[];
  videos?: Array<{
    id: string;
    title: string;
    video_url: string;
    poster_url: string;
    is_hero_bg: number;
    is_wedding_film: number;
  }>;
}

const PublicCmsContext = createContext<PublicCmsBootstrap | null>(null);

export function usePublicCms() {
  return useContext(PublicCmsContext);
}

export function PublicCmsProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicCmsBootstrap | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/public/cms/bootstrap')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: PublicCmsBootstrap | null) => {
        if (!active || !json) return;
        setData(json);

        // Apply published theme tokens cleanly on :root
        if (json.theme) {
          const root = document.documentElement;
          if (json.theme.primary_color) root.style.setProperty('--cms-primary', json.theme.primary_color);
          if (json.theme.secondary_color) root.style.setProperty('--cms-secondary', json.theme.secondary_color);
          if (json.theme.accent_color) root.style.setProperty('--cms-accent', json.theme.accent_color);
          if (json.theme.background_color) root.style.setProperty('--cms-bg', json.theme.background_color);
          if (json.theme.heading_font) root.style.setProperty('--cms-font-heading', json.theme.heading_font);
          if (json.theme.body_font) root.style.setProperty('--cms-font-body', json.theme.body_font);
          if (json.theme.button_radius) root.style.setProperty('--cms-btn-radius', json.theme.button_radius);
        }
      })
      .catch(() => {
        // Public site continues rendering bundled content gracefully if CMS API is briefly unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return <PublicCmsContext.Provider value={data}>{children}</PublicCmsContext.Provider>;
}
