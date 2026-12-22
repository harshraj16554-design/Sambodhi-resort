import { useEffect, useState } from 'react';
import { Check, Search, Upload, X } from 'lucide-react';
import { adminFetch, adminUploadWithProgress, MEDIA_CATEGORIES } from '../adminApi';

interface MediaItem {
  id: string;
  url: string;
  thumb_url?: string | null;
  webp_url?: string | null;
  title: string;
  alt_text: string;
  category: string;
}

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
  defaultCategory?: string;
}

export function MediaPickerModal({ open, onClose, onSelect, defaultCategory = 'All' }: MediaPickerModalProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [category, setCategory] = useState(defaultCategory);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (category !== 'All') qs.set('category', category);
      if (search.trim()) qs.set('q', search.trim());
      const res = await adminFetch<{ media: MediaItem[] }>(`/media?${qs.toString()}`);
      setItems(res.media);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) void load();
  }, [open, category]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError('');
    setUploading(true);
    setProgress(0);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('files', f));
    fd.append('category', category === 'All' ? 'Resort' : category);
    try {
      await adminUploadWithProgress('/media/upload', fd, setProgress);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-2 sm:p-4 bg-[#101E19]/75 backdrop-blur-sm">
      <div className="w-full max-w-5xl max-h-[92dvh] flex flex-col bg-[#F5F1E8] border border-[#C6A66A]/45 shadow-2xl">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#101E19] text-[#F5F1E8] border-b border-[#C6A66A]/30">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">Media Library</p>
            <h2 className="font-editorial text-xl sm:text-2xl truncate">Select or Upload Photograph</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] text-[#D9D0BD] hover:text-[#C6A66A] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-[#292A25]/10 flex flex-wrap items-center gap-3 bg-white">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-[#292A25]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search titles, alt text…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void load()}
              className="w-full pl-9 pr-3 py-2 border border-[#292A25]/20 text-sm bg-[#F5F1E8]/50 focus:outline-none focus:border-[#C6A66A]"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-[#292A25]/20 text-sm bg-white focus:outline-none focus:border-[#C6A66A]"
          >
            <option value="All">All Categories</option>
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void load()}
            className="px-3 py-2 text-xs uppercase tracking-[0.14em] border border-[#172B22]/30 text-[#172B22] hover:bg-[#172B22]/5 cursor-pointer"
          >
            Search
          </button>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#172B22] text-[#F5F1E8] text-xs uppercase tracking-[0.16em] hover:bg-[#101E19] cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#C6A66A]" />
            <span>{uploading ? `Uploading ${progress}%` : 'Upload New'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="hidden"
              onChange={(e) => void handleUpload(e.target.files)}
            />
          </label>
        </div>

        {error && <p className="px-6 py-2 bg-red-50 text-red-700 text-xs">{error}</p>}

        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6">
          {loading ? (
            <p className="text-sm text-[#292A25]/60">Loading photographs…</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-[#292A25]/60">No photographs match your filter.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group text-left bg-white border border-[#292A25]/12 hover:border-[#C6A66A] transition-all overflow-hidden cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-[#101E19]/10 overflow-hidden relative">
                    <img
                      src={item.thumb_url || item.webp_url || item.url}
                      alt={item.alt_text || item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2 right-2 w-6 h-6 bg-[#101E19]/80 text-[#C6A66A] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-[#101E19] truncate">{item.title}</p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#344536]/80 mt-0.5">{item.category}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
