import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Minus, Plus, Shield, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { OFFICIAL_LOGO_PATH } from '../data/mediaRegistry';
import { MEGA_MENU_CATEGORIES, MEGA_MENU_ORDER, type MegaMenuKey } from '../data/megaMenuData';
import { MegaMenuPanel } from './MegaMenuPanel';

interface HeaderProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

const CLOSE_DELAY_MS = 250;

export function Header({ onOpenBooking }: HeaderProps) {
  const { pathname, search, hash } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [activeMegaKey, setActiveMegaKey] = useState<MegaMenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileKey, setExpandedMobileKey] = useState<MegaMenuKey | null>(null);
  const headerRegionRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMegaKey(null);
      closeTimerRef.current = null;
    }, CLOSE_DELAY_MS);
  }, [cancelCloseTimer]);

  const openMegaCategory = useCallback(
    (key: MegaMenuKey) => {
      cancelCloseTimer();
      setActiveMegaKey(key);
    },
    [cancelCloseTimer]
  );

  const closeImmediately = useCallback(() => {
    cancelCloseTimer();
    setActiveMegaKey(null);
  }, [cancelCloseTimer]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cleanup close timer on unmount
  useEffect(() => {
    return () => cancelCloseTimer();
  }, [cancelCloseTimer]);

  // Close menus whenever destination changes
  useEffect(() => {
    closeImmediately();
    setMobileOpen(false);
    setExpandedMobileKey(null);
  }, [pathname, search, hash, closeImmediately]);

  // Escape key & outside click handling
  useEffect(() => {
    if (!activeMegaKey && !mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeImmediately();
        setMobileOpen(false);
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      if (
        activeMegaKey &&
        headerRegionRef.current &&
        !headerRegionRef.current.contains(e.target as Node)
      ) {
        closeImmediately();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [activeMegaKey, mobileOpen, closeImmediately]);

  // Prevent background body scroll when mobile panel is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const useSolidSurface = !isHome || scrolled || mobileOpen || activeMegaKey !== null;

  const isRouteActive = (key: MegaMenuKey | 'home'): boolean => {
    if (key === 'home') return pathname === '/';
    if (key === 'about') return pathname === '/about' || pathname.startsWith('/destinations');
    if (key === 'stay') return pathname.startsWith('/stay') || pathname.startsWith('/accommodation');
    if (key === 'experiences') return pathname.startsWith('/experiences');
    if (key === 'dining') return pathname.startsWith('/dining');
    if (key === 'events') return pathname.startsWith('/events');
    if (key === 'gallery') return pathname.startsWith('/gallery');
    if (key === 'contact') return pathname === '/contact';
    return false;
  };

  return (
    <div
      ref={headerRegionRef}
      onBlur={(e) => {
        if (
          activeMegaKey &&
          headerRegionRef.current &&
          e.relatedTarget instanceof Node &&
          !headerRegionRef.current.contains(e.relatedTarget)
        ) {
          scheduleClose();
        }
      }}
    >
      <header
        onMouseEnter={cancelCloseTimer}
        onMouseLeave={scheduleClose}
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          useSolidSurface
            ? 'bg-[#101E19]/96 backdrop-blur-md border-b border-[#C6A66A]/25 shadow-sm'
            : 'bg-gradient-to-b from-[#101E19]/85 via-[#101E19]/35 to-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 xl:px-8 h-16 lg:h-20 flex items-center justify-between gap-4 xl:gap-6">
          {/* LEFT: Official Sambodhi Retreat Logo */}
          <Link
            to="/"
            onMouseEnter={closeImmediately}
            onClick={closeImmediately}
            aria-label="Sambodhi Retreat Home"
            className="shrink-0 flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A66A]"
          >
            <div className="bg-white px-2.5 py-1 border border-[#C6A66A]/45 shadow-sm">
              <img
                src={OFFICIAL_LOGO_PATH}
                alt="Sambodhi Retreat"
                className="h-9 lg:h-11 w-auto object-contain"
              />
            </div>
          </Link>

          {/* CENTER: 8-Item Hover-Activated Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-2.5 xl:gap-5 2xl:gap-6 text-[10.5px] xl:text-xs font-medium tracking-[0.11em] xl:tracking-[0.15em] uppercase text-[#F5F1E8]"
          >
            <Link
              to="/"
              onMouseEnter={closeImmediately}
              onFocus={closeImmediately}
              onClick={closeImmediately}
              className={`relative py-2.5 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#C6A66A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A66A] ${
                isRouteActive('home') && !activeMegaKey ? 'text-[#C6A66A]' : 'text-[#F5F1E8]'
              }`}
            >
              <span>Home</span>
              {isRouteActive('home') && !activeMegaKey && (
                <motion.span
                  layoutId="desktop-nav-indicator"
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C6A66A]"
                />
              )}
            </Link>

            {MEGA_MENU_ORDER.map((key) => {
              const cat = MEGA_MENU_CATEGORIES[key];
              const isOpen = activeMegaKey === key;
              const isActiveRoute = isRouteActive(key);
              const showBar = isOpen || (isActiveRoute && activeMegaKey === null);

              return (
                <Link
                  key={key}
                  to={cat.overviewLink.to}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onMouseEnter={() => openMegaCategory(key)}
                  onFocus={() => openMegaCategory(key)}
                  onClick={closeImmediately}
                  className={`relative inline-flex items-center gap-1 py-2.5 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A66A] ${
                    isOpen || isActiveRoute
                      ? 'text-[#C6A66A]'
                      : 'text-[#F5F1E8] hover:text-[#C6A66A]'
                  }`}
                >
                  <span>{cat.navLabel}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-[#C6A66A]' : 'opacity-70'
                    }`}
                  />
                  {showBar && (
                    <motion.span
                      layoutId="desktop-nav-indicator"
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C6A66A]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* RIGHT: Admin Panel + BOOK YOUR STAY CTA + Mobile Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-3 shrink-0">
            <button
              type="button"
              onMouseEnter={closeImmediately}
              onClick={() => {
                closeImmediately();
                onOpenBooking();
              }}
              className="hidden sm:inline-flex items-center justify-center px-3.5 xl:px-5 py-2.5 min-h-[40px] text-[11px] font-semibold tracking-[0.14em] xl:tracking-[0.16em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F1E8]"
            >
              Book Your Stay
            </button>

            <Link
              to="/admin"
              onMouseEnter={closeImmediately}
              onClick={closeImmediately}
              aria-label="Admin Panel"
              title="Admin Panel"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 xl:px-4 py-2 min-h-[40px] text-[10px] sm:text-[11px] font-medium tracking-[0.12em] sm:tracking-[0.14em] uppercase border border-[#C6A66A]/65 text-[#F5F1E8] bg-[#101E19]/40 sm:bg-transparent hover:bg-[#C6A66A]/15 hover:text-[#C6A66A] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A66A]"
            >
              <Shield className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
              <span className="xl:hidden">Admin</span>
              <span className="hidden xl:inline">Admin Panel</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center min-w-[40px] min-h-[40px] text-[#F4F0E7] hover:text-[#C5A46D] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Hover-Activated 3D Mega Menu Drawer (continuous hover region) */}
      <MegaMenuPanel
        activeKey={activeMegaKey}
        onClose={closeImmediately}
        onOpenBooking={() => onOpenBooking()}
        onPanelMouseEnter={cancelCloseTimer}
        onPanelMouseLeave={scheduleClose}
      />

      {/* Mobile Full-Screen Tap-to-Expand Accordion Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: '100%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 top-16 z-30 bg-[#172C24] text-[#F4F0E7] flex flex-col lg:hidden overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <nav aria-label="Mobile Navigation" className="divide-y divide-[#C5A46D]/20">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className={`block py-4 font-editorial text-2xl tracking-wide transition-colors ${
                    pathname === '/' ? 'text-[#C5A46D]' : 'text-[#F4F0E7] hover:text-[#C5A46D]'
                  }`}
                >
                  Home
                </Link>

                {MEGA_MENU_ORDER.map((key) => {
                  const cat = MEGA_MENU_CATEGORIES[key];
                  const isExpanded = expandedMobileKey === key;

                  return (
                    <div key={key} className="py-1">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedMobileKey((prev) => (prev === key ? null : key))
                        }
                        className="w-full py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
                      >
                        <span
                          className={`font-editorial text-2xl tracking-wide transition-colors ${
                            isExpanded || isRouteActive(key)
                              ? 'text-[#C5A46D]'
                              : 'text-[#F4F0E7]'
                          }`}
                        >
                          {cat.navLabel}
                        </span>
                        <span className="w-8 h-8 flex items-center justify-center text-[#C5A46D]">
                          {isExpanded ? (
                            <Minus className="w-4 h-4" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <ul className="pb-4 pl-3 space-y-1 border-l border-[#C5A46D]/30 ml-1">
                              {cat.items.map((item, idx) => (
                                <motion.li
                                  key={item.label}
                                  initial={reduceMotion ? false : { opacity: 0, x: -6 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{
                                    duration: 0.25,
                                    delay: reduceMotion ? 0 : idx * 0.045,
                                  }}
                                >
                                  {item.action === 'booking' ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMobileOpen(false);
                                        onOpenBooking();
                                      }}
                                      className="block w-full text-left py-2 px-3 text-sm text-[#E7DFD0] hover:text-[#C5A46D] cursor-pointer"
                                    >
                                      {item.label}
                                    </button>
                                  ) : (
                                    <Link
                                      to={item.to}
                                      onClick={() => setMobileOpen(false)}
                                      className="block py-2 px-3 text-sm text-[#E7DFD0] hover:text-[#C5A46D]"
                                    >
                                      {item.label}
                                    </Link>
                                  )}
                                </motion.li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Pinned Mobile Booking CTA Bar */}
            <div className="shrink-0 p-5 bg-[#12241d] border-t border-[#C5A46D]/25 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking();
                }}
                className="w-full py-3.5 px-6 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C5A46D] text-[#172C24] hover:bg-[#d4b682] transition-colors cursor-pointer"
              >
                Book Your Stay
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 text-xs font-medium tracking-[0.18em] uppercase border border-[#C5A46D]/60 text-[#F4F0E7] hover:bg-[#C5A46D]/15 hover:text-[#C5A46D] transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-[#C5A46D]" />
                <span>Admin Panel</span>
              </Link>
              <p className="text-[11px] text-[#E7DFD0]/70 text-center">
                Uttrayan NH-2, Jealgora, Govindpur, Dhanbad · 8298314705
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
