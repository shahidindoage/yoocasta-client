import { useState, useEffect } from 'react';
import { getAdminBlogs, createBlog, deleteBlog, uploadBlogImage, updateBlog } from '../../api/admin.api';
import api from '../../api/axios';
import { Plus, X } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

interface Blog {
  id: number;
  categoryId: number | null;
  category: string;
  title: string;
  description: string;
  date: string;
  image: string;
}

const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pillClass = 'inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors';

const ManageBlogs = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [date, setDate] = useState('');
  const [categoryId, setCategoryId] = useState<number | string>('');
  const [showHtml, setShowHtml] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    api.get('/blogs/categories').then((res) => {
      if (res.data?.data) setCategories(res.data.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await getAdminBlogs(page, 20);
        setBlogs(res.data.data.blogs);
        setTotalPages(res.data.data.pagination.totalPages);
        setTotal(res.data.data.pagination.total);
      } catch {} finally {
        setLoading(false);
      }
    };
    fetch();
  }, [page, refreshKey]);

  const handleDelete = async (blogId: number) => {
    if (!window.confirm('Delete this blog?')) return;
    try {
      await deleteBlog(blogId);
      setRefreshKey((k) => k + 1);
    } catch {
      alert('Failed to delete');
    }
  };

  const openAdd = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setImageFile(null);
    setExistingImageUrl('');
    setDate('');
    setCategoryId('');
    setShowHtml(false);
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const openEdit = (blog: Blog) => {
    setEditId(blog.id);
    setTitle(blog.title);
    setDescription(blog.description);
    setDate(blog.date.split('T')[0]);
    setCategoryId(blog.categoryId || '');
    setExistingImageUrl(blog.image || '');
    setImageFile(null);
    setShowHtml(false);
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setTitle('');
    setDescription('');
    setImageFile(null);
    setExistingImageUrl('');
    setDate('');
    setCategoryId('');
    setShowHtml(false);
    setError('');
    setSuccess('');
  };

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      ['link', 'image', 'video'],
      ['code-block'],
      ['clean']
    ],
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    if (!date) { setError('Date is required'); return; }
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      let finalImageUrl = existingImageUrl;
      if (imageFile) {
        const formData = new FormData();
        formData.append('blogImage', imageFile);
        const uploadRes = await uploadBlogImage(formData);
        finalImageUrl = uploadRes.data.data.url;
      }

      if (editId) {
        await updateBlog(editId, {
          title: title.trim(),
          description: description,
          ...(finalImageUrl && { image: finalImageUrl }),
          date: new Date(date).toISOString(),
          categoryId: categoryId ? Number(categoryId) : null,
        });
        setSuccess('Blog updated successfully');
      } else {
        await createBlog({
          title: title.trim(),
          description: description,
          image: finalImageUrl,
          date: new Date(date).toISOString(),
          categoryId: categoryId ? Number(categoryId) : null,
        });
        setSuccess('Blog created successfully');
      }

      setRefreshKey((k) => k + 1);
      setTimeout(() => closeModal(), 800);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save blog');
    } finally {
      setSubmitting(false);
    }
  };

  const pageNumbers = (() => {
    const pages: (number | string)[] = []; const t = totalPages, c = page;
    if (t <= 7) { for (let i = 1; i <= t; i++) pages.push(i); }
    else {
      let s = c - 2, e = c + 2;
      if (s < 1) { e += 1 - s; s = 1; }
      if (e > t) { s -= e - t; e = t; }
      s = Math.max(1, s); e = Math.min(t, e);
      if (s > 1) { pages.push(1); if (s > 2) pages.push('...'); }
      for (let i = s; i <= e; i++) pages.push(i);
      if (e < t) { if (e < t - 1) pages.push('...'); pages.push(t); }
    }
    return pages;
  })();

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Content</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Blogs</h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{total} total blogs</div>
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="h-4 w-4" /> Add blog
          </button>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {success && !modalOpen && (
            <div className="mb-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{success}</div>
          )}

          <div className="overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B]">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-[#0B1E6B] text-white">
                  {['Sl no', 'Category name', 'Blog title', 'Action'].map((h) => (
                    <th key={h} className="px-4 py-3.5 text-xs font-extrabold uppercase tracking-[1px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={4} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">Loading...</td>
                  </tr>
                ) : blogs.length === 0 ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={4} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">No blogs found</td>
                  </tr>
                ) : blogs.map((b, idx) => (
                  <tr key={b.id} className={`border-t border-[#0B1E6B]/15 ${idx % 2 ? 'bg-[#FFEAF4]/40' : 'bg-white'}`}>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{(page - 1) * 20 + idx + 1}</td>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{b.category || '—'}</td>
                    <td className="px-4 py-3.5 text-sm font-extrabold">{b.title}</td>
                    <td className="px-4 py-3.5 text-sm">
                      <span className="flex flex-wrap gap-1.5">
                        <button onClick={() => openEdit(b)} className={`${pillClass} border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]`}>Edit</button>
                        <button onClick={() => handleDelete(b.id)} className={`${pillClass} border-[#C71E7B] text-[#C71E7B] hover:bg-[#FFEAF4]`}>Delete</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-[#4A5588]">
                Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, total)} of {total}
              </span>
              <span className="flex flex-wrap items-center gap-1.5">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-[#0B1E6B] text-base font-extrabold transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Previous page"
                >
                  ‹
                </button>
                {pageNumbers.map((p, idx) => p === '...' ? (
                  <span key={`e-${idx}`} className="flex h-[38px] min-w-[38px] items-center justify-center px-1 text-sm font-extrabold text-[#4A5588]">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p as number)}
                    className={`flex h-[38px] min-w-[38px] items-center justify-center rounded-full text-[13px] font-extrabold transition-colors ${
                      page === p
                        ? 'border-2 border-[#0B1E6B] bg-[#0B1E6B] text-white'
                        : 'border-2 border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-[#0B1E6B] text-base font-extrabold transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Next page"
                >
                  ›
                </button>
              </span>
            </div>
          )}
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(11,30,107,0.6)] p-4 pt-[60px]"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="w-full max-w-2xl rounded-[32px] bg-white p-6 shadow-[0_30px_80px_rgba(0,0,0,0.4)] sm:p-[30px]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-grotesque text-[26px] font-extrabold leading-tight">
                {editId ? 'Edit blog' : 'Add new blog'}
              </h2>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#0B1E6B] text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && <div className="mt-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-4 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>}
            {success && <div className="mt-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-4 py-3 text-sm font-bold">{success}</div>}

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Blog title *</label>
                  <input
                    type="text" value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={fieldClass}
                    placeholder="Enter blog title" autoFocus
                  />
                </div>
                <div>
                  <label className={labelClass}>Blog date *</label>
                  <input
                    type="date" value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    <option value="">Select category...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className={`${labelClass} mb-0`}>Description</label>
                  <button
                    type="button"
                    onClick={() => setShowHtml(!showHtml)}
                    className="text-xs font-extrabold text-[#C71E7B] hover:underline"
                  >
                    {showHtml ? 'Show WYSIWYG' : 'Show HTML code'}
                  </button>
                </div>
                {showHtml ? (
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="h-[250px] w-full resize-y rounded-[14px] border-2 border-[#0B1E6B] p-4 font-mono text-sm text-[#0B1E6B] outline-none focus:border-[#FF4FA3]"
                    placeholder="<p>Enter HTML code here...</p>"
                  />
                ) : (
                  <div className="overflow-hidden rounded-[14px] border-2 border-[#0B1E6B]" style={{ height: '250px' }}>
                    <ReactQuill
                      theme="snow"
                      value={description}
                      onChange={setDescription}
                      modules={modules}
                      style={{ height: '100%' }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Image upload</label>

                {existingImageUrl && !imageFile && (
                  <div className="mb-3">
                    <span className="mb-2 block text-xs font-extrabold text-[#4A5588]">Current image</span>
                    <img src={existingImageUrl} alt="Current blog" className="h-24 w-auto rounded-[14px] border-2 border-[#FF4FA3] bg-white object-contain p-1" />
                  </div>
                )}

                <label className="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-[22px] border-[3px] border-dashed border-[#0B1E6B] bg-[#FFEAF4] px-5 py-6 text-center transition-colors hover:border-[#FF4FA3]">
                  <span className="text-sm font-extrabold text-[#0B1E6B]">{imageFile ? imageFile.name : 'Choose an image'}</span>
                  <span className="text-xs text-[#4A5588]">JPEG, PNG or WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button type="button" onClick={closeModal} className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60">
                  {submitting ? 'Saving...' : (editId ? 'Update blog' : 'Create blog')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBlogs;