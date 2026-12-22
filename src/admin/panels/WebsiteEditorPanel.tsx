import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  History,
  Image as ImageIcon,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { adminFetch } from '../adminApi';
import { MediaPickerModal } from '../components/MediaPickerModal';

interface PageListItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  updated_at: string;
}

interface SectionData {
  heading?: string;
  body?: string;
  ctaLabel?: string;
  ctaLink?: string;
  imageUrl?: string;
  videoUrl?: string;
  caption?: string;
  backgroundColor?: string;
  textColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  spacing?: 'compact' | 'comfortable' | 'spacious';
  layout?: 'full-bleed' | 'split' | 'centered' | 'gallery-grid';
}

interface PageSection {
  id: string;
  pageId: string;
  sectionKey: string;
  sectionType: string;
  label: string;
  sortOrder: number;
  visible: boolean;
  draftData: SectionData;
}

interface RevisionItem {
  id: string;
  label: string;
  action: string;
  created_by: string;
  created_at: string;
}

interface WebsiteEditorPanelProps {
  initialPageId?: string;
  onStatusMessage: (msg: string) => void;
}

export function WebsiteEditorPanel({ initialPageId, onStatusMessage }: WebsiteEditorPanelProps) {
  const [pages, setPages] = useState<PageListItem[]>([]);
  const [selectedPageId, setSelectedPageId] = useState(initialPageId || 'page-home');
  const [pageTitle, setPageTitle] = useState('');
  const [pageSlug, setPageSlug] = useState('/');
  const [pageStatus, setPageStatus] = useState('published');
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [sections, setSections] = useState<PageSection[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [showRevisions, setShowRevisions] = useState(false);

  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  useEffect(() => {
    adminFetch<{ pages: PageListItem[] }>('/pages')
      .then((res) => setPages(res.pages))
      .catch(() => onStatusMessage('Unable to load pages list.'));
  }, []);

  useEffect(() => {
    if (initialPageId) setSelectedPageId(initialPageId);
  }, [initialPageId]);

  const loadPage = async (id: string) => {
    try {
      const res = await adminFetch<{
        page: { id: string; slug: string; title: string; status: string; publishedAt: string | null };
        sections: PageSection[];
        revisions: RevisionItem[];
      }>(`/pages/${id}`);
      setPageTitle(res.page.title);
      setPageSlug(res.page.slug);
      setPageStatus(res.page.status);
      setPublishedAt(res.page.publishedAt);
      setSections(res.sections);
      setRevisions(res.revisions);
      setSelectedSectionId(res.sections[0]?.id ?? null);
      setDirty(false);
      setPreviewKey((k) => k + 1);
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Unable to load page.');
    }
  };

  useEffect(() => {
    if (selectedPageId) {
      void loadPage(selectedPageId);
    }
  }, [selectedPageId]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const activeSection = sections.find((s) => s.id === selectedSectionId) ?? null;

  const updateLocalSection = (id: string, patch: Partial<PageSection>, dataPatch?: Partial<SectionData>) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, ...patch, draftData: dataPatch ? { ...s.draftData, ...dataPatch } : s.draftData }
          : s
      )
    );
    setDirty(true);
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      for (const s of sections) {
        await adminFetch(`/sections/${s.id}`, {
          method: 'PUT',
          body: JSON.stringify({ label: s.label, visible: s.visible, draftData: s.draftData }),
        });
      }
      await adminFetch(`/pages/${selectedPageId}/draft`, {
        method: 'PUT',
        body: JSON.stringify({ title: pageTitle }),
      });
      await loadPage(selectedPageId);
      onStatusMessage('Draft saved to database.');
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!window.confirm(`Publish all changes on "${pageTitle}" to the live public website?`)) return;
    setSaving(true);
    try {
      for (const s of sections) {
        await adminFetch(`/sections/${s.id}`, {
          method: 'PUT',
          body: JSON.stringify({ label: s.label, visible: s.visible, draftData: s.draftData }),
        });
      }
      await adminFetch(`/pages/${selectedPageId}/draft`, {
        method: 'PUT',
        body: JSON.stringify({ title: pageTitle }),
      });
      await adminFetch(`/pages/${selectedPageId}/publish`, { method: 'POST' });
      await loadPage(selectedPageId);
      onStatusMessage(`"${pageTitle}" published live!`);
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleRevert = async () => {
    if (!window.confirm('Discard all unpublished draft edits on this page?')) return;
    try {
      await adminFetch(`/pages/${selectedPageId}/revert`, { method: 'POST' });
      await loadPage(selectedPageId);
      onStatusMessage('Reverted to last published version.');
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to revert page.');
    }
  };

  const handleAddSection = async () => {
    const label = window.prompt('Section label (e.g. "Seasonal Retreat Note"):', 'New Editorial Section');
    if (!label) return;
    try {
      const res = await adminFetch<PageSection>(`/pages/${selectedPageId}/sections`, {
        method: 'POST',
        body: JSON.stringify({ label, sectionType: 'editorial' }),
      });
      setSections((prev) => [...prev, res]);
      setSelectedSectionId(res.id);
      setDirty(false);
      onStatusMessage(`Added section "${label}".`);
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to add section.');
    }
  };

  const handleDeleteSection = async (sec: PageSection) => {
    if (!window.confirm(`Delete section "${sec.label}"? This removes it from the page draft.`)) return;
    try {
      await adminFetch(`/sections/${sec.id}`, { method: 'DELETE' });
      const next = sections.filter((s) => s.id !== sec.id);
      setSections(next);
      setSelectedSectionId(next[0]?.id ?? null);
      onStatusMessage(`Deleted "${sec.label}".`);
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to delete section.');
    }
  };

  const handleMoveSection = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const prev = sections;
    const next = [...sections];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setSections(next);
    try {
      await adminFetch(`/pages/${selectedPageId}/sections/reorder`, {
        method: 'POST',
        body: JSON.stringify({ orderedIds: next.map((s) => s.id) }),
      });
      onStatusMessage('Section order updated.');
    } catch (err) {
      setSections(prev);
      onStatusMessage(err instanceof Error ? err.message : 'Failed to reorder sections.');
    }
  };

  const handleRestoreRevision = async (revId: string) => {
    if (!window.confirm('Restore this revision into the current page draft?')) return;
    try {
      await adminFetch(`/revisions/${revId}/restore`, { method: 'POST' });
      await loadPage(selectedPageId);
      setShowRevisions(false);
      onStatusMessage('Revision restored into draft.');
    } catch (err) {
      onStatusMessage(err instanceof Error ? err.message : 'Failed to restore revision.');
    }
  };

  const previewWidthClass =
    viewport === 'mobile' ? 'w-full max-w-[390px]' : viewport === 'tablet' ? 'w-full max-w-[820px]' : 'w-full';

  return (
    <div className="space-y-4">
      {/* Editor Toolbar */}
      <div className="bg-white border border-[#292A25]/12 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto min-w-0">
          <select
            aria-label="Select page to edit"
            value={selectedPageId}
            onChange={(e) => {
              if (dirty && !window.confirm('You have unsaved changes. Switch page anyway?')) return;
              setSelectedPageId(e.target.value);
            }}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 border border-[#292A25]/20 bg-[#F5F1E8]/60 text-sm font-medium text-[#101E19] focus:outline-none focus:border-[#C6A66A]"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.category} — {p.title} ({p.status})
              </option>
            ))}
          </select>
          <span
            className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
              dirty
                ? 'bg-amber-100 text-amber-900'
                : pageStatus === 'published'
                ? 'bg-[#172B22]/10 text-[#172B22]'
                : 'bg-[#C6A66A]/20 text-[#7d5e24]'
            }`}
          >
            {dirty ? 'Unsaved edits' : pageStatus}
          </span>
          {publishedAt && (
            <span className="text-[11px] text-[#292A25]/55 hidden sm:inline">
              Published {new Date(publishedAt).toLocaleString('en-IN')}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRevisions((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#292A25]/20 text-xs hover:border-[#C6A66A] cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>History ({revisions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => void handleRevert()}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#292A25]/20 text-xs hover:border-red-400 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Revert</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveDraft()}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#172B22] text-[#172B22] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#172B22]/5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handlePublish()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#101E19] text-[#C6A66A] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#172B22] cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {showRevisions && (
        <div className="bg-white border border-[#C6A66A]/40 p-4">
          <h4 className="text-xs uppercase tracking-[0.18em] text-[#344536] mb-3">Version History</h4>
          {revisions.length === 0 ? (
            <p className="text-xs text-[#292A25]/60">No saved revisions yet for this page.</p>
          ) : (
            <div className="divide-y divide-[#292A25]/10 max-h-48 overflow-y-auto">
              {revisions.map((r) => (
                <div key={r.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-medium text-[#101E19]">{r.label}</p>
                    <p className="text-[#292A25]/55">
                      {r.created_by} · {new Date(r.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRestoreRevision(r.id)}
                    className="px-2.5 py-1 border border-[#172B22]/30 text-[#172B22] hover:bg-[#172B22] hover:text-[#F5F1E8] cursor-pointer"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile & Tablet Edit / Preview Toggle */}
      <div className="grid grid-cols-2 border border-[#292A25]/15 bg-white xl:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={`py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer ${
            mobileTab === 'edit' ? 'bg-[#101E19] text-[#C6A66A]' : 'text-[#292A25]'
          }`}
        >
          Edit Sections
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer ${
            mobileTab === 'preview' ? 'bg-[#101E19] text-[#C6A66A]' : 'text-[#292A25]'
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* Main Split Editor + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Sections & Inspector */}
        <div className={`xl:col-span-5 space-y-4 min-w-0 ${mobileTab === 'preview' ? 'hidden xl:block' : 'block'}`}>
          <div className="bg-white border border-[#292A25]/12 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs uppercase tracking-[0.18em] text-[#344536]">Page Sections</h3>
              <button
                type="button"
                onClick={() => void handleAddSection()}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#172B22] text-[#F5F1E8] text-[10px] uppercase tracking-[0.14em] cursor-pointer"
              >
                <Plus className="w-3 h-3 text-[#C6A66A]" />
                Add Section
              </button>
            </div>
            <div className="space-y-1.5">
              {sections.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedSectionId(s.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 border text-xs cursor-pointer transition-colors ${
                    selectedSectionId === s.id
                      ? 'border-[#C6A66A] bg-[#101E19] text-[#F5F1E8]'
                      : 'border-[#292A25]/12 bg-[#F5F1E8]/50 text-[#101E19] hover:border-[#C6A66A]/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{s.label}</p>
                    <p className={`text-[10px] uppercase ${selectedSectionId === s.id ? 'text-[#C6A66A]' : 'text-[#292A25]/50'}`}>
                      {s.sectionType}
                    </p>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => void handleMoveSection(idx, -1)} aria-label="Move up" className="p-1 hover:text-[#C6A66A] cursor-pointer">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => void handleMoveSection(idx, 1)} aria-label="Move down" className="p-1 hover:text-[#C6A66A] cursor-pointer">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateLocalSection(s.id, { visible: !s.visible })}
                      aria-label={s.visible ? 'Hide section' : 'Show section'}
                      className="p-1 hover:text-[#C6A66A] cursor-pointer"
                    >
                      {s.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 opacity-60" />}
                    </button>
                    <button type="button" onClick={() => void handleDeleteSection(s)} aria-label="Delete section" className="p-1 hover:text-red-400 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {activeSection && (
            <div className="bg-white border border-[#292A25]/12 p-5 space-y-4">
              <h3 className="font-editorial text-2xl text-[#101E19] border-b border-[#292A25]/10 pb-2">
                Edit: {activeSection.label}
              </h3>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">Section Label</label>
                <input
                  type="text"
                  value={activeSection.label}
                  onChange={(e) => updateLocalSection(activeSection.id, { label: e.target.value })}
                  className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">Heading</label>
                <input
                  type="text"
                  value={activeSection.draftData.heading || ''}
                  onChange={(e) => updateLocalSection(activeSection.id, {}, { heading: e.target.value })}
                  className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">Body Text / Description</label>
                <textarea
                  rows={3}
                  value={activeSection.draftData.body || ''}
                  onChange={(e) => updateLocalSection(activeSection.id, {}, { body: e.target.value })}
                  className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">CTA Label</label>
                  <input
                    type="text"
                    value={activeSection.draftData.ctaLabel || ''}
                    onChange={(e) => updateLocalSection(activeSection.id, {}, { ctaLabel: e.target.value })}
                    className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">CTA Destination</label>
                  <input
                    type="text"
                    value={activeSection.draftData.ctaLink || ''}
                    onChange={(e) => updateLocalSection(activeSection.id, {}, { ctaLink: e.target.value })}
                    className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">Section Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={activeSection.draftData.imageUrl || ''}
                    onChange={(e) => updateLocalSection(activeSection.id, {}, { imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 border border-[#292A25]/20 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#172B22] text-[#F5F1E8] text-xs cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#C6A66A]" />
                    <span>Pick</span>
                  </button>
                </div>
                {activeSection.draftData.imageUrl && (
                  <img
                    src={activeSection.draftData.imageUrl}
                    alt="Section preview"
                    className="h-28 w-full object-cover border border-[#292A25]/15 mt-2"
                  />
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">Image Caption</label>
                <input
                  type="text"
                  value={activeSection.draftData.caption || ''}
                  onChange={(e) => updateLocalSection(activeSection.id, {}, { caption: e.target.value })}
                  className="w-full px-3 py-2 border border-[#292A25]/20 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#344536]">Background Video URL (Optional)</label>
                <input
                  type="text"
                  placeholder="/uploads/videos/..."
                  value={activeSection.draftData.videoUrl || ''}
                  onChange={(e) => updateLocalSection(activeSection.id, {}, { videoUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-[#292A25]/20 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-[0.12em] text-[#344536]">Alignment</label>
                  <select
                    value={activeSection.draftData.textAlign || 'left'}
                    onChange={(e) => updateLocalSection(activeSection.id, {}, { textAlign: e.target.value as SectionData['textAlign'] })}
                    className="w-full px-2 py-2 border border-[#292A25]/20 text-xs"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-[0.12em] text-[#344536]">Spacing</label>
                  <select
                    value={activeSection.draftData.spacing || 'comfortable'}
                    onChange={(e) => updateLocalSection(activeSection.id, {}, { spacing: e.target.value as SectionData['spacing'] })}
                    className="w-full px-2 py-2 border border-[#292A25]/20 text-xs"
                  >
                    <option value="compact">Compact</option>
                    <option value="comfortable">Comfortable</option>
                    <option value="spacious">Spacious</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-[0.12em] text-[#344536]">Bg Colour</label>
                  <input
                    type="color"
                    value={activeSection.draftData.backgroundColor || '#F5F1E8'}
                    onChange={(e) => updateLocalSection(activeSection.id, {}, { backgroundColor: e.target.value })}
                    className="w-full h-[34px] border border-[#292A25]/20 p-0.5 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Website Preview Frame */}
        <div className={`xl:col-span-7 bg-white border border-[#292A25]/12 flex flex-col min-w-0 ${mobileTab === 'edit' ? 'hidden xl:flex' : 'flex'}`}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#292A25]/10 bg-[#F5F1E8]/60 gap-2">
            <div className="text-xs text-[#292A25]/70 truncate">
              Live Preview: <strong className="text-[#101E19]">{pageSlug}</strong>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {([
                ['desktop', Monitor],
                ['tablet', Tablet],
                ['mobile', Smartphone],
              ] as const).map(([mode, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewport(mode)}
                  aria-label={`${mode} preview`}
                  className={`p-1.5 min-w-[32px] min-h-[32px] inline-flex items-center justify-center cursor-pointer ${
                    viewport === mode ? 'bg-[#101E19] text-[#C6A66A]' : 'text-[#292A25]/60 hover:text-[#101E19]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
          <div className="bg-[#e8e3d9] p-2 sm:p-3 flex justify-center overflow-x-auto min-h-[500px] sm:min-h-[620px]">
            <iframe
              key={`${pageSlug}-${previewKey}`}
              title="Live website preview"
              src={pageSlug}
              className={`${previewWidthClass} h-[500px] sm:h-[620px] bg-white border border-[#292A25]/15 shadow-lg transition-all duration-300`}
            />
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => {
          if (activeSection) {
            updateLocalSection(activeSection.id, {}, { imageUrl: media.url, caption: media.title });
          }
        }}
      />
    </div>
  );
}
