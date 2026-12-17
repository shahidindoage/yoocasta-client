import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCmsPages, createCmsPage, deleteCmsPage } from '../../api/admin.api';
import { Plus, X } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

interface CmsPageItem {
  id: string;
  pageKey: string;
  metaTitle: string;
  metaDescription: string;
  pageHeading: string;
  subHeading: string;
  pageDescription: string;
  body: string;
}

interface FaqItem {
  q: string;
  a: string;
}

const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pillClass = 'inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors';

const ManageCms = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<CmsPageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [pageKey, setPageKey] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [pageHeading, setPageHeading] = useState('');
  const [subHeading, setSubHeading] = useState('');
  const [pageDescription, setPageDescription] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [bottomHeading, setBottomHeading] = useState('');
  const [bottomDescription, setBottomDescription] = useState('');
  const [talentFaqs, setTalentFaqs] = useState<FaqItem[]>([]);
  const [companyFaqs, setCompanyFaqs] = useState<FaqItem[]>([]);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showHtml, setShowHtml] = useState(false);

  const cleanHtml = (html: string) =>
    html
      .replace(/&nbsp;/g, ' ')
      .replace(/\u00a0/g, ' ');

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      [{ align: [] }],
      ['link', 'image', 'video'],
      ['code-block'],
      ['clean']
    ],
  };

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await getCmsPages();
      setItems(res.data.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openAdd = () => {
    setPageKey(''); setMetaTitle(''); setMetaDescription(''); setPageHeading(''); setSubHeading(''); setPageDescription(''); setAddress(''); setPhone(''); setEmail(''); setVideoUrl(''); setBottomHeading(''); setBottomDescription(''); setTalentFaqs([]); setCompanyFaqs([]); setBody('');
    setError(''); setSuccess(''); setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setPageKey(''); setMetaTitle(''); setMetaDescription(''); setPageHeading(''); setSubHeading(''); setPageDescription(''); setAddress(''); setPhone(''); setEmail(''); setVideoUrl(''); setBottomHeading(''); setBottomDescription(''); setTalentFaqs([]); setCompanyFaqs([]); setBody('');
    setError(''); setSuccess('');
  };

  const openEdit = (key: string) => {
    navigate(`/admin/cms/${key}/edit`);
  };

  const handleDelete = async (key: string) => {
    if (!window.confirm(`Delete this page (${key})?`)) return;
    try {
      await deleteCmsPage(key);
      setItems((prev) => prev.filter((i) => i.pageKey !== key));
      setSuccess(`${key} page deleted`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageKey.trim()) { setError('Page key is required'); return; }
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      const res = await createCmsPage({
        pageKey: pageKey.trim().toLowerCase().replace(/\s+/g, '-'),
        metaTitle: metaTitle.trim(),
        metaDescription: metaDescription.trim(),
        pageHeading: pageHeading.trim(),
        subHeading: subHeading.trim(),
        pageDescription: pageDescription.trim(),
        address: address.trim(),
        phone: phone.trim(),
        email: email.trim(),
        videoUrl: videoUrl.trim(),
        bottomHeading: bottomHeading.trim(),
        bottomDescription: bottomDescription.trim(),
        talentFaqs: JSON.stringify(talentFaqs),
        companyFaqs: JSON.stringify(companyFaqs),
        body: cleanHtml(body),
      });
      setItems((prev) => [...prev, res.data.data]);
      setSuccess('Page created successfully');
      setTimeout(() => closeModal(), 800);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Content</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">CMS pages</h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{items.length} total pages</div>
          </div>
          <button
            onClick={openAdd}
            className="hidden items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="h-4 w-4" /> Add page
          </button>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {error && !modalOpen && <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>}
          {success && !modalOpen && <div className="mb-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{success}</div>}

          <div className="overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B]">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-[#0B1E6B] text-white">
                  {['Sl no', 'Page key', 'Meta title', 'Page heading', 'Action'].map((h) => (
                    <th key={h} className="px-4 py-3.5 text-xs font-extrabold uppercase tracking-[1px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={5} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">Loading...</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr className="border-t border-[#0B1E6B]/15">
                    <td colSpan={5} className="px-4 py-14 text-center text-sm font-bold text-[#4A5588]">No pages found</td>
                  </tr>
                ) : items.map((item, idx) => (
                  <tr key={item.id} className={`border-t border-[#0B1E6B]/15 ${idx % 2 ? 'bg-[#FFEAF4]/40' : 'bg-white'}`}>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{idx + 1}</td>
                    <td className="px-4 py-3.5 text-sm font-extrabold">{item.pageKey}</td>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{item.metaTitle || '—'}</td>
                    <td className="px-4 py-3.5 text-sm text-[#4A5588]">{item.pageHeading || '—'}</td>
                    <td className="px-4 py-3.5 text-sm">
                      <span className="flex flex-wrap gap-1.5">
                        <button onClick={() => openEdit(item.pageKey)} className={`${pillClass} border-[#0B1E6B] text-[#0B1E6B] hover:bg-[#FFEAF4]`}>Edit</button>
                        <button onClick={() => handleDelete(item.pageKey)} className={`${pillClass} border-[#C71E7B] text-[#C71E7B] hover:bg-[#FFEAF4]`}>Delete</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(11,30,107,0.6)] p-4 pt-[60px]"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="w-full max-w-3xl rounded-[32px] bg-white p-6 shadow-[0_30px_80px_rgba(0,0,0,0.4)] sm:p-[30px]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-grotesque text-[26px] font-extrabold leading-tight">Add new page</h2>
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
              <div>
                <label className={labelClass}>Page key *</label>
                <input type="text" value={pageKey} onChange={(e) => setPageKey(e.target.value)} className={fieldClass} placeholder="e.g. blogs" autoFocus />
                <p className="mt-1.5 text-xs text-[#4A5588]">Unique identifier used to fetch content for a page (lowercase, e.g. "blogs").</p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Meta title</label>
                  <input type="text" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className={fieldClass} placeholder="SEO meta title" />
                </div>
                <div>
                  <label className={labelClass}>Page heading</label>
                  <input type="text" value={pageHeading} onChange={(e) => setPageHeading(e.target.value)} className={fieldClass} placeholder="Main page heading" />
                </div>
                <div>
                  <label className={labelClass}>Sub heading</label>
                  <input type="text" value={subHeading} onChange={(e) => setSubHeading(e.target.value)} className={fieldClass} placeholder="Sub heading shown under the main heading" />
                </div>
                <div>
                  <label className={labelClass}>Meta description</label>
                  <textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} rows={2} className={`${fieldClass} resize-y`} placeholder="SEO meta description" />
                </div>
                <div>
                  <label className={labelClass}>Address</label>
                  <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className={`${fieldClass} resize-y`} placeholder="Office address" />
                </div>
                <div>
                  <label className={labelClass}>Phone</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass} placeholder="Contact phone number(s)" />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <textarea value={email} onChange={(e) => setEmail(e.target.value)} rows={2} className={`${fieldClass} resize-y`} placeholder="Contact email address(es)" />
                </div>
                <div>
                  <label className={labelClass}>Video URL</label>
                  <input type="text" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className={fieldClass} placeholder="https://...mp4" />
                </div>
                <div>
                  <label className={labelClass}>Bottom heading</label>
                  <input type="text" value={bottomHeading} onChange={(e) => setBottomHeading(e.target.value)} className={fieldClass} placeholder="Big bottom heading text" />
                </div>
                <div>
                  <label className={labelClass}>Bottom description</label>
                  <textarea value={bottomDescription} onChange={(e) => setBottomDescription(e.target.value)} rows={2} className={`${fieldClass} resize-y`} placeholder="Short bottom description text" />
                </div>
              </div>

              <div>
                <label className={labelClass}>Page description</label>
                <textarea value={pageDescription} onChange={(e) => setPageDescription(e.target.value)} rows={2} className={`${fieldClass} resize-y`} placeholder="Short page description shown under the heading" />
              </div>

              <div className="border-t border-[#0B1E6B]/15 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <label className={`${labelClass} mb-0`}>Talent FAQs</label>
                  <button type="button" onClick={() => setTalentFaqs([...talentFaqs, { q: '', a: '' }])} className="text-xs font-extrabold text-[#C71E7B] hover:underline">+ Add question</button>
                </div>
                <div className="space-y-3.5">
                  {talentFaqs.map((faq, i) => (
                    <div key={i} className="rounded-[18px] bg-[#FFEAF4] p-4">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#4A5588]">Q{i + 1}</span>
                        <button type="button" onClick={() => setTalentFaqs(talentFaqs.filter((_, idx) => idx !== i))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                      </div>
                      <input type="text" value={faq.q} onChange={(e) => setTalentFaqs(talentFaqs.map((f, idx) => idx === i ? { ...f, q: e.target.value } : f))} className={`${fieldClass} mb-2.5`} placeholder="Question" />
                      <textarea value={faq.a} onChange={(e) => setTalentFaqs(talentFaqs.map((f, idx) => idx === i ? { ...f, a: e.target.value } : f))} rows={3} className={`${fieldClass} resize-y`} placeholder="Answer" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#0B1E6B]/15 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <label className={`${labelClass} mb-0`}>Company FAQs</label>
                  <button type="button" onClick={() => setCompanyFaqs([...companyFaqs, { q: '', a: '' }])} className="text-xs font-extrabold text-[#C71E7B] hover:underline">+ Add question</button>
                </div>
                <div className="space-y-3.5">
                  {companyFaqs.map((faq, i) => (
                    <div key={i} className="rounded-[18px] bg-[#FFEAF4] p-4">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#4A5588]">Q{i + 1}</span>
                        <button type="button" onClick={() => setCompanyFaqs(companyFaqs.filter((_, idx) => idx !== i))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                      </div>
                      <input type="text" value={faq.q} onChange={(e) => setCompanyFaqs(companyFaqs.map((f, idx) => idx === i ? { ...f, q: e.target.value } : f))} className={`${fieldClass} mb-2.5`} placeholder="Question" />
                      <textarea value={faq.a} onChange={(e) => setCompanyFaqs(companyFaqs.map((f, idx) => idx === i ? { ...f, a: e.target.value } : f))} rows={3} className={`${fieldClass} resize-y`} placeholder="Answer" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className={`${labelClass} mb-0`}>Page body (WYSIWYG)</label>
                  <button type="button" onClick={() => setShowHtml(!showHtml)} className="text-xs font-extrabold text-[#C71E7B] hover:underline">
                    {showHtml ? 'Show WYSIWYG' : 'Show HTML code'}
                  </button>
                </div>
                {showHtml ? (
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="h-[250px] w-full resize-y rounded-[14px] border-2 border-[#0B1E6B] p-4 font-mono text-sm text-[#0B1E6B] outline-none focus:border-[#FF4FA3]"
                    placeholder="<p>Enter HTML code here...</p>"
                  />
                ) : (
                  <div style={{ height: '250px' }} className="rounded-[14px]">
                    <ReactQuill theme="snow" value={body} onChange={setBody} modules={modules} style={{ height: '100%' }} />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button type="button" onClick={closeModal} className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60">
                  {submitting ? 'Saving...' : 'Add page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCms;