import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ExperienceBreadcrumbProps {
  currentTitle: string;
}

export function ExperienceBreadcrumb({ currentTitle }: ExperienceBreadcrumbProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-4">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/80"
      >
        <Link to="/" className="hover:text-[#C6A66A] transition-colors">
          Home
        </Link>
        <ChevronRight
          className="w-3.5 h-3.5 text-[#C6A66A]/70 shrink-0"
          aria-hidden="true"
        />
        <Link
          to="/experiences"
          className="hover:text-[#C6A66A] transition-colors"
        >
          Experiences
        </Link>
        <ChevronRight
          className="w-3.5 h-3.5 text-[#C6A66A]/70 shrink-0"
          aria-hidden="true"
        />
        <span className="text-[#C6A66A]" aria-current="page">
          {currentTitle}
        </span>
      </nav>

      <Link
        to="/experiences"
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85 hover:text-[#C6A66A] transition-colors whitespace-nowrap shrink-0"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Experiences</span>
      </Link>
    </div>
  );
}
