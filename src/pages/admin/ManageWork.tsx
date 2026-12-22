import { useEffect, useMemo, useState } from 'react';
import { createWork, deleteWork, getAdminCategories, getWorks, updateWork } from '../../api/admin.api';
import { Plus, X } from 'lucide-react';

type Work = { id: string; name: string; categoryId: string; category: { id: string; name: string }; duration: string; date: string; shortDescription: string; imageUrl: string; videoUrl?: string | null };
type Category = { id: string; name: string };

const PAGE_SIZE = 20;
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pillClass = 'inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors';

export default function ManageWork() {
  const [works, setWorks] = useState<Work[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Work | null>(null);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [duration, setDuration] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [shortDescription, setShortDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const [workResponse, categoryResponse] = await Promise.all([getWorks(), getAdminCategories(1, 500)]);
      setWorks(workResponse.data.data || []);
      setCategories(categoryResponse.data.data.categories || []);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Could not load works');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const totalPages = Math.max(1, Math.ceil(works.length / PAGE_SIZE));
  const visibleWorks = useMemo(() => works.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [works, page]);
  const pageNumbers = (() => {
    const pages: (number | string)[] = [];
    const total = totalPages;
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      let start = page - 2;
      let end = page + 2;
      if (start < 1) { end += 1 - start; start = 1; }
      if (end > total) { start -= end - total; end = total; }
      start = Math.max(1, start);
      if (start > 1) { pages.push(1); if (start > 2) pages.push('...'); }
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < total) { if (end < total - 1) pages.push('...'); pages.push(total); }
    }
    return pages;
  })();

  const reset = () => {
    setOpen(false); setEditing(null); setName(''); setCategoryId(''); setDuration('');
    setDate(new Date().toISOString().slice(0, 10)); setShortDescription(''); setVideoUrl('');
    setImage(null); setVideo(null); setError(''); setSuccess('');
  };

  const edit = (work: Work) => {
    setEditing(work); setName(work.name); setCategoryId(work.categoryId); setDuration(work.duration);
    setDate(work.date?.slice(0, 10) || new Date().toISOString().slice(0, 10));
    setShortDescription(work.shortDescription || ''); setVideoUrl(work.videoUrl || '');
    setImage(null); setVideo(null); setOpen(true); setError(''); setSuccess('');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(''); setSuccess('');
    if (!editing && !image) { setError('Choose a thumbnail image'); return; }
    if (!video && !videoUrl.trim() && !editing?.videoUrl) { setError('Upload a video or enter a video link'); return; }
    const data = new FormData();
    data.append('name', name.trim()); data.append('categoryId', categoryId); data.append('duration', duration.trim());
    data.append('date', date); data.append('shortDescription', shortDescription.trim()); data.append('videoUrl', videoUrl.trim());
    if (image) data.append('workImage', image);
    if (video) data.append('workVideo', video);
    if (editing) data.append('currentImageUrl', editing.imageUrl);
    setSaving(true);
    try {
      if (editing) await updateWork(editing.id, data); else await createWork(data);
      const message = editing ? 'Work updated successfully' : 'Work created successfully';
      await refresh();
      reset();
      setSuccess(message);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Could not save work');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (work: Work) => {
    if (!window.confirm(`Delete “${work.name}”?`)) return;
    try {
      await deleteWork(work.id);
      setSuccess('Work deleted successfully');
      await refresh();
      if (page > 1 && visibleWorks.length === 1) setPage(page - 1);
    } catch {
      setError('Could not delete work');
    }
  };

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Content</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Work</h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{works.length} total works</div>
          </div>
          <button onClick={() => { reset(); setOpen(true); }} className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95">
            <Plus className="h-4 w-4" /> Add work
          </button>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {success && !open && <div className="mb-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold">{success}</div>}
          {error && !open && <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>}

          <div className="overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B]">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead><tr className="bg-[#0B1E6B] text-white">
                {['Sl no', 'Category name', 'Work name', 'Date', 'Action'].map((heading) => <th key={heading} className="px-4 py-3.5 text-xs font-extrabold uppercase tracking-[1px]">{heading}</th>)}
              </tr></thead>
              <tbody>
                {loading ? (
                  <tr className="border-t border-[#0B1E6B]/15"><td colSpan={5} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">Loading...</td></tr>
                ) : visibleWorks.length === 0 ? (
                  <tr className="border-t border-[#0B1E6B]/15"><td colSpan={5} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">No work found</td></tr>
                ) : visibleWorks.map((work, index) => (
                  <tr key={work.id} className={`border-t border-[#0B1E6B]/15 ${index % 2 ? 'bg-[#FFEAF4]/40' : 'bg-white'}`}>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{(page - 1) * PAGE_SIZE + index + 1}</td>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{work.category?.name || '—'}</td>
                    <td className="px-4 py-3.5 text-sm font-extrabold">{work.name}</td>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{work.date?.slice(0, 10) || '—'}</td>
                    <td className="px-4 py-3.5 text-sm"><span className="flex flex-wrap gap-1.5">
                      <button onClick={() => edit(work)} className={`${pillClass} border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]`}>Edit</button>
                      <button onClick={() => remove(work)} className={`${pillClass} border-[#C71E7B] text-[#C71E7B] hover:bg-[#FFEAF4]`}>Delete</button>
                    </span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-[#4A5588]">Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, works.length)} of {works.length}</span>
              <span className="flex flex-wrap items-center gap-1.5">
                <button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-[#0B1E6B] text-base font-extrabold transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-30" aria-label="Previous page">‹</button>
                {pageNumbers.map((number, index) => number === '...' ? (
                  <span key={`ellipsis-${index}`} className="flex h-[38px] min-w-[38px] items-center justify-center px-1 text-sm font-extrabold text-[#4A5588]">…</span>
                ) : (
                  <button key={number} onClick={() => setPage(number as number)} aria-current={page === number ? 'page' : undefined} className={`flex h-[38px] min-w-[38px] items-center justify-center rounded-full text-[13px] font-extrabold transition-colors ${page === number ? 'border-2 border-[#0B1E6B] bg-[#0B1E6B] text-white' : 'border-2 border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]'}`}>{number}</button>
                ))}
                <button disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)} className="flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-[#0B1E6B] text-base font-extrabold transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-30" aria-label="Next page">›</button>
              </span>
            </div>
          )}
        </div>
      </section>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(11,30,107,0.6)] p-4 pt-[60px]" onClick={(event) => { if (event.target === event.currentTarget) reset(); }}>
          <div className="w-full max-w-2xl rounded-[32px] bg-white p-6 shadow-[0_30px_80px_rgba(0,0,0,0.4)] sm:p-[30px]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-grotesque text-[26px] font-extrabold leading-tight">{editing ? 'Edit work' : 'Add new work'}</h2>
              <button type="button" onClick={reset} aria-label="Close" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#0B1E6B] text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"><X className="h-4 w-4" /></button>
            </div>
            {error && <div className="mt-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-4 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>}
            {success && <div className="mt-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-4 py-3 text-sm font-bold">{success}</div>}

            <form onSubmit={submit} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div><label className={labelClass}>Work name *</label><input required value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} placeholder="Enter work name" autoFocus /></div>
                <div><label className={labelClass}>Date *</label><input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className={fieldClass} /></div>
                <div><label className={labelClass}>Duration *</label><input required value={duration} onChange={(event) => setDuration(event.target.value)} className={fieldClass} placeholder="e.g. 2 min 30 sec" /></div>
                <div><label className={labelClass}>Category *</label><select required value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={`${fieldClass} cursor-pointer`}><option value="">Select category...</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
              </div>

              <div><label className={labelClass}>Short description</label><textarea maxLength={300} rows={3} value={shortDescription} onChange={(event) => setShortDescription(event.target.value)} className={`${fieldClass} resize-y`} placeholder="Add a short description" /></div>

              <div>
                <label className={labelClass}>Thumbnail image {editing ? '(optional)' : '*'}</label>
                {editing && !image && <div className="mb-3"><span className="mb-2 block text-xs font-extrabold text-[#4A5588]">Current image</span><img src={editing.imageUrl} alt="Current work thumbnail" className="h-24 w-auto rounded-[14px] border-2 border-[#FF4FA3] bg-white object-contain p-1" /></div>}
                <label className="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-[22px] border-[3px] border-dashed border-[#0B1E6B] bg-[#FFEAF4] px-5 py-6 text-center transition-colors hover:border-[#FF4FA3]">
                  <span className="text-sm font-extrabold text-[#0B1E6B]">{image ? image.name : 'Choose an image'}</span><span className="text-xs text-[#4A5588]">JPEG, PNG or WebP</span>
                  <input required={!editing} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] || null)} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div><label className={labelClass}>Video link {editing ? '(optional)' : '(or upload a video)'}</label><input type="url" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="https://..." className={fieldClass} /></div>
                <div><label className={labelClass}>Video upload {editing ? '(replacement)' : '(optional if link entered)'}</label><label className="flex min-h-[52px] w-full cursor-pointer items-center rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-3 text-sm text-[#4A5588] transition-colors hover:border-[#FF4FA3]">{video ? video.name : 'Choose a video'}<input type="file" accept="video/mp4,video/quicktime,video/webm,video/avi" onChange={(event) => setVideo(event.target.files?.[0] || null)} className="hidden" /></label></div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60">{saving ? 'Saving...' : editing ? 'Update work' : 'Create work'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
