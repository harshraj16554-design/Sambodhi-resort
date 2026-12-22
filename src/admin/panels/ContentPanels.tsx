import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FileEdit,
  Film,
  Image as ImageIcon,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminFetch, adminUploadWithProgress, formatBytes, GALLERY_CATEGORIES } from '../adminApi';
import { MediaPickerModal } from '../components/MediaPickerModal';

function getErrMsg(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

// ---------------------------------------------------------------------------
// 1. PAGES PANEL
// ---------------------------------------------------------------------------
export function PagesPanel({
  filterCategory,
  onEditPage,
  onStatusMessage,
}: {
  filterCategory?: string;
  onEditPage: (pageId: string) => void;
  onStatusMessage?: (msg: string) => void;
}) {
  const [pages, setPages] = useState<Array<{ id: string; slug: string; title: string; category: string; status: string; section_count: number; updated_at: string }>>([]);
  const [cat, setCat] = useState(filterCategory || 'All');

  useEffect(() => {
    setCat(filterCategory || 'All');
  }, [filterCategory]);

  useEffect(() => {
    adminFetch<{ pages: typeof pages }>('/pages')
      .then((r) => setPages(r.pages))
      .catch((err) => onStatusMessage?.(getErrMsg(err, 'Failed to load pages list.')));
  }, []);

  const categories = ['All', ...Array.from(new Set(pages.map((p) => p.category)))];
  const visible = cat === 'All' ? pages : pages.filter((p) => p.category === cat);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] border cursor-pointer ${
              cat === c ? 'bg-[#101E19] text-[#C6A66A] border-[#101E19]' : 'bg-white text-[#292A25] border-[#292A25]/15 hover:border-[#C6A66A]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#292A25]/12 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] text-[#344536]">
            <tr>
              <th className="px-4 py-3">Page</th>
              <th className="px-4 py-3">Route</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Sections</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#292A25]/10">
            {visible.map((p) => (
              <tr key={p.id} className="hover:bg-[#F5F1E8]/40">
                <td className="px-4 py-3 font-medium text-[#101E19]">{p.title}</td>
                <td className="px-4 py-3 text-xs text-[#292A25]/70 font-mono">{p.slug}</td>
                <td className="px-4 py-3 text-xs">{p.category}</td>
                <td className="px-4 py-3 text-xs">{p.section_count}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${p.status === 'published' ? 'bg-[#172B22]/10 text-[#172B22]' : 'bg-amber-100 text-amber-900'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onEditPage(p.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#172B22] text-[#F5F1E8] text-xs hover:bg-[#101E19] cursor-pointer"
                  >
                    <FileEdit className="w-3.5 h-3.5 text-[#C6A66A]" />
                    Edit Visually
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. ACCOMMODATION PANEL
// ---------------------------------------------------------------------------
interface AccItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  short_description: string;
  overview: string;
  starting_rate: string;
  rate_note: string;
  occupancy: string;
  architecture_note: string;
  features: string[];
  amenities: string[];
  image_url: string;
  video_url: string;
  gallery: string[];
  featured: boolean;
  published: boolean;
}

export function AccommodationPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [items, setItems] = useState<AccItem[]>([]);
  const [editing, setEditing] = useState<AccItem | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    try {
      const r = await adminFetch<{ items: AccItem[] }>('/accommodation');
      setItems(r.items);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load accommodation list.'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async () => {
    if (!editing) return;
    try {
      await adminFetch(`/accommodation/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editing.name,
          tagline: editing.tagline,
          shortDescription: editing.short_description,
          overview: editing.overview,
          startingRate: editing.starting_rate,
          rateNote: editing.rate_note,
          occupancy: editing.occupancy,
          architectureNote: editing.architecture_note,
          features: editing.features,
          amenities: editing.amenities,
          imageUrl: editing.image_url,
          videoUrl: editing.video_url,
          gallery: editing.gallery,
          featured: editing.featured,
          published: editing.published,
        }),
      });
      onStatusMessage(`Saved "${editing.name}".`);
      setEditing(null);
      await load();
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to save accommodation.'));
    }
  };

  const handleAdd = async () => {
    const name = window.prompt('New accommodation name:');
    if (!name) return;
    try {
      await adminFetch('/accommodation', { method: 'POST', body: JSON.stringify({ name, startingRate: 'Price on request' }) });
      onStatusMessage(`Created "${name}".`);
      await load();
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to create accommodation.'));
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const prev = items;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setItems(next);
    try {
      await adminFetch('/accommodation/reorder', { method: 'POST', body: JSON.stringify({ orderedIds: next.map((i) => i.id) }) });
    } catch (err) {
      setItems(prev);
      onStatusMessage(getErrMsg(err, 'Failed to reorder accommodation items.'));
    }
  };

  const handleDelete = async (item: AccItem) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await adminFetch(`/accommodation/${item.id}`, { method: 'DELETE' });
      setEditing(null);
      await load();
      onStatusMessage(`Deleted "${item.name}".`);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to delete accommodation.'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs text-[#292A25]/70">Manage official cottages, suites, tariffs, galleries, and published visibility.</p>
        <button type="button" onClick={() => void handleAdd()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.16em] cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2.5">
          {items.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => setEditing(item)}
              className={`p-3 bg-white border flex items-center gap-3 cursor-pointer ${editing?.id === item.id ? 'border-[#C6A66A] bg-[#101E19]/5' : 'border-[#292A25]/12'}`}
            >
              <img src={item.image_url} alt={item.name} className="w-16 h-12 object-cover border border-[#292A25]/10 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#101E19] truncate">{item.name}</p>
                <p className="text-xs text-[#292A25]/60">{item.starting_rate || 'Unset'} · {item.published ? 'Published' : 'Draft'}</p>
              </div>
              <div className="flex flex-col gap-0.5" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => void handleMove(idx, -1)} className="p-0.5 hover:text-[#C6A66A] cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => void handleMove(idx, 1)} className="p-0.5 hover:text-[#C6A66A] cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          {editing ? (
            <div className="bg-white border border-[#292A25]/12 p-5 space-y-3">
              <h3 className="font-editorial text-2xl text-[#101E19]">{editing.name}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Name" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
                <input value={editing.starting_rate} onChange={(e) => setEditing({ ...editing, starting_rate: e.target.value })} placeholder="Price / label (e.g. Price on request)" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
                <input value={editing.occupancy} onChange={(e) => setEditing({ ...editing, occupancy: e.target.value })} placeholder="Occupancy" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
                <input value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} placeholder="Tagline" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
              </div>
              <textarea rows={2} value={editing.short_description} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} placeholder="Short description" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
              <textarea rows={3} value={editing.overview} onChange={(e) => setEditing({ ...editing, overview: e.target.value })} placeholder="Full overview" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
              <textarea rows={2} value={editing.features.join('\n')} onChange={(e) => setEditing({ ...editing, features: e.target.value.split('\n').filter(Boolean) })} placeholder="Features (one per line)" className="w-full px-3 py-2 border border-[#292A25]/20 text-xs" />
              <textarea rows={2} value={editing.amenities.join('\n')} onChange={(e) => setEditing({ ...editing, amenities: e.target.value.split('\n').filter(Boolean) })} placeholder="Verified amenities (one per line)" className="w-full px-3 py-2 border border-[#292A25]/20 text-xs" />
              <div className="flex gap-2">
                <input value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="Primary image URL" className="flex-1 px-3 py-2 border border-[#292A25]/20 text-xs" />
                <button type="button" onClick={() => setPickerOpen(true)} className="px-3 py-2 bg-[#172B22] text-[#F5F1E8] text-xs cursor-pointer">Pick Image</button>
              </div>
              <input value={editing.video_url} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} placeholder="Optional room video URL" className="w-full px-3 py-2 border border-[#292A25]/20 text-xs" />
              <div className="flex items-center gap-6 text-xs">
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /> Featured</label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} /> Published</label>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => void handleSave()} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer">
                  <Save className="w-3.5 h-3.5" /> Save Changes
                </button>
                <button type="button" onClick={() => void handleDelete(editing)} className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-red-300 text-red-700 text-xs cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#292A25]/12 p-10 text-center text-sm text-[#292A25]/60">
              Select an accommodation category on the left to edit.
            </div>
          )}
        </div>
      </div>

      <MediaPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} defaultCategory="Accommodation" onSelect={(m) => editing && setEditing({ ...editing, image_url: m.url })} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. DINING PANEL (STRICTLY SEPARATE RESTAURANT & BIT & BITS CAFÉ)
// ---------------------------------------------------------------------------
export function DiningPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [venue, setVenue] = useState<'restaurant' | 'cafe'>('restaurant');
  const [categories, setCategories] = useState<Array<{ id: string; venue: string; slug: string; label: string; editorial_note: string; sort_order: number; visible: number }>>([]);
  const [items, setItems] = useState<Array<{ id: string; venue: string; category_id: string; name: string; description: string; price: string | null; dietary: string; available: number; is_signature: number; image_url: string; image_alt: string }>>([]);
  const [editingItem, setEditingItem] = useState<(typeof items)[number] | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    try {
      const r = await adminFetch<{ categories: typeof categories; items: typeof items }>('/dining');
      setCategories(r.categories);
      setItems(r.items);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load dining menu.'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const venueCats = categories.filter((c) => c.venue === venue);
  const venueItems = items.filter((i) => i.venue === venue);

  const handleAddCategory = async () => {
    const label = window.prompt(`New ${venue === 'cafe' ? 'Bit & Bits Café' : 'Restaurant'} menu category:`);
    if (!label) return;
    try {
      await adminFetch('/dining/categories', { method: 'POST', body: JSON.stringify({ venue, label }) });
      onStatusMessage(`Added category "${label}".`);
      await load();
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to add category.'));
    }
  };

  const handleAddDish = async () => {
    if (venueCats.length === 0) {
      onStatusMessage('Create a menu category first.');
      return;
    }
    const name = window.prompt('Dish or beverage name:');
    if (!name) return;
    try {
      await adminFetch('/dining/items', {
        method: 'POST',
        body: JSON.stringify({ venue, categoryId: venueCats[0].id, name, dietary: 'veg' }),
      });
      onStatusMessage(`Added "${name}".`);
      await load();
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to add menu item.'));
    }
  };

  const handleSaveItem = async () => {
    if (!editingItem) return;
    try {
      await adminFetch(`/dining/items/${editingItem.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          categoryId: editingItem.category_id,
          name: editingItem.name,
          description: editingItem.description,
          price: editingItem.price,
          dietary: editingItem.dietary,
          available: Boolean(editingItem.available),
          isSignature: Boolean(editingItem.is_signature),
          imageUrl: editingItem.image_url,
          imageAlt: editingItem.image_alt,
        }),
      });
      setEditingItem(null);
      onStatusMessage('Menu item updated.');
      await load();
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to update menu item.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex border border-[#292A25]/20 bg-white">
          <button
            type="button"
            onClick={() => { setVenue('restaurant'); setEditingItem(null); }}
            className={`px-5 py-2.5 text-xs uppercase tracking-[0.16em] cursor-pointer ${venue === 'restaurant' ? 'bg-[#101E19] text-[#C6A66A]' : 'text-[#292A25]'}`}
          >
            The Restaurant
          </button>
          <button
            type="button"
            onClick={() => { setVenue('cafe'); setEditingItem(null); }}
            className={`px-5 py-2.5 text-xs uppercase tracking-[0.16em] cursor-pointer ${venue === 'cafe' ? 'bg-[#101E19] text-[#C6A66A]' : 'text-[#292A25]'}`}
          >
            Bit &amp; Bits Café
          </button>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void handleAddCategory()} className="px-3 py-2 border border-[#172B22] text-[#172B22] text-xs uppercase tracking-[0.14em] cursor-pointer">+ Category</button>
          <button type="button" onClick={() => void handleAddDish()} className="px-4 py-2 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer">+ Add Item</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          {venueCats.map((cat) => (
            <div key={cat.id} className="bg-white border border-[#292A25]/12 p-4">
              <div className="flex items-center justify-between mb-3 border-b border-[#292A25]/10 pb-2">
                <div>
                  <h4 className="font-editorial text-xl text-[#101E19]">{cat.label}</h4>
                  <p className="text-xs text-[#292A25]/60">{cat.editorial_note}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete category "${cat.label}" and its dishes?`)) return;
                    try {
                      await adminFetch(`/dining/categories/${cat.id}`, { method: 'DELETE' });
                      onStatusMessage(`Deleted category "${cat.label}".`);
                      await load();
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to delete category.'));
                    }
                  }}
                  className="text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="space-y-2">
                {venueItems.filter((i) => i.category_id === cat.id).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEditingItem(item)}
                    className="w-full text-left p-2.5 border border-[#292A25]/10 hover:border-[#C6A66A] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#101E19] truncate">{item.name}</p>
                      <p className="text-xs text-[#292A25]/60 truncate">{item.dietary} · {item.price ? `₹${item.price}` : 'Price unset'} · {item.available ? 'Available' : 'Hidden'}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#C6A66A]">Edit</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5">
          {editingItem ? (
            <div className="bg-white border border-[#292A25]/12 p-5 space-y-3">
              <h4 className="font-editorial text-2xl text-[#101E19]">Edit Menu Item</h4>
              <input value={editingItem.name} onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })} placeholder="Item name" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
              <select value={editingItem.category_id} onChange={(e) => setEditingItem({ ...editingItem, category_id: e.target.value })} className="w-full px-3 py-2 border border-[#292A25]/20 text-sm bg-white">
                {venueCats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
              <textarea rows={3} value={editingItem.description} onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })} placeholder="Description" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input value={editingItem.price ?? ''} onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })} placeholder="Price (leave blank if unset)" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
                <select value={editingItem.dietary} onChange={(e) => setEditingItem({ ...editingItem, dietary: e.target.value })} className="px-3 py-2 border border-[#292A25]/20 text-sm bg-white">
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                  <option value="unspecified">Unspecified</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input value={editingItem.image_url} onChange={(e) => setEditingItem({ ...editingItem, image_url: e.target.value })} placeholder="Image URL" className="flex-1 px-3 py-2 border border-[#292A25]/20 text-xs" />
                <button type="button" onClick={() => setPickerOpen(true)} className="px-3 py-2 bg-[#172B22] text-[#F5F1E8] text-xs cursor-pointer">Pick</button>
              </div>
              <div className="flex gap-5 text-xs">
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={Boolean(editingItem.available)} onChange={(e) => setEditingItem({ ...editingItem, available: e.target.checked ? 1 : 0 })} /> Available</label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={Boolean(editingItem.is_signature)} onChange={(e) => setEditingItem({ ...editingItem, is_signature: e.target.checked ? 1 : 0 })} /> Signature</label>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => void handleSaveItem()} className="flex-1 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer">Save Item</button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete "${editingItem.name}"?`)) return;
                    try {
                      await adminFetch(`/dining/items/${editingItem.id}`, { method: 'DELETE' });
                      setEditingItem(null);
                      onStatusMessage(`Deleted "${editingItem.name}".`);
                      await load();
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to delete menu item.'));
                    }
                  }}
                  className="px-3 py-2.5 border border-red-300 text-red-700 text-xs cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#292A25]/12 p-8 text-center text-sm text-[#292A25]/60">
              Select a dish or beverage to edit details, pricing, dietary label, and photo.
            </div>
          )}
        </div>
      </div>

      <MediaPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} defaultCategory={venue === 'cafe' ? 'Bit & Bits Café' : 'Dining'} onSelect={(m) => editingItem && setEditingItem({ ...editingItem, image_url: m.url, image_alt: m.alt_text })} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. EVENTS PANEL
// ---------------------------------------------------------------------------
export function EventsPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [events, setEvents] = useState<Array<{ id: string; slug: string; title: string; subtitle: string; description: string; cta_label: string; cta_link: string; enquiry_heading: string; image_url: string; video_url: string; gallery: string[]; show_enquiry_form: boolean; published: boolean }>>([]);
  const [editing, setEditing] = useState<(typeof events)[number] | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    try {
      const r = await adminFetch<{ events: typeof events }>('/events');
      setEvents(r.events);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load events.'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async () => {
    if (!editing) return;
    try {
      await adminFetch(`/events/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editing.title,
          subtitle: editing.subtitle,
          description: editing.description,
          ctaLabel: editing.cta_label,
          ctaLink: editing.cta_link,
          enquiryHeading: editing.enquiry_heading,
          imageUrl: editing.image_url,
          videoUrl: editing.video_url,
          gallery: editing.gallery,
          showEnquiryForm: editing.show_enquiry_form,
          published: editing.published,
        }),
      });
      onStatusMessage(`Saved "${editing.title}".`);
      await load();
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to save event.'));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-5 space-y-2.5">
        {events.map((ev) => (
          <button
            key={ev.id}
            type="button"
            onClick={() => setEditing(ev)}
            className={`w-full text-left p-3 bg-white border flex items-center gap-3 cursor-pointer ${editing?.id === ev.id ? 'border-[#C6A66A]' : 'border-[#292A25]/12'}`}
          >
            <img src={ev.image_url} alt={ev.title} className="w-16 h-12 object-cover shrink-0" />
            <div>
              <p className="font-medium text-[#101E19] text-sm">{ev.title}</p>
              <p className="text-xs text-[#292A25]/60">{ev.subtitle}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="lg:col-span-7">
        {editing ? (
          <div className="bg-white border border-[#292A25]/12 p-5 space-y-3">
            <h3 className="font-editorial text-2xl text-[#101E19]">Edit {editing.title}</h3>
            <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Title" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
            <input value={editing.subtitle} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} placeholder="Subtitle" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
            <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Description" className="w-full px-3 py-2 border border-[#292A25]/20 text-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={editing.cta_label} onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })} placeholder="CTA Label" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
              <input value={editing.cta_link} onChange={(e) => setEditing({ ...editing, cta_link: e.target.value })} placeholder="CTA Link" className="px-3 py-2 border border-[#292A25]/20 text-sm" />
            </div>
            <div className="flex gap-2">
              <input value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="Cover image URL" className="flex-1 px-3 py-2 border border-[#292A25]/20 text-xs" />
              <button type="button" onClick={() => setPickerOpen(true)} className="px-3 py-2 bg-[#172B22] text-[#F5F1E8] text-xs cursor-pointer">Pick</button>
            </div>
            <input value={editing.video_url} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} placeholder="Event video URL (optional)" className="w-full px-3 py-2 border border-[#292A25]/20 text-xs" />
            <div className="flex gap-5 text-xs">
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editing.show_enquiry_form} onChange={(e) => setEditing({ ...editing, show_enquiry_form: e.target.checked })} /> Show enquiry form</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} /> Published</label>
            </div>
            <button type="button" onClick={() => void handleSave()} className="px-5 py-2.5 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.16em] cursor-pointer">Save Event</button>
          </div>
        ) : (
          <div className="bg-white border border-[#292A25]/12 p-8 text-center text-sm text-[#292A25]/60">Select an event category to edit.</div>
        )}
      </div>
      <MediaPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={(m) => editing && setEditing({ ...editing, image_url: m.url })} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. GALLERY PANEL
// ---------------------------------------------------------------------------
export function GalleryPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [cat, setCat] = useState<string>('Resort');
  const [items, setItems] = useState<Array<{ id: string; category: string; image_url: string; title: string; caption: string; alt_text: string; featured: number; visible: number }>>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    try {
      const r = await adminFetch<{ items: typeof items }>(`/gallery?category=${encodeURIComponent(cat)}`);
      setItems(r.items);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load gallery items.'));
    }
  };

  useEffect(() => {
    void load();
  }, [cat]);

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const prev = items;
    const next = [...items];
    const [m] = next.splice(idx, 1);
    next.splice(target, 0, m);
    setItems(next);
    try {
      await adminFetch('/gallery/reorder', { method: 'POST', body: JSON.stringify({ orderedIds: next.map((i) => i.id) }) });
    } catch (err) {
      setItems(prev);
      onStatusMessage(getErrMsg(err, 'Failed to reorder gallery items.'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border cursor-pointer ${cat === c ? 'bg-[#101E19] text-[#C6A66A] border-[#101E19]' : 'bg-white border-[#292A25]/15'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setPickerOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.14em] cursor-pointer">
          <ImageIcon className="w-3.5 h-3.5" /> Add from Media Library
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, idx) => (
          <div key={item.id} className="bg-white border border-[#292A25]/12 overflow-hidden">
            <img src={item.image_url} alt={item.alt_text || item.title} loading="lazy" className="w-full aspect-[4/3] object-cover" />
            <div className="p-3 space-y-2">
              <p className="text-xs font-semibold text-[#101E19] truncate">{item.title}</p>
              <p className="text-[11px] text-[#292A25]/60 truncate">{item.caption}</p>
              <div className="flex items-center justify-between pt-1 border-t border-[#292A25]/10">
                <div className="flex gap-1">
                  <button type="button" onClick={() => void move(idx, -1)} className="p-1 hover:text-[#C6A66A] cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => void move(idx, 1)} className="p-1 hover:text-[#C6A66A] cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await adminFetch(`/gallery/${item.id}`, { method: 'PUT', body: JSON.stringify({ ...item, imageUrl: item.image_url, altText: item.alt_text, featured: !item.featured }) });
                        await load();
                      } catch (err) {
                        onStatusMessage(getErrMsg(err, 'Failed to update featured flag.'));
                      }
                    }}
                    className={`p-1 cursor-pointer ${item.featured ? 'text-[#C6A66A]' : 'text-[#292A25]/40'}`}
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await adminFetch(`/gallery/${item.id}`, { method: 'PUT', body: JSON.stringify({ ...item, imageUrl: item.image_url, altText: item.alt_text, visible: !item.visible }) });
                        await load();
                      } catch (err) {
                        onStatusMessage(getErrMsg(err, 'Failed to update visibility.'));
                      }
                    }}
                    className="p-1 text-[#292A25]/60 cursor-pointer"
                  >
                    {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Remove "${item.title}" from ${cat} gallery?`)) return;
                    try {
                      await adminFetch(`/gallery/${item.id}`, { method: 'DELETE' });
                      await load();
                      onStatusMessage('Gallery item removed.');
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to remove gallery item.'));
                    }
                  }}
                  className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={async (m) => {
          try {
            await adminFetch('/gallery', {
              method: 'POST',
              body: JSON.stringify({ category: cat, mediaId: m.id, imageUrl: m.url, title: m.title, caption: `${cat} · Sambodhi Retreat`, altText: m.alt_text }),
            });
            onStatusMessage(`Added "${m.title}" to ${cat} gallery.`);
            await load();
          } catch (err) {
            onStatusMessage(getErrMsg(err, 'Failed to add gallery item.'));
          }
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. VIDEOS PANEL
// ---------------------------------------------------------------------------
export function VideosPanel({ onStatusMessage }: { onStatusMessage: (msg: string) => void }) {
  const [videos, setVideos] = useState<Array<{ id: string; title: string; description: string; category: string; video_url: string; poster_url: string; duration_label: string; size_bytes: number; featured: number; is_hero_bg: number; is_wedding_film: number; visible: number }>>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Resort');

  const load = async () => {
    try {
      const r = await adminFetch<{ videos: typeof videos }>('/videos');
      setVideos(r.videos);
    } catch (err) {
      onStatusMessage(getErrMsg(err, 'Failed to load videos.'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    setUploading(true);
    setProgress(0);
    const fd = new FormData();
    fd.append('video', files[0]);
    fd.append('title', newTitle || files[0].name.replace(/\.\w+$/, ''));
    fd.append('category', newCategory);
    try {
      await adminUploadWithProgress('/videos/upload', fd, setProgress);
      setNewTitle('');
      onStatusMessage('Video uploaded and poster frame extracted.');
      await load();
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#292A25]/12 p-5 flex flex-wrap items-center gap-3">
        <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Video title" className="flex-1 min-w-[180px] px-3 py-2 border border-[#292A25]/20 text-sm" />
        <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="px-3 py-2 border border-[#292A25]/20 text-sm bg-white">
          <option>Resort</option>
          <option>Weddings</option>
          <option>Accommodation</option>
          <option>Dining</option>
          <option>Events</option>
        </select>
        <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#101E19] text-[#C6A66A] text-xs uppercase tracking-[0.16em] cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? `Uploading ${progress}%` : 'Upload MP4 / WebM'}</span>
          <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => void handleUpload(e.target.files)} />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {videos.map((v) => (
          <div key={v.id} className="bg-white border border-[#292A25]/12 overflow-hidden">
            <video src={v.video_url} poster={v.poster_url || undefined} controls preload="none" className="w-full aspect-video bg-[#101E19]" />
            <div className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-editorial text-xl text-[#101E19]">{v.title}</h4>
                  <p className="text-xs text-[#292A25]/60">{v.category} · {v.duration_label || 'Video'} · {formatBytes(v.size_bytes)}</p>
                </div>
                <Film className="w-4 h-4 text-[#C6A66A] shrink-0" />
              </div>
              <div className="flex flex-wrap gap-3 text-xs pt-1">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(v.is_hero_bg)}
                    onChange={async (e) => {
                      try {
                        await adminFetch(`/videos/${v.id}`, { method: 'PUT', body: JSON.stringify({ ...v, posterUrl: v.poster_url, isHeroBg: e.target.checked, isWeddingFilm: Boolean(v.is_wedding_film), featured: Boolean(v.featured) }) });
                        await load();
                      } catch (err) {
                        onStatusMessage(getErrMsg(err, 'Failed to update video settings.'));
                      }
                    }}
                  />
                  Homepage Hero Video
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(v.is_wedding_film)}
                    onChange={async (e) => {
                      try {
                        await adminFetch(`/videos/${v.id}`, { method: 'PUT', body: JSON.stringify({ ...v, posterUrl: v.poster_url, isHeroBg: Boolean(v.is_hero_bg), isWeddingFilm: e.target.checked, featured: Boolean(v.featured) }) });
                        await load();
                      } catch (err) {
                        onStatusMessage(getErrMsg(err, 'Failed to update video settings.'));
                      }
                    }}
                  />
                  Wedding Film
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete video "${v.title}"?`)) return;
                    try {
                      await adminFetch(`/videos/${v.id}`, { method: 'DELETE' });
                      await load();
                      onStatusMessage('Video deleted.');
                    } catch (err) {
                      onStatusMessage(getErrMsg(err, 'Failed to delete video.'));
                    }
                  }}
                  className="ml-auto text-red-700 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
