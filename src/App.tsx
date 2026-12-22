import { Suspense, lazy, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { ResortPlacesProvider } from './components/ResortPlacesContext';
import { PublicCmsProvider } from './context/PublicCmsContext';
import { AppRoutes, RouteEffects } from './routes/AppRoutes';

const LazyAdminApp = lazy(() =>
  import('./admin/AdminApp').then((m) => ({ default: m.AdminApp }))
);

export default function App() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedRoom, setPreselectedRoom] = useState<string | undefined>(undefined);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#101E19] flex items-center justify-center text-[#C6A66A] text-xs uppercase tracking-[0.24em]">
            Loading Sambodhi Admin…
          </div>
        }
      >
        <LazyAdminApp />
      </Suspense>
    );
  }

  const handleOpenBooking = (roomName?: string) => {
    setPreselectedRoom(roomName);
    setBookingModalOpen(true);
  };

  return (
    <PublicCmsProvider>
      <ResortPlacesProvider>
        <RouteEffects />
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <div className="min-h-screen flex flex-col bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-[#101E19] focus:text-[#F5F1E8] focus:border focus:border-[#C6A66A] focus:text-xs focus:uppercase focus:tracking-[0.18em]"
          >
            Skip to main content
          </a>
          <Header onOpenBooking={handleOpenBooking} />

          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <AppRoutes onOpenBooking={handleOpenBooking} />
          </main>

          <Footer onOpenBooking={handleOpenBooking} />

          <BookingModal
            open={bookingModalOpen}
            preselectedRoom={preselectedRoom}
            onClose={() => setBookingModalOpen(false)}
          />
        </div>
      </ResortPlacesProvider>
    </PublicCmsProvider>
  );
}
