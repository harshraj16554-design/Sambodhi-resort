import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="bg-[#101E19] text-[#F5F1E8] pt-36 pb-28 min-h-[75vh] flex items-center">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 text-center space-y-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
          404 · Page Not Found
        </p>
        <h1 className="font-editorial text-5xl sm:text-6xl text-[#F5F1E8] leading-[1.06]">
          This Path Leads Beyond the Retreat.
        </h1>
        <p className="text-sm sm:text-base text-[#D9D0BD]/85 max-w-xl mx-auto leading-relaxed">
          The page you are looking for could not be found or may have moved. Return to Sambodhi Retreat’s main sanctuary or explore our stays directly.
        </p>
        <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors"
          >
            <span>Return Home</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/stay"
            className="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase border border-[#F5F1E8]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors"
          >
            <span>Explore Stay</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase border border-[#F5F1E8]/25 text-[#D9D0BD] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors"
          >
            <span>Contact Us</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
