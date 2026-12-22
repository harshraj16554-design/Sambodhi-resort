import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BedDouble,
  Bell,
  CalendarHeart,
  DatabaseBackup,
  ExternalLink,
  FileEdit,
  FileText,
  Film,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Menu,
  Palette,
  Phone,
  Search,
  SearchCheck,
  Settings,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { OFFICIAL_LOGO_PATH } from '../data/mediaRegistry';
import { adminFetch, type AdminUser } from './adminApi';
import { AdminLoginPage } from './AdminLoginPage';
import { OverviewPanel } from './panels/OverviewPanel';
import { WebsiteEditorPanel } from './panels/WebsiteEditorPanel';
import { MediaLibraryPanel } from './panels/MediaLibraryPanel';
import {
  AccommodationPanel,
  DiningPanel,
  EventsPanel,
  GalleryPanel,
  PagesPanel,
  VideosPanel,
} from './panels/ContentPanels';
import {
  BackupRestorePanel,
  ContactPanel,
  EnquiriesPanel,
  NavigationFooterPanel,
  SeoPanel,
  SettingsPanel,
  ThemePanel,
  UsersSecurityPanel,
} from './panels/SystemPanels';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'editor', label: 'Website Editor', icon: FileEdit },
  { id: 'pages', label: 'Pages', icon: FileText },
  { id: 'homepage', label: 'Homepage', icon: Home },
  { id: 'about', label: 'About', icon: FileText },
  { id: 'accommodation', label: 'Stay & Accommodation', icon: BedDouble },
  { id: 'experiences', label: 'Experiences', icon: Sparkles },
  { id: 'dining', label: 'Dining', icon: UtensilsCrossed },
  { id: 'events', label: 'Events', icon: CalendarHeart },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'videos', label: 'Videos', icon: Film },
  { id: 'navigation', label: 'Navigation & Footer', icon: LayoutList },
  { id: 'contact', label: 'Contact Information', icon: Phone },
  { id: 'enquiries', label: 'Booking & Enquiries', icon: Inbox },
  { id: 'seo', label: 'SEO Settings', icon: SearchCheck },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'theme', label: 'Theme & Design', icon: Palette },
  { id: 'users', label: 'Users & Security', icon: ShieldCheck },
  { id: 'backup', label: 'Backup & Restore', icon: DatabaseBackup },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

type SectionId = (typeof SIDEBAR_ITEMS)[number]['id'];

export function AdminApp() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [active, setActive] = useState<SectionId>('overview');
  const [editorPageId, setEditorPageId] = useState<string>('page-home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newEnquiryCount, setNewEnquiryCount] = useState(0);
  const [toast, setToast] = useState('');

  const showStatus = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 4000);
  };

  useEffect(() => {
    document.title = 'Admin Panel | Sambodhi Retreat';
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow, noarchive');

    adminFetch<{ authenticated: boolean; user: AdminUser | null }>('/auth/status')
      .then((r) => {
        if (r.authenticated && r.user && !r.user.mustChangePassword) {
          setUser(r.user);
        }
      })
      .catch(() => {
        showStatus('Unable to verify session. Please sign in again.');
      })
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    adminFetch<{ stats: { newEnquiries: number } }>('/dashboard')
      .then((r) => setNewEnquiryCount(r.stats.newEnquiries))
      .catch(() => {});
  }, [user, active]);

  const handleNavigate = (section: string, pageId?: string) => {
    if (section === 'homepage') {
      setEditorPageId('page-home');
      setActive('editor');
    } else if (pageId) {
      setEditorPageId(pageId);
      setActive('editor');
    } else {
      setActive(section as SectionId);
    }
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    try {
      await adminFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local state regardless of network hiccup
    }
    setUser(null);
    navigate('/admin/login', { replace: true });
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#101E19] flex items-center justify-center text-[#C6A66A] text-xs uppercase tracking-[0.24em]">
        Loading Admin Console…
      </div>
    );
  }

  if (!user) {
    return <AdminLoginPage onAuthenticated={setUser} />;
  }

  const activeMeta = SIDEBAR_ITEMS.find((i) => i.id === active);
  const filteredNav = searchQuery.trim()
    ? SIDEBAR_ITEMS.filter((i) => i.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : SIDEBAR_ITEMS;

  return (
    <div className="min-h-screen min-h-dvh bg-[#F5F1E8] text-[#292A25] flex overflow-x-clip">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#101E19]/60 lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen h-dvh w-72 max-w-[85vw] lg:w-64 bg-[#101E19] text-[#F5F1E8] flex flex-col border-r border-[#C6A66A]/25 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-[#C6A66A]/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-white px-2 py-1 border border-[#C6A66A]/45">
              <img src={OFFICIAL_LOGO_PATH} alt="Sambodhi Retreat" className="h-7 w-auto object-contain" />
            </div>
            <div>
              <p className="font-editorial text-lg leading-none text-[#F5F1E8]">Sambodhi</p>
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#C6A66A] mt-0.5">CMS Admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden inline-flex items-center justify-center min-w-[40px] min-h-[40px] text-[#D9D0BD]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile/Tablet Quick Find */}
        <div className="p-2.5 border-b border-[#C6A66A]/15 md:hidden">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#D9D0BD]/60 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Find section…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-[#172B22] border border-[#C6A66A]/25 text-xs text-[#F5F1E8] placeholder:text-[#D9D0BD]/50 focus:outline-none focus:border-[#C6A66A]"
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#172B22] text-[#C6A66A] border-l-2 border-[#C6A66A]'
                    : 'text-[#D9D0BD]/85 hover:bg-[#172B22]/60 hover:text-[#F5F1E8] border-l-2 border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'enquiries' && newEnquiryCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#C6A66A] text-[#101E19] text-[10px] font-bold">
                    {newEnquiryCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#C6A66A]/20">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-red-200 hover:bg-red-950/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#292A25]/12 px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center min-w-[40px] min-h-[40px] border border-[#292A25]/20 text-[#101E19] shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#344536] hidden sm:block">
                Sambodhi Retreat Website Manager
              </p>
              <h1 className="font-editorial text-xl sm:text-3xl text-[#101E19] leading-none truncate">
                {activeMeta?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="relative hidden md:block">
              <Search className="w-3.5 h-3.5 text-[#292A25]/45 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Quick find…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 w-44 border border-[#292A25]/15 bg-[#F5F1E8]/60 text-xs focus:outline-none focus:border-[#C6A66A]"
              />
            </div>

            <button
              type="button"
              onClick={() => handleNavigate('enquiries')}
              aria-label="Enquiry notifications"
              className="relative inline-flex items-center justify-center min-w-[40px] min-h-[40px] border border-[#292A25]/15 text-[#101E19] hover:border-[#C6A66A] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {newEnquiryCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C6A66A] text-[#101E19] text-[9px] font-bold flex items-center justify-center">
                  {newEnquiryCount}
                </span>
              )}
            </button>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              aria-label="Preview Website"
              title="Preview Website"
              className="inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2.5 sm:px-3 border border-[#172B22]/30 text-[#172B22] text-xs hover:bg-[#172B22]/5"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Preview Website</span>
            </a>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#292A25]/15">
              <div className="w-8 h-8 bg-[#101E19] text-[#C6A66A] flex items-center justify-center text-xs font-semibold">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold text-[#101E19]">{user.username}</p>
                <p className="text-[10px] text-[#344536]">{user.roleName}</p>
              </div>
            </div>
          </div>
        </header>

        {toast && (
          <div
            role="status"
            className="mx-4 sm:mx-6 mt-4 px-4 py-2.5 bg-[#101E19] text-[#F5F1E8] border-l-4 border-[#C6A66A] text-xs flex items-center justify-between"
          >
            <span>{toast}</span>
            <button type="button" onClick={() => setToast('')} className="text-[#C6A66A] cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {active === 'overview' && <OverviewPanel onNavigate={handleNavigate} />}
          {(active === 'editor' || active === 'homepage') && (
            <WebsiteEditorPanel initialPageId={editorPageId} onStatusMessage={showStatus} />
          )}
          {active === 'pages' && <PagesPanel onEditPage={(id) => handleNavigate('editor', id)} onStatusMessage={showStatus} />}
          {active === 'about' && <PagesPanel filterCategory="About" onEditPage={(id) => handleNavigate('editor', id)} onStatusMessage={showStatus} />}
          {active === 'experiences' && <PagesPanel filterCategory="Experiences" onEditPage={(id) => handleNavigate('editor', id)} onStatusMessage={showStatus} />}
          {active === 'accommodation' && <AccommodationPanel onStatusMessage={showStatus} />}
          {active === 'dining' && <DiningPanel onStatusMessage={showStatus} />}
          {active === 'events' && <EventsPanel onStatusMessage={showStatus} />}
          {active === 'gallery' && <GalleryPanel onStatusMessage={showStatus} />}
          {active === 'videos' && <VideosPanel onStatusMessage={showStatus} />}
          {active === 'navigation' && <NavigationFooterPanel onStatusMessage={showStatus} />}
          {active === 'contact' && <ContactPanel onStatusMessage={showStatus} />}
          {active === 'enquiries' && <EnquiriesPanel onStatusMessage={showStatus} />}
          {active === 'seo' && <SeoPanel onStatusMessage={showStatus} />}
          {active === 'media' && <MediaLibraryPanel onStatusMessage={showStatus} />}
          {active === 'theme' && <ThemePanel onStatusMessage={showStatus} />}
          {active === 'users' && <UsersSecurityPanel userRoleId={user.roleId} onStatusMessage={showStatus} />}
          {active === 'backup' && <BackupRestorePanel onStatusMessage={showStatus} />}
          {active === 'settings' && <SettingsPanel onStatusMessage={showStatus} />}
        </main>
      </div>
    </div>
  );
}
