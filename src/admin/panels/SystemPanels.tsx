import { FormEvent, useEffect, useState } from 'react';
import { Download, KeyRound, Plus, RotateCcw, Save, Shield, Trash2 } from 'lucide-react';
import { adminFetch, formatBytes } from '../adminApi';

function getErrMsg(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

// ---------------------------------------------------------------------------
// 1. NAVIGATION & FOOTER
// ---------------------------------------------------------------------------
export function NavigationFooterPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [items, setItems] = useState<Array<{ id: string; label: string; to_path: string; subtitle: string; sort_order: number; visible: number }>>([]);
  const [header, setHeader] = useState<{ logoUrl?: string; ctaLabel?: string; ctaLink?: string }>({});
  const [footer, setFooter] = useState<{ logoUrl: string; tagline: string; description: string; address: string; phone: string; email: string; copyrightText: string; layoutStyle: string; socialLinks: Array<{ label: string; url: string }>; usefulLinks: Array<{ label: string; to: string }> } | null>(null);

  useEffect(() => {
    adminFetch<{ items: typeof items; header: typeof header }>('/navigation')
      .then((r) => {
        setItems(r.items);
        setHeader(r.header);
      })
      .catch((err) => onStatusMessage(getErrMsg(err, 'Failed to load navigation settings.')));
    adminFetch<{ footer: Record<string, unknown> | null }>('/footer')
      .then((r) => {
      if (r.footer) {
        setFooter({
          logoUrl: String(r.footer.logo_url || ''),
          tagline: String(r.footer.tagline || ''),
          description: String(r.footer.description || ''),
          address: String(r.footer.address || ''),
          phone: String(r.footer.phone || ''),
          email: String(r.footer.email || ''),
          copyrightText: String(r.footer.copyright_text || ''),
          layoutStyle: String(r.footer.layout_style || 'editorial'),
          socialLinks: (r.footer.socialLinks as Array<{ label: string; url: string }>) || [],
          usefulLinks: (r.footer.usefulLinks as Array<{ label: string; to: string }>) || [],
        });
      }
    })
      .catch((err) => onStatusMessage(getErrMsg(err, 'Failed to load footer settings.')));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#292A25]/12 p-5 space-y-4">
        <h3 className="font-editorial text-2xl text-[#101E19]">Header &amp; Navigation Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input value={header.logoUrl || ''} onChange={(e) => setHeader({ ...header, logoUrl: e.target.value })} placeholder="Header logo URL" className="px-3 py-2 border border-[#292A25]/20 text-xs" />
          <input value={header.ctaLabel || ''} onChange={(e) => setHeader({ ...header, ctaLabel: e.target.value })} placeholder="CTA label" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
          <input value={header.ctaLink || ''} onChange={(e) => setHeader({ ...header, ctaLink: e.target.value })} placeholder="CTA link" className="px-3 py-2 border border-[#292A25]/20 text-xs" />
        </div>
        <div className="space-y-2">
          {items.map((it, idx) => (
            <div key={it.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:items-center py-2 sm:py-0 border-b sm:border-b-0 border-[#292A25]/8 last:border-b-0">
              <input value={it.label} onChange={(e) => { const n = [...items]; n[idx] = { ...it, label: e.target.value }; setItems(n); }} className="sm:col-span-4 px-2.5 py-2 sm:py-1.5 border border-[#292A25]/20 text-sm" />
              <input value={it.to_path} onChange={(e) => { const n = [...items]; n[idx] = { ...it, to_path: e.target.value }; setItems(n); }} className="sm:col-span-5 px-2.5 py-2 sm:py-1.5 border border-[#292A25]/20 text-xs font-mono" />
              <label className="sm:col-span-3 text-xs flex items-center gap-1.5 py-1">
                <input type="checkbox" checked={Boolean(it.visible)} onChange={(e) => { const n = [...items]; n[idx] = { ...it, visible: e.target.checked ? 1 : 0 }; setItems(n); }} /> Visible
              </label>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={async () => {
            try {
              await adminFetch('/navigation', { method: 'PUT', body: JSON.stringify({ items, header }) });
              onStatusMessage('Header & navigation saved.');
            } catch (err) {
              onStatusMessage(getErrMsg(err, 'Failed to save navigation.'));
            }
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" /> Save Navigation
        </button>
      </div>

      {footer && (
        <div className="bg-white border border-[#292A25]/12 p-5 space-y-3">
          <h3 className="font-editorial text-2xl text-[#101E19]">Footer Settings</h3>
          <textarea rows={2} value={footer.tagline} onChange={(e) => setFooter({ ...footer, tagline: e.target.value })} placeholder="Footer tagline" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={footer.phone} onChange={(e) => setFooter({ ...footer, phone: e.target.value })} placeholder="Phone" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
            <input value={footer.email} onChange={(e) => setFooter({ ...footer, email: e.target.value })} placeholder="Email" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
          </div>
          <input value={footer.address} onChange={(e) => setFooter({ ...footer, address: e.target.value })} placeholder="Address" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
          <input value={footer.copyrightText} onChange={(e) => setFooter({ ...footer, copyrightText: e.target.value })} placeholder="Copyright text" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
          <button
            type="button"
            onClick={async () => {
              try {
                await adminFetch('/footer', { method: 'PUT', body: JSON.stringify(footer) });
                onStatusMessage('Footer settings saved.');
              } catch (err) {
                onStatusMessage(getErrMsg(err, 'Failed to save footer settings.'));
              }
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Footer
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. CONTACT INFO
// ---------------------------------------------------------------------------
export function ContactPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [contact, setContact] = useState({ businessName: 'Sambodhi Retreat', phone: '8298314705', email: '', address: '', mapsDirectionsHref: '' });

  useEffect(() => {
    adminFetch<{ settings: { contact?: typeof contact } }>('/settings')
      .then((r) => {
        if (r.settings.contact) setContact((prev) => ({ ...prev, ...r.settings.contact }));
      })
      .catch((err) => onStatusMessage(getErrMsg(err, 'Failed to load contact settings.')));
  }, []);

  return (
    <div className="bg-white border border-[#292A25]/12 p-6 max-w-2xl space-y-4">
      <h3 className="font-editorial text-2xl text-[#101E19]">Official Contact Information</h3>
      <p className="text-xs text-[#292A25]/65">Updating these details syncs Contact, Footer, and Schema.org information across the public website.</p>
      <input value={contact.businessName} onChange={(e) => setContact({ ...contact, businessName: e.target.value })} placeholder="Business Name" className="w-full px-3 py-2.5 border border-[#292A25]/20 text-sm" />
      <input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="Phone number" className="w-full px-3 py-2.5 border border-[#292A25]/20 text-sm" />
      <input value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="Official Email" className="w-full px-3 py-2.5 border border-[#292A25]/20 text-sm" />
      <textarea rows={2} value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} placeholder="Complete Address" className="w-full px-3 py-2.5 border border-[#292A25]/20 text-sm" />
      <input value={contact.mapsDirectionsHref} onChange={(e) => setContact({ ...contact, mapsDirectionsHref: e.target.value })} placeholder="Google Maps Directions URL" className="w-full px-3 py-2.5 border border-[#292A25]/20 text-xs" />
      <button
        type="button"
        onClick={async () => {
          try {
            const digits = contact.phone.replace(/\D/g, '');
            await adminFetch('/settings', {
              method: 'PUT',
              body: JSON.stringify({
                key: 'contact',
                value: { ...contact, phoneHref: `tel:+91${digits.slice(-10)}`, whatsappDigits: `91${digits.slice(-10)}` },
              }),
            });
            onStatusMessage('Contact information saved and synced to footer.');
          } catch (err) {
            onStatusMessage(getErrMsg(err, 'Failed to save contact information.'));
          }
        }}
        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.16em] cursor-pointer"
      >
        <Save className="w-3.5 h-3.5" /> Save Contact Info
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. ENQUIRIES
// ---------------------------------------------------------------------------
export function EnquiriesPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [items, setItems] = useState<Array<{ id: string; reference_id: string; type: string; name: string; phone: string; email: string; subject: string; message: string; status: string; internal_notes: string; created_at: string }>>([]);

  const load = async () => {
    try {
      const r = await adminFetch<{ enquiries: typeof items }>(`/enquiries?status=${encodeURIComponent(statusFilter)}`);
      setItems(r.enquiries);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load enquiries.'));
    }
  };

  useEffect(() => {
    void load();
  }, [statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {['All', 'New', 'Contacted', 'In Progress', 'Completed'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] border cursor-pointer ${statusFilter === st ? 'bg-[#101E19] text-[#C6A66A] border-[#101E19]' : 'bg-white border-[#292A25]/15'}`}
          >
            {st}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#292A25]/12 p-8 text-center text-sm text-[#292A25]/60">No enquiries match this filter.</div>
      ) : (
        <div className="space-y-3">
          {items.map((enq) => (
            <div key={enq.id} className="bg-white border border-[#292A25]/12 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 bg-[#172B22]/10 text-[#172B22] mr-2">{enq.type}</span>
                  <strong className="text-sm text-[#101E19]">{enq.name || enq.email}</strong>
                  <span className="text-xs text-[#292A25]/55 ml-2">{enq.reference_id}</span>
                </div>
                <select
                  value={enq.status}
                  onChange={async (e) => {
                    try {
                      await adminFetch(`/enquiries/${enq.id}`, { method: 'PUT', body: JSON.stringify({ status: e.target.value, internalNotes: enq.internal_notes }) });
                      onStatusMessage(`Updated ${enq.reference_id} to ${e.target.value}.`);
                      await load();
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to update enquiry status.'));
                    }
                  }}
                  className="px-2.5 py-1 border border-[#292A25]/20 text-xs bg-white"
                >
                  <option>New</option>
                  <option>Contacted</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </div>
              <p className="text-xs text-[#292A25]/70">{enq.phone} · {enq.email} · {new Date(enq.created_at).toLocaleString('en-IN')}</p>
              {enq.subject && <p className="text-xs font-medium text-[#172B22]">Subject: {enq.subject}</p>}
              {enq.message && <p className="text-sm text-[#292A25] bg-[#F5F1E8]/60 p-2.5">{enq.message}</p>}
              <div className="flex gap-2 pt-1">
                <input
                  defaultValue={enq.internal_notes}
                  onBlur={async (e) => {
                    if (e.target.value !== enq.internal_notes) {
                      try {
                        await adminFetch(`/enquiries/${enq.id}`, { method: 'PUT', body: JSON.stringify({ status: enq.status, internalNotes: e.target.value }) });
                        onStatusMessage('Internal note saved.');
                      } catch (err) {
                        onStatusMessage(getErrMsg(err, 'Failed to save internal note.'));
                      }
                    }
                  }}
                  placeholder="Add private staff note (saves on blur)…"
                  className="flex-1 px-2.5 py-1.5 border border-[#292A25]/15 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete enquiry ${enq.reference_id}?`)) return;
                    try {
                      await adminFetch(`/enquiries/${enq.id}`, { method: 'DELETE' });
                      onStatusMessage(`Deleted enquiry ${enq.reference_id}.`);
                      await load();
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to delete enquiry.'));
                    }
                  }}
                  className="px-2.5 py-1.5 border border-red-300 text-red-700 text-xs cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. SEO PANEL
// ---------------------------------------------------------------------------
export function SeoPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [seo, setSeo] = useState<Array<{ id: string; page_slug: string; seo_title: string; meta_description: string; canonical_url: string; focus_keyword: string; og_title: string; og_description: string; og_image: string; robots_index: number; schema_type: string }>>([]);
  const [redirects, setRedirects] = useState<Array<{ id: string; source_path: string; target_path: string; status_code: number }>>([]);
  const [robotsTxt, setRobotsTxt] = useState('');
  const [selected, setSelected] = useState<(typeof seo)[number] | null>(null);
  const [rdSource, setRdSource] = useState('');
  const [rdTarget, setRdTarget] = useState('');

  const load = async () => {
    try {
      const r = await adminFetch<{ seo: typeof seo; redirects: typeof redirects; robotsTxt: string }>('/seo');
      setSeo(r.seo);
      setRedirects(r.redirects);
      setRobotsTxt(r.robotsTxt);
      if (!selected && r.seo[0]) setSelected(r.seo[0]);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load SEO settings.'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const score = (s: (typeof seo)[number]) => {
    let pts = 0;
    if (s.seo_title.length >= 25 && s.seo_title.length <= 68) pts += 35;
    if (s.meta_description.length >= 80 && s.meta_description.length <= 165) pts += 35;
    if (s.focus_keyword) pts += 15;
    if (s.og_image) pts += 15;
    return pts;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white border border-[#292A25]/12 max-h-[520px] overflow-y-auto divide-y divide-[#292A25]/8">
          {seo.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelected(s)}
              className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs cursor-pointer ${selected?.id === s.id ? 'bg-[#101E19] text-[#F5F1E8]' : 'hover:bg-[#F5F1E8]/60'}`}
            >
              <span className="truncate font-mono">{s.page_slug}</span>
              <span className="shrink-0 text-[10px] text-[#C6A66A]">{score(s)}%</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 bg-white border border-[#292A25]/12 p-5 space-y-3">
          {selected && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl text-[#101E19]">{selected.page_slug}</h3>
                <span className="text-xs px-2.5 py-1 bg-[#172B22]/10 text-[#172B22]">Completeness: {score(selected)}%</span>
              </div>
              <input value={selected.seo_title} onChange={(e) => setSelected({ ...selected, seo_title: e.target.value })} placeholder="SEO Title" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
              <textarea rows={2} value={selected.meta_description} onChange={(e) => setSelected({ ...selected, meta_description: e.target.value })} placeholder="Meta Description" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input value={selected.focus_keyword} onChange={(e) => setSelected({ ...selected, focus_keyword: e.target.value })} placeholder="Focus Keyword" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
                <input value={selected.canonical_url} onChange={(e) => setSelected({ ...selected, canonical_url: e.target.value })} placeholder="Canonical URL" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
              </div>
              <input value={selected.og_image} onChange={(e) => setSelected({ ...selected, og_image: e.target.value })} placeholder="Social Sharing Image URL" className="w-full px-3 py-2 border border-[#292A25]/20 text-xs" />
              <label className="inline-flex items-center gap-2 text-xs">
                <input type="checkbox" checked={Boolean(selected.robots_index)} onChange={(e) => setSelected({ ...selected, robots_index: e.target.checked ? 1 : 0 })} /> Allow search engine indexing (Sitemap included)
              </label>
              {/* Google SERP Preview */}
              <div className="bg-[#F5F1E8]/60 border border-[#292A25]/10 p-3.5 text-left">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#344536] mb-1">Search Preview</p>
                <p className="text-[#1a0dab] text-base font-medium leading-snug">{selected.seo_title}</p>
                <p className="text-[#006621] text-xs">sambodhiretreat.org{selected.page_slug}</p>
                <p className="text-[#545454] text-xs mt-0.5 line-clamp-2">{selected.meta_description}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await adminFetch(`/seo/${selected.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({
                        seoTitle: selected.seo_title,
                        metaDescription: selected.meta_description,
                        canonicalUrl: selected.canonical_url,
                        focusKeyword: selected.focus_keyword,
                        ogTitle: selected.og_title || selected.seo_title,
                        ogDescription: selected.og_description || selected.meta_description,
                        ogImage: selected.og_image,
                        robotsIndex: Boolean(selected.robots_index),
                        schemaType: selected.schema_type,
                      }),
                    });
                    onStatusMessage(`SEO updated for ${selected.page_slug}.`);
                    await load();
                  } catch (err) {
                    onStatusMessage(getErrMsg(err, 'Failed to save SEO metadata.'));
                  }
                }}
                className="px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer"
              >
                Save SEO Metadata
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#292A25]/12 p-5 space-y-3">
          <h4 className="font-editorial text-xl text-[#101E19]">robots.txt &amp; Sitemap</h4>
          <p className="text-xs text-[#292A25]/65">Live sitemap: <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-[#172B22] underline">/sitemap.xml</a> (admin routes are always protected).</p>
          <textarea rows={5} value={robotsTxt} onChange={(e) => setRobotsTxt(e.target.value)} className="w-full px-3 py-2 border border-[#292A25]/20 text-xs font-mono" />
          <button
            type="button"
            onClick={async () => {
              try {
                await adminFetch('/seo/robots', { method: 'PUT', body: JSON.stringify({ content: robotsTxt }) });
                onStatusMessage('robots.txt saved.');
              } catch (err) {
                onStatusMessage(getErrMsg(err, 'Failed to save robots.txt.'));
              }
            }}
            className="px-4 py-2 bg-[#172B22] text-[#F5F1E8] text-xs uppercase tracking-[0.14em] cursor-pointer"
          >
            Save robots.txt
          </button>
        </div>

        <div className="bg-white border border-[#292A25]/12 p-5 space-y-3">
          <h4 className="font-editorial text-xl text-[#101E19]">URL Redirects</h4>
          <div className="flex flex-col sm:flex-row gap-2">
            <input value={rdSource} onChange={(e) => setRdSource(e.target.value)} placeholder="/old-path" className="flex-1 px-2.5 py-2 border border-[#292A25]/20 text-xs" />
            <input value={rdTarget} onChange={(e) => setRdTarget(e.target.value)} placeholder="/new-path" className="flex-1 px-2.5 py-2 border border-[#292A25]/20 text-xs" />
            <button
              type="button"
              onClick={async () => {
                try {
                  await adminFetch('/redirects', { method: 'POST', body: JSON.stringify({ sourcePath: rdSource, targetPath: rdTarget, statusCode: 301 }) });
                  setRdSource(''); setRdTarget('');
                  onStatusMessage('Redirect created.');
                  await load();
                } catch (err) {
                  onStatusMessage(getErrMsg(err, 'Failed to create redirect.'));
                }
              }}
              className="px-3 py-2 bg-[#101E19] text-[#C6A66A] text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-[#292A25]/10 text-xs">
            {redirects.map((rd) => (
              <div key={rd.id} className="py-2 flex items-center justify-between gap-2">
                <span className="font-mono truncate">{rd.source_path} → {rd.target_path} ({rd.status_code})</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await adminFetch(`/redirects/${rd.id}`, { method: 'DELETE' });
                      onStatusMessage('Redirect removed.');
                      await load();
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to delete redirect.'));
                    }
                  }}
                  className="text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. THEME & DESIGN
// ---------------------------------------------------------------------------
const THEME_PRESETS = [
  { id: 'midnight-forest', label: 'Midnight Forest (Default)', primary: '#101E19', secondary: '#172B22', accent: '#C6A66A', bg: '#F5F1E8' },
  { id: 'terracotta-ivory', label: 'Warm Terracotta', primary: '#2B211E', secondary: '#4A332D', accent: '#B87560', bg: '#F6F0E6' },
  { id: 'executive-navy', label: 'Executive Navy', primary: '#172334', secondary: '#22334B', accent: '#C6A66A', bg: '#F4F5F7' },
];

export function ThemePanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [theme, setTheme] = useState({
    activePreset: 'midnight-forest', primaryColor: '#101E19', secondaryColor: '#172B22',
    accentColor: '#C6A66A', backgroundColor: '#F5F1E8', headingFont: 'Cormorant Garamond',
    bodyFont: 'Manrope', buttonStyle: 'solid', buttonRadius: '0px', sectionSpacing: 'comfortable',
    containerWidth: '1440px', imageRadius: '0px', headerStyle: 'transparent-home', footerStyle: 'midnight',
  });

  useEffect(() => {
    adminFetch<{ theme: Record<string, string> }>('/theme')
      .then((r) => {
        if (r.theme) {
          setTheme({
            activePreset: r.theme.active_preset,
            primaryColor: r.theme.primary_color,
            secondaryColor: r.theme.secondary_color,
            accentColor: r.theme.accent_color,
            backgroundColor: r.theme.background_color,
            headingFont: r.theme.heading_font,
            bodyFont: r.theme.body_font,
            buttonStyle: r.theme.button_style,
            buttonRadius: r.theme.button_radius,
            sectionSpacing: r.theme.section_spacing,
            containerWidth: r.theme.container_width,
            imageRadius: r.theme.image_radius,
            headerStyle: r.theme.header_style,
            footerStyle: r.theme.footer_style,
          });
        }
      })
      .catch((err) => onStatusMessage(getErrMsg(err, 'Failed to load theme settings.')));
  }, []);

  return (
    <div className="bg-white border border-[#292A25]/12 p-6 max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-editorial text-2xl text-[#101E19]">Theme &amp; Design Tokens</h3>
        <button
          type="button"
          onClick={async () => {
            if (!window.confirm('Reset theme settings to Sambodhi Retreat defaults?')) return;
            try {
              const r = await adminFetch<{ theme: Record<string, string> }>('/theme/reset', { method: 'POST' });
              if (r.theme) {
                setTheme((t) => ({ ...t, activePreset: r.theme.active_preset, primaryColor: r.theme.primary_color, secondaryColor: r.theme.secondary_color, accentColor: r.theme.accent_color, backgroundColor: r.theme.background_color }));
              }
              onStatusMessage('Theme reset to default.');
            } catch (err) {
              onStatusMessage(getErrMsg(err, 'Failed to reset theme.'));
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#292A25]/20 text-xs cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset to Default
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {THEME_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setTheme({ ...theme, activePreset: p.id, primaryColor: p.primary, secondaryColor: p.secondary, accentColor: p.accent, backgroundColor: p.bg })}
            className={`p-3 border text-left cursor-pointer ${theme.activePreset === p.id ? 'border-[#C6A66A] ring-1 ring-[#C6A66A]' : 'border-[#292A25]/15'}`}
          >
            <div className="flex gap-1.5 mb-2">
              {[p.primary, p.secondary, p.accent, p.bg].map((c) => <span key={c} className="w-6 h-6 border border-black/15" style={{ backgroundColor: c }} />)}
            </div>
            <p className="text-xs font-medium">{p.label}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        {([
          ['primaryColor', 'Primary'],
          ['secondaryColor', 'Secondary'],
          ['accentColor', 'Accent'],
          ['backgroundColor', 'Background'],
        ] as const).map(([key, label]) => (
          <label key={key} className="space-y-1">
            <span className="uppercase tracking-[0.12em] text-[#344536]">{label}</span>
            <input type="color" value={theme[key]} onChange={(e) => setTheme({ ...theme, [key]: e.target.value })} className="w-full h-10 border border-[#292A25]/20 p-0.5 cursor-pointer" />
          </label>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
        <label className="space-y-1">
          <span>Heading Font</span>
          <select value={theme.headingFont} onChange={(e) => setTheme({ ...theme, headingFont: e.target.value })} className="w-full px-2.5 py-2 border border-[#292A25]/20 bg-white">
            <option>Cormorant Garamond</option>
            <option>Playfair Display</option>
            <option>Georgia</option>
          </select>
        </label>
        <label className="space-y-1">
          <span>Body Font</span>
          <select value={theme.bodyFont} onChange={(e) => setTheme({ ...theme, bodyFont: e.target.value })} className="w-full px-2.5 py-2 border border-[#292A25]/20 bg-white">
            <option>Manrope</option>
            <option>Inter</option>
          </select>
        </label>
        <label className="space-y-1">
          <span>Button Radius</span>
          <select value={theme.buttonRadius} onChange={(e) => setTheme({ ...theme, buttonRadius: e.target.value })} className="w-full px-2.5 py-2 border border-[#292A25]/20 bg-white">
            <option value="0px">Sharp (0px)</option>
            <option value="4px">Subtle (4px)</option>
            <option value="9999px">Pill</option>
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={async () => {
          try {
            await adminFetch('/theme', { method: 'PUT', body: JSON.stringify(theme) });
            onStatusMessage('Theme settings saved live.');
          } catch (err) {
            onStatusMessage(getErrMsg(err, 'Failed to save theme settings.'));
          }
        }}
        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.16em] cursor-pointer"
      >
        <Save className="w-3.5 h-3.5" /> Save Theme
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. USERS & SECURITY
// ---------------------------------------------------------------------------
export function UsersSecurityPanel({
  userRoleId,
  onStatusMessage,
}: {
  userRoleId?: string;
  onStatusMessage: (msg: string) => void;
}) {
  const [users, setUsers] = useState<Array<{ id: string; username: string; display_name: string; email: string; role_name: string; active: number; last_login_at: string | null }>>([]);
  const [logs, setLogs] = useState<Array<{ id: string; username: string; action: string; details: string; ip: string; created_at: string }>>([]);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [newUser, setNewUser] = useState({ username: '', password: '', roleId: 'editor' });

  const load = async () => {
    try {
      const rLogs = await adminFetch<{ logs: typeof logs }>('/audit-logs');
      setLogs(rLogs.logs);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load audit logs.'));
    }
    if (userRoleId === 'admin') {
      try {
        const rUsers = await adminFetch<{ users: typeof users }>('/users');
        setUsers(rUsers.users);
      } catch (err) {
        onStatusMessage(getErrMsg(err, 'Failed to load user accounts.'));
      }
    }
  };

  useEffect(() => {
    void load();
  }, [userRoleId]);

  const handleChangePw = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/auth/change-password', { method: 'POST', body: JSON.stringify(pw) });
      setPw({ currentPassword: '', newPassword: '' });
      onStatusMessage('Password updated and previous sessions cleared.');
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleChangePw} className="bg-white border border-[#292A25]/12 p-5 max-w-lg space-y-3">
        <h3 className="font-editorial text-2xl text-[#101E19] flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#C6A66A]" /> Change My Password
        </h3>
        <input type="password" required placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
        <input type="password" required minLength={8} placeholder="New password (min 8 chars)" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
        <button type="submit" className="px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer">Update Password</button>
      </form>

      {users.length > 0 && (
        <div className="bg-white border border-[#292A25]/12 p-5 space-y-4">
          <h3 className="font-editorial text-2xl text-[#101E19] flex items-center gap-2"><Shield className="w-5 h-5 text-[#C6A66A]" /> Accounts &amp; Roles</h3>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
            <input placeholder="Username" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="px-3 py-2 border border-[#292A25]/20 text-sm" />
            <input type="password" placeholder="Initial password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="px-3 py-2 border border-[#292A25]/20 text-sm" />
            <select value={newUser.roleId} onChange={(e) => setNewUser({ ...newUser, roleId: e.target.value })} className="px-3 py-2 border border-[#292A25]/20 text-sm bg-white">
              <option value="editor">Editor</option>
              <option value="admin">Administrator</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                try {
                  await adminFetch('/users', { method: 'POST', body: JSON.stringify(newUser) });
                  setNewUser({ username: '', password: '', roleId: 'editor' });
                  onStatusMessage('Account created.');
                  await load();
                } catch (err) {
                  onStatusMessage(getErrMsg(err, 'Failed to create account.'));
                }
              }}
              className="px-4 py-2 bg-[#172B22] text-[#F5F1E8] text-xs uppercase tracking-[0.14em] cursor-pointer"
            >
              Add User
            </button>
          </div>
          <div className="divide-y divide-[#292A25]/10 text-sm">
            {users.map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <strong>{u.username}</strong> <span className="text-xs text-[#344536]">({u.role_name})</span>
                  <p className="text-xs text-[#292A25]/55">Last login: {u.last_login_at ? new Date(u.last_login_at).toLocaleString('en-IN') : 'Never'}</p>
                </div>
                <span className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 ${u.active ? 'bg-[#172B22]/10 text-[#172B22]' : 'bg-red-100 text-red-800'}`}>{u.active ? 'Active' : 'Disabled'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-[#292A25]/12 p-5 space-y-3">
        <h3 className="font-editorial text-2xl text-[#101E19]">Security &amp; Activity Audit Log</h3>
        <div className="max-h-72 overflow-y-auto divide-y divide-[#292A25]/8 text-xs">
          {logs.map((l) => (
            <div key={l.id} className="py-2 flex items-center justify-between gap-3">
              <div>
                <strong>{l.username}</strong> · {l.action.replace(/_/g, ' ')} {l.details ? `— ${l.details}` : ''}
              </div>
              <span className="text-[#292A25]/50 shrink-0">{new Date(l.created_at).toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. BACKUP & RESTORE
// ---------------------------------------------------------------------------
export function BackupRestorePanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [backups, setBackups] = useState<Array<{ id: string; label: string; filename: string; size_bytes: number; created_by: string; created_at: string }>>([]);
  const [mediaCount, setMediaCount] = useState(0);

  const load = async () => {
    try {
      const r = await adminFetch<{ backups: typeof backups; mediaCount: number }>('/backups');
      setBackups(r.backups);
      setMediaCount(r.mediaCount);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load backups.'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#292A25]/12 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-editorial text-2xl text-[#101E19]">Database Backups &amp; Export</h3>
          <p className="text-xs text-[#292A25]/65">Includes all pages, sections, menus, accommodation, SEO, settings, enquiries, and media inventory ({mediaCount} assets).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              const label = window.prompt('Backup label:', `Manual backup ${new Date().toLocaleDateString('en-IN')}`);
              if (!label) return;
              try {
                await adminFetch('/backups/create', { method: 'POST', body: JSON.stringify({ label }) });
                onStatusMessage('Snapshot created on server.');
                await load();
              } catch (err) {
                onStatusMessage(getErrMsg(err, 'Failed to create snapshot.'));
              }
            }}
            className="px-4 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer"
          >
            Create Snapshot
          </button>
          <a
            href="/api/admin/backups/export"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#172B22] text-[#172B22] text-xs uppercase tracking-[0.14em]"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </a>
        </div>
      </div>

      <div className="bg-white border border-[#292A25]/12 divide-y divide-[#292A25]/10">
        {backups.length === 0 ? (
          <p className="p-6 text-sm text-[#292A25]/60">No server snapshots created yet. Click "Create Snapshot" above to save one.</p>
        ) : (
          backups.map((b) => (
            <div key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-medium text-[#101E19]">{b.label}</p>
                <p className="text-xs text-[#292A25]/55">{formatBytes(b.size_bytes)} · {b.created_by} · {new Date(b.created_at).toLocaleString('en-IN')}</p>
              </div>
              <div className="flex gap-2">
                <a href={`/api/admin/backups/${b.id}/download`} className="px-3 py-1.5 border border-[#292A25]/20 text-xs">Download</a>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Restore "${b.label}"? An automatic safety backup will be created before restoring.`)) return;
                    try {
                      await adminFetch('/backups/restore', { method: 'POST', body: JSON.stringify({ backupId: b.id, confirmed: true }) });
                      onStatusMessage('Backup restored safely.');
                      await load();
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to restore backup.'));
                    }
                  }}
                  className="px-3 py-1.5 bg-[#172B22] text-[#F5F1E8] text-xs cursor-pointer"
                >
                  Restore
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 8. GENERAL SETTINGS
// ---------------------------------------------------------------------------
export function SettingsPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [publishing, setPublishing] = useState<{ lastPublishedAt?: string; siteStatus?: string }>({});

  useEffect(() => {
    adminFetch<{ settings: { publishing?: typeof publishing } }>('/settings')
      .then((r) => {
        if (r.settings.publishing) setPublishing(r.settings.publishing);
      })
      .catch((err) => onStatusMessage(getErrMsg(err, 'Failed to load general settings.')));
  }, []);

  return (
    <div className="bg-white border border-[#292A25]/12 p-6 max-w-xl space-y-4">
      <h3 className="font-editorial text-2xl text-[#101E19]">General CMS Settings</h3>
      <p className="text-xs text-[#292A25]/70">
        Last published: {publishing.lastPublishedAt ? new Date(publishing.lastPublishedAt).toLocaleString('en-IN') : 'Initial setup'}
      </p>
      <p className="text-xs text-[#292A25]/70">
        Storage engine: Relational SQLite (WAL mode) with server-side uploaded media storage. Public visitors only see published records.
      </p>
      <button
        type="button"
        onClick={async () => {
          try {
            await adminFetch('/settings', { method: 'PUT', body: JSON.stringify({ key: 'publishing', value: { siteStatus: 'published', lastPublishedAt: new Date().toISOString() } }) });
            onStatusMessage('Publishing status refreshed.');
          } catch (err) {
            onStatusMessage(getErrMsg(err, 'Failed to update publishing status.'));
          }
        }}
        className="px-4 py-2 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer"
      >
        Mark Site Published Now
      </button>
    </div>
  );
}
