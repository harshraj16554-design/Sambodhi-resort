import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { MEGA_MENU_CATEGORIES, type MegaMenuKey } from '../data/megaMenuData';
import { ResilientImage } from './ResilientImage';

interface MegaMenuPanelProps {
  activeKey: MegaMenuKey | null;
  onClose: () => void;
  onOpenBooking: () => void;
  onPanelMouseEnter: () => void;
  onPanelMouseLeave: () => void;
}

export function MegaMenuPanel({
  activeKey,
  onClose,
  onOpenBooking,
  onPanelMouseEnter,
  onPanelMouseLeave,
}: MegaMenuPanelProps) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  // Gentle pointer-driven image parallax
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const imgX = useSpring(rawX, { stiffness: 120, damping: 24 });
  const imgY = useSpring(rawY, { stiffness: 120, damping: 24 });

  useEffect(() => {
    rawX.set(0);
    rawY.set(0);
  }, [activeKey, rawX, rawY]);

  const handleImagePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * -14);
    rawY.set(ny * -10);
  };

  const handleImagePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const category = activeKey ? MEGA_MENU_CATEGORIES[activeKey] : null;

  return (
    <AnimatePresence>
      {category && (
        <>
          {/* Backdrop scrim underneath header & mega menu */}
          <motion.div
            key="mega-menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] } }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
            aria-hidden="true"
            className="hidden lg:block fixed inset-0 top-16 lg:top-20 z-30 bg-[#08100d]/60 backdrop-blur-[2px]"
          />

          {/* 3D Perspective Container anchored seamlessly beneath the header */}
          <div
            className="hidden lg:block fixed inset-x-0 top-16 lg:top-20 z-35 pointer-events-none"
            style={{ perspective: '1400px' }}
          >
            <motion.div
              ref={panelRef}
              key="mega-menu-drawer"
              role="region"
              aria-label={`${category.title} submenu`}
              onMouseEnter={onPanelMouseEnter}
              onMouseLeave={onPanelMouseLeave}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -12, rotateX: -5, scale: 0.97 }
              }
              animate={{
                opacity: 1,
                y: 0,
                rotateX: 0,
                scale: 1,
                transition: {
                  duration: reduceMotion ? 0.18 : 0.52,
                  ease: [0.16, 1, 0.3, 1],
                },
              }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: 0.15 } }
                  : {
                      opacity: 0,
                      y: -10,
                      rotateX: -4,
                      scale: 0.98,
                      transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
                    }
              }
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-auto bg-[#101E19]/98 backdrop-blur-xl text-[#F5F1E8] border-t border-b border-[#C6A66A]/30 shadow-[0_32px_64px_-16px_rgba(8,16,13,0.75)]"
            >
              {/* Inner content transitions smoothly when moving across nav categories */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={category.key}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-[1440px] mx-auto px-8 py-10 lg:py-12"
                >
                  <div className="grid grid-cols-12 gap-10 items-center">
                    {/* LEFT SECTION: Category Title, Decorative Label & Editorial Description */}
                    <div className="col-span-4 pr-6 border-r border-[#C5A46D]/20 space-y-5">
                      <div className="space-y-2">
                        <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
                          {category.eyebrow}
                        </p>
                        <h2 className="font-editorial text-4xl text-[#F4F0E7] leading-[1.08]">
                          {category.title}
                        </h2>
                      </div>

                      <p className="text-sm text-[#E7DFD0]/85 leading-relaxed">
                        {category.description}
                      </p>

                      <div className="pt-2 flex items-center justify-between">
                        <Link
                          to={category.overviewLink.to}
                          onClick={onClose}
                          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#C5A46D] hover:text-[#F4F0E7] transition-colors group"
                        >
                          <span>{category.overviewLink.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>

                    {/* CENTER SECTION: Staggered Submenu Links */}
                    <div className="col-span-4 px-2">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A46D]/80 mb-3">
                        Explore {category.navLabel}
                      </p>
                      <ul
                        className={`grid gap-1 ${
                          category.items.length > 5 ? 'grid-cols-2 gap-x-4' : 'grid-cols-1'
                        }`}
                      >
                        {category.items.map((item, idx) => (
                          <motion.li
                            key={item.label}
                            initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.35,
                              delay: reduceMotion ? 0 : idx * 0.048,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          >
                            {item.action === 'booking' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenBooking();
                                }}
                                className="w-full text-left group py-2.5 px-3 -mx-3 hover:bg-[#344536]/45 transition-colors duration-200 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
                              >
                                <div className="min-w-0">
                                  <span className="block font-editorial text-xl text-[#F4F0E7] group-hover:text-[#C5A46D] transition-colors">
                                    {item.label}
                                  </span>
                                  {item.subtitle && (
                                    <span className="block text-[11px] text-[#E7DFD0]/65 truncate">
                                      {item.subtitle}
                                    </span>
                                  )}
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 text-[#C5A46D] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0" />
                              </button>
                            ) : (
                              <Link
                                to={item.to}
                                onClick={onClose}
                                className="group py-2.5 px-3 -mx-3 hover:bg-[#344536]/45 transition-colors duration-200 flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
                              >
                                <div className="min-w-0">
                                  <span className="block font-editorial text-xl text-[#F4F0E7] group-hover:text-[#C5A46D] transition-colors">
                                    {item.label}
                                  </span>
                                  {item.subtitle && (
                                    <span className="block text-[11px] text-[#E7DFD0]/65 truncate">
                                      {item.subtitle}
                                    </span>
                                  )}
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 text-[#C5A46D] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0" />
                              </Link>
                            )}
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    {/* RIGHT SECTION: Large Category Photograph with Reveal & Gentle Parallax */}
                    <div className="col-span-4">
                      <div
                        onMouseMove={handleImagePointerMove}
                        onMouseLeave={handleImagePointerLeave}
                        className="relative aspect-[16/10] overflow-hidden border border-[#C5A46D]/30 bg-[#0f1d18]"
                      >
                        <motion.div
                          initial={reduceMotion ? false : { scale: 1.08, opacity: 0.6 }}
                          animate={{ scale: 1.03, opacity: 1 }}
                          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                          style={reduceMotion ? undefined : { x: imgX, y: imgY }}
                          className="w-[106%] h-[106%] -ml-[3%] -mt-[3%]"
                        >
                          <ResilientImage
                            src={category.media.src}
                            alt={category.media.alt}
                            className="w-full h-full object-cover"
                          />
                        </motion.div>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172C24]/80 via-transparent to-transparent" />
                        <p className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 text-[11px] tracking-[0.12em] uppercase text-[#F4F0E7]/90">
                          {category.imageCaption}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Subtle Close Strip */}
              <div className="border-t border-[#C5A46D]/15 bg-[#12241d]/70">
                <div className="max-w-[1440px] mx-auto px-8 py-2 flex items-center justify-between text-[11px] text-[#E7DFD0]/65">
                  <span>Uttrayan NH-2, Jealgora, Govindpur, Dhanbad · 8298314705</span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 uppercase tracking-[0.16em] text-[#C5A46D] hover:text-[#F4F0E7] cursor-pointer"
                  >
                    <span>Close Menu</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
