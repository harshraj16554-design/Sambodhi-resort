import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  CalendarHeart,
  CheckCircle2,
  Clock,
  FileEdit,
  Film,
  Image as ImageIcon,
  Inbox,
  LayoutGrid,
  Phone,
  SearchCheck,
  Upload,
} from 'lucide-react';
import { adminFetch } from '../adminApi';

interface DashboardData {
  stats: {
    totalPages: number;
    publishedPages: number;
    draftPages: number;
    totalMedia: number;
    totalGallery: number;
    totalVideos: number;
    totalAccommodation: number;
    totalMenuItems: number;
    newEnquiries: number;
    pendingEnquiries: number;
    totalEnquiries: number;
  };
  recentPages: Array<{
    id: string;
    slug: string;
    title: string;
    category: string;
    status: string;
    updated_at: string;
    published_at: string | null;
  }>;
  recentActivity: Array<{
    id: string;
    username: string;
    action: string;
    entity_type: string;
    details: string;
    created_at: string;
  }>;
  publishing: { lastPublishedAt?: string; siteStatus?: string };
}

interface OverviewPanelProps {
  onNavigate: (section: string, pageId?: string) => void;
}

export function OverviewPanel({ onNavigate }: OverviewPanelProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminFetch<DashboardData>('/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load overview.'));
  }, []);

  if (error) {
    return <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>;
  }

  if (!data) {
    return <div className="text-sm text-[#292A25]/60">Loading live dashboard figures…</div>;
  }

  const s = data.stats;

  const kpis = [
    { label: 'Total Pages', value: s.totalPages, sub: `${s.publishedPages} published · ${s.draftPages} draft`, icon: LayoutGrid, target: 'pages' },
    { label: 'Gallery Photos', value: s.totalGallery, sub: `${s.totalMedia} in Media Library`, icon: ImageIcon, target: 'gallery' },
    { label: 'Videos', value: s.totalVideos, sub: 'Hosted & verified films', icon: Film, target: 'videos' },
    { label: 'New Enquiries', value: s.newEnquiries, sub: `${s.pendingEnquiries} pending · ${s.totalEnquiries} total`, icon: Inbox, target: 'enquiries' },
    { label: 'Accommodations', value: s.totalAccommodation, sub: 'Manage rooms & tariffs', icon: BedDouble, target: 'accommodation' },
    { label: 'Menu Items', value: s.totalMenuItems, sub: 'Restaurant & Bit & Bits Café', icon: CalendarHeart, target: 'dining' },
  ];

  const quickActions = [
    { label: 'Edit Homepage', icon: FileEdit, onClick: () => onNavigate('editor', 'page-home') },
    { label: 'Upload Images', icon: Upload, onClick: () => onNavigate('media') },
    { label: 'Upload Videos', icon: Film, onClick: () => onNavigate('videos') },
    { label: 'Edit Accommodation', icon: BedDouble, onClick: () => onNavigate('accommodation') },
    { label: 'Edit Events', icon: CalendarHeart, onClick: () => onNavigate('events') },
    { label: 'Edit Gallery', icon: ImageIcon, onClick: () => onNavigate('gallery') },
    { label: 'Update Contact Info', icon: Phone, onClick: () => onNavigate('contact') },
    { label: 'Edit SEO Settings', icon: SearchCheck, onClick: () => onNavigate('seo') },
  ];

  return (
    <div className="space-y-8">
      {/* Publishing Status Strip */}
      <div className="bg-[#101E19] text-[#F5F1E8] border border-[#C6A66A]/35 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Website Status: {data.publishing?.siteStatus === 'published' ? 'Live & Published' : 'Published'}</span>
          </div>
          <h2 className="font-editorial text-3xl text-[#F5F1E8]">Sambodhi Retreat Management</h2>
          <p className="text-xs text-[#D9D0BD]/80">
            Last published:{' '}
            {data.publishing?.lastPublishedAt
              ? new Date(data.publishing.lastPublishedAt).toLocaleString('en-IN')
              : 'Initial publish complete'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('editor', 'page-home')}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#d5b982] transition-colors shrink-0 cursor-pointer"
        >
          <span>Open Website Editor</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Real Database KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => onNavigate(k.target)}
              className="text-left bg-white border border-[#292A25]/12 hover:border-[#C6A66A] p-5 transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#344536]">{k.label}</p>
                  <p className="font-editorial text-4xl text-[#101E19] mt-1">{k.value}</p>
                  <p className="text-xs text-[#292A25]/65 mt-1">{k.sub}</p>
                </div>
                <span className="p-2.5 bg-[#F5F1E8] text-[#172B22] group-hover:bg-[#101E19] group-hover:text-[#C6A66A] transition-colors">
                  <Icon className="w-5 h-5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-[#292A25]/12 p-6">
        <h3 className="font-editorial text-2xl text-[#101E19] mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={qa.onClick}
                className="flex items-center gap-2.5 px-3.5 py-3 min-h-[44px] border border-[#292A25]/12 bg-[#F5F1E8]/60 hover:bg-[#101E19] hover:text-[#F5F1E8] hover:border-[#101E19] text-xs font-medium transition-colors cursor-pointer text-left"
              >
                <Icon className="w-4 h-4 text-[#C6A66A] shrink-0" />
                <span className="leading-snug">{qa.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Updates & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#292A25]/12 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-editorial text-2xl text-[#101E19]">Recent Content Updates</h3>
            <button
              type="button"
              onClick={() => onNavigate('pages')}
              className="text-xs uppercase tracking-[0.14em] text-[#344536] hover:text-[#C6A66A] cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-[#292A25]/10">
            {data.recentPages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onNavigate('editor', p.id)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F1E8]/60 px-2 -mx-2 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#101E19] truncate">{p.title}</p>
                  <p className="text-xs text-[#292A25]/55 truncate">{p.slug} · {p.category}</p>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                    p.status === 'published'
                      ? 'bg-[#172B22]/10 text-[#172B22]'
                      : 'bg-[#C6A66A]/20 text-[#7d5e24]'
                  }`}
                >
                  {p.status}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#292A25]/12 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-editorial text-2xl text-[#101E19]">Administrator Activity</h3>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="text-xs uppercase tracking-[0.14em] text-[#344536] hover:text-[#C6A66A] cursor-pointer"
            >
              Audit Log
            </button>
          </div>
          {data.recentActivity.length === 0 ? (
            <p className="text-xs text-[#292A25]/60">No activity recorded yet.</p>
          ) : (
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {data.recentActivity.map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-xs border-b border-[#292A25]/8 pb-2.5">
                  <Clock className="w-3.5 h-3.5 text-[#C6A66A] mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[#101E19] font-medium">
                      <span className="text-[#344536]">{log.username}</span> · {log.action.replace(/_/g, ' ')}
                    </p>
                    {log.details && <p className="text-[#292A25]/65 truncate">{log.details}</p>}
                    <p className="text-[10px] text-[#292A25]/45 mt-0.5">
                      {new Date(log.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
