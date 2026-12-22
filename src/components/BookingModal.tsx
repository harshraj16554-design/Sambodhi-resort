import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookingEnquiryForm } from './BookingEnquiryForm';

interface BookingModalProps {
  open: boolean;
  preselectedRoom?: string;
  onClose: () => void;
}

export function BookingModal({ open, preselectedRoom, onClose }: BookingModalProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#172C24]/75 backdrop-blur-sm"
          />
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-3xl bg-[#F4F0E7] border border-[#C5A46D]/40 p-6 sm:p-10 shadow-2xl my-auto"
          >
            <div className="flex items-start justify-between gap-4 pb-6 mb-6 border-b border-[#292B26]/10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] mb-1">
                  Reservations Desk · Dhanbad &amp; Bodhgaya
                </p>
                <h2 id="booking-modal-title" className="font-editorial text-3xl sm:text-4xl text-[#172C24]">
                  Your Next Escape Begins Here.
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking enquiry dialog"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#172C24] hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <BookingEnquiryForm
              key={preselectedRoom || 'default'}
              defaultAccommodation={preselectedRoom}
              compact
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
