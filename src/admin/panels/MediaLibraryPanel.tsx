import { useEffect, useState } from 'react';
import { AlertTriangle, Save, Search, Trash2, Upload } from 'lucide-react';
import { adminFetch, adminUploadWithProgress, formatBytes, MEDIA_CATEGORIES } from '../adminApi';

interface MediaRow {
  id: string;
  filename: string;
  url: string;
  webp_url?: string | null;
  thumb_url?: string | null;
  size_bytes: number;
  title: string;
  alt_text: string;
  description: string;
  category: string;
  source: string;
  created_at: string;
}

interface MediaLibraryPanelProps {
  onStatusMessage: (msg: string) => void;
}

export function MediaLibraryPanel({ onStatusMessage }: MediaLibraryPanelProps) {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [category, setCategory] = useState('All');
  const [uploadCat, setUploadCat] = useState<string>('Resort');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<MediaRow | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [refs, setRefs] = useState<string[]>([]);

  const load = async () => {
    try {
      const qs = new URLSearchParams();
      if (category !== 'All') qs.set('category', category);
      if (search.trim()) qs.set('q', search.trim());
      const res = await adminFetch<{ media: MediaRow[] }>(`/media?${qs.toString()}`);
      setItems(res.media);
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to load media library.');
    }
  };

  useEffect(() => {
    void load();
  }, [category]);

  useEffect(() => {
    if (!selected) {
      setRefs([]);
      return;
    }
    adminFetch<{ references: string[] }>(`/media/${selected.id}/references`)
      .then((r) => setRefs(r.references))
      .catch(() => setRefs([]));
  }, [selected?.id]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setProgress(0);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('files', f));
    fd.append('category', uploadCat);
    try {
      const res = await adminUploadWithProgress<{ uploaded: unknown[] }>('/media/upload', fd, setProgress);
      onStatusMessage(`Uploaded ${res.uploaded.length} image(s) and generated optimized WebP variants.`);
      await load();
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleSaveMeta = async () => {
    if (!selected) return;
    try {
      await adminFetch(`/media/${selected.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: selected.title,
          altText: selected.alt_text,
          description: selected.description,
          category: selected.category,
        }),
      });
      onStatusMessage('Media metadata saved.');
      await load();
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to save media metadata.');
    }
  };

  const handleDelete = async (item: MediaRow) => {
    const warning = refs.length > 0
      ? `This image is referenced in ${refs.length} place(s):\n- ${refs.slice(0, 5).join('\n- ')}\n\nDelete anyway?`
      : `Delete "${item.title}" permanently?`;
    if (!window.confirm(warning)) return;
    try {
      await adminFetch(`/media/${item.id}${refs.length > 0 ? '?force=true' : ''}`, { method: 'DELETE' });
      setSelected(null);
      onStatusMessage('Image deleted.');
      await load();
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to delete image.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#292A25]/12 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#292A25]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search images by title, alt text…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void load()}
              className="w-full pl-9 pr-3 py-2 border border-[#292A25]/20 text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-[#292A25]/20 text-sm bg-white"
          >
            <option value="All">All Categories</option>
            {MEDIA_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="button" onClick={() => void load()} className="px-3 py-2 border border-[#172B22]/30 text-xs uppercase tracking-[0.14em] cursor-pointer">
            Filter
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Upload category"
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            className="px-2.5 py-2 border border-[#292A25]/20 text-xs bg-white"
          >
            {MEDIA_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#101E19] text-[#C6A66A] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#172B22] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? `Uploading ${progress}%` : 'Upload Photos'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="hidden"
              onChange={(e) => void handleUpload(e.target.files)}
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`${selected ? 'lg:col-span-8' : 'lg:col-span-12'} grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4`}>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className={`text-left bg-white border transition-colors overflow-hidden cursor-pointer ${
                selected?.id === item.id ? 'border-[#C6A66A] ring-1 ring-[#C6A66A]' : 'border-[#292A25]/12 hover:border-[#C6A66A]/60'
              }`}
            >
              <div className="aspect-[4/3] bg-[#101E19]/10 overflow-hidden">
                <img
                  src={item.thumb_url || item.webp_url || item.url}
                  alt={item.alt_text || item.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5">
                <p className="text-xs font-medium text-[#101E19] truncate">{item.title}</p>
                <p className="text-[10px] text-[#292A25]/55 mt-0.5">{item.category} · {formatBytes(item.size_bytes)}</p>
              </div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="lg:col-span-4 bg-white border border-[#292A25]/12 p-5 space-y-4 h-fit">
            <img src={selected.webp_url || selected.url} alt={selected.alt_text} className="w-full aspect-[4/3] object-cover border border-[#292A25]/10" />
            <div className="text-[11px] text-[#292A25]/60 space-y-0.5">
              <p><strong>File:</strong> {selected.filename}</p>
              <p><strong>Size:</strong> {formatBytes(selected.size_bytes)} · {selected.source === 'bundled' ? 'Bundled Resort Asset' : 'Uploaded'}</p>
              <p><strong>URL:</strong> <code className="break-all">{selected.url}</code></p>
            </div>

            {refs.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                <p className="font-semibold flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Used in {refs.length} place(s)
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                  {refs.slice(0, 5).map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
            )}

            <div className="space-y-2.5">
              <input
                type="text"
                value={selected.title}
                onChange={(e) => setSelected({ ...selected, title: e.target.value })}
                placeholder="Image title"
                className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
              />
              <input
                type="text"
                value={selected.alt_text}
                onChange={(e) => setSelected({ ...selected, alt_text: e.target.value })}
                placeholder="SEO Alt text"
                className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
              />
              <textarea
                rows={2}
                value={selected.description}
                onChange={(e) => setSelected({ ...selected, description: e.target.value })}
                placeholder="Description"
                className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
              />
              <select
                value={selected.category}
                onChange={(e) => setSelected({ ...selected, category: e.target.value })}
                className="w-full px-3 py-2 border border-[#292A25]/20 text-sm bg-white"
              >
                {MEDIA_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleSaveMeta()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#172B22] text-[#F5F1E8] text-xs uppercase tracking-[0.14em] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-[#C6A66A]" />
                Save
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(selected)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-red-300 text-red-700 text-xs hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
