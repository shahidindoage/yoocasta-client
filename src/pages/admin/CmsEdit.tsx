import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getCmsPageByKey, updateCmsPage } from '../../api/admin.api';
import { ChevronLeft, ChevronDown } from 'lucide-react';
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
  address: string;
  phone: string;
  email: string;
  videoUrl: string;
  bottomHeading: string;
  bottomDescription: string;
  talentFaqs: string;
  companyFaqs: string;
  videoSection: string;
  testimonialsSection: string;
  faqSection: string;
  body: string;
}

interface FaqItem {
  q: string;
  a: string;
}

interface VideoClip {
  id: string;
  title: string;
  talentName: string;
  category: string;
  location: string;
  videoUrl: string;
  posterUrl: string;
  views: string;
  tags: string[];
}

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  image: string;
  rating: number;
  quote: string;
  verified: boolean;
  project: string;
}

interface FaqItemQuestion {
  question: string;
  answer: string;
}

const cardClass = 'rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const smallField = 'w-full rounded-[12px] border-2 border-[#0B1E6B]/30 bg-white px-3 py-2.5 text-sm text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const smallLabel = 'mb-1 block text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#4A5588]';
const itemClass = 'rounded-[18px] border-2 border-[#0B1E6B]/15 bg-white p-4';

const CmsEdit = () => {
  const { key } = useParams<{ key: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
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
  const [videoSection, setVideoSection] = useState<VideoClip[]>([]);
  const [testimonialsSection, setTestimonialsSection] = useState<TestimonialItem[]>([]);
  const [faqSection, setFaqSection] = useState<FaqItemQuestion[]>([]);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showHtml, setShowHtml] = useState(false);
  const [openSection, setOpenSection] = useState<'video' | 'testimonials' | 'faq' | null>(null);
  const [openFaqBlock, setOpenFaqBlock] = useState<'talent' | 'company' | null>(null);

  const toggleSection = (section: 'video' | 'testimonials' | 'faq') => {
    setOpenSection(prev => (prev === section ? null : section));
  };

  const toggleFaqBlock = (block: 'talent' | 'company') => {
    setOpenFaqBlock(prev => (prev === block ? null : block));
  };

  const cleanHtml = (html: string) =>
    html
      .replace(/&nbsp;/g, ' ')
      .replace(/\u00a0/g, ' ');

  const parseFaqs = (raw?: string): FaqItem[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return [];
  };

  const parseVideos = (raw?: string): VideoClip[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return [];
  };

  const parseTestimonials = (raw?: string): TestimonialItem[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return [];
  };

  const parseFaqSection = (raw?: string): FaqItemQuestion[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return [];
  };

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

  useEffect(() => {
    if (!key) return;
    setLoading(true);
    getCmsPageByKey(key)
      .then((res) => {
        const d = res.data.data;
        setPageKey(d.pageKey);
        setMetaTitle(d.metaTitle || '');
        setMetaDescription(d.metaDescription || '');
        setPageHeading(d.pageHeading || '');
        setSubHeading(d.subHeading || '');
        setPageDescription(d.pageDescription || '');
        setAddress(d.address || '');
        setPhone(d.phone || '');
        setEmail(d.email || '');
        setVideoUrl(d.videoUrl || '');
        setBottomHeading(d.bottomHeading || '');
        setBottomDescription(d.bottomDescription || '');
        setTalentFaqs(parseFaqs(d.talentFaqs));
        setCompanyFaqs(parseFaqs(d.companyFaqs));
        setVideoSection(parseVideos(d.videoSection));
        setTestimonialsSection(parseTestimonials(d.testimonialsSection));
        setFaqSection(parseFaqSection(d.faqSection));
        setBody(cleanHtml(d.body || ''));
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [key]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key) return;
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      await updateCmsPage(key, {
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
        videoSection: JSON.stringify(videoSection),
        testimonialsSection: JSON.stringify(testimonialsSection),
        faqSection: JSON.stringify(faqSection),
        body: cleanHtml(body),
      });
      setSuccess('Page updated successfully');
      setTimeout(() => navigate('/admin/cms'), 800);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading page</span>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white px-5">
        <div className="w-full max-w-sm rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <h2 className="m-0 font-grotesque text-[22px] font-extrabold text-[#0B1E6B]">Page not found</h2>
          <Link to="/admin/cms" className="mt-4 inline-block rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B]">
            Back to CMS
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <Link to="/admin/cms" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] hover:underline">
              <ChevronLeft className="h-4 w-4" /> Back to CMS
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] capitalize">
              Edit page · {pageKey}
            </h1>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {error && <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>}
          {success && <div className="mb-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{success}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className={cardClass}>
              <h2 className="font-grotesque text-[22px] font-extrabold">Page</h2>
              <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {metaTitle && (
                  <div>
                    <label className={labelClass}>Meta title</label>
                    <input type="text" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className={fieldClass} placeholder="SEO meta title" />
                  </div>
                )}
                {pageHeading && (
                  <div>
                    <label className={labelClass}>Page heading</label>
                    <input type="text" value={pageHeading} onChange={(e) => setPageHeading(e.target.value)} className={fieldClass} placeholder="Main page heading" />
                  </div>
                )}
                {subHeading && (
                  <div>
                    <label className={labelClass}>Sub heading</label>
                    <input type="text" value={subHeading} onChange={(e) => setSubHeading(e.target.value)} className={fieldClass} placeholder="Shown under the main heading" />
                  </div>
                )}
                {metaDescription && (
                  <div>
                    <label className={labelClass}>Meta description</label>
                    <textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} rows={4} className={`${fieldClass} resize-y`} placeholder="SEO meta description" />
                  </div>
                )}
                {address && (
                  <div>
                    <label className={labelClass}>Address</label>
                    <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={4} className={`${fieldClass} resize-y`} placeholder="Office address" />
                  </div>
                )}
                {phone && (
                  <div>
                    <label className={labelClass}>Phone</label>
                    <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass} placeholder="Contact phone number(s)" />
                  </div>
                )}
                {email && (
                  <div>
                    <label className={labelClass}>Email</label>
                    <textarea value={email} onChange={(e) => setEmail(e.target.value)} rows={4} className={`${fieldClass} resize-y`} placeholder="Contact email address(es)" />
                  </div>
                )}
                {(videoUrl || pageKey === 'browse-jobs' || pageKey === 'browse-talents' || pageKey === 'home') && (
                  <div>
                    <label className={labelClass}>Video URL</label>
                    <input type="text" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className={fieldClass} placeholder="https://...mp4" />
                  </div>
                )}
                {(bottomHeading || pageKey === 'home') && (
                  <div>
                    <label className={labelClass}>Bottom heading</label>
                    <input type="text" value={bottomHeading} onChange={(e) => setBottomHeading(e.target.value)} className={fieldClass} placeholder="Big bottom heading text" />
                  </div>
                )}
                {(bottomDescription || pageKey === 'home') && (
                  <div>
                    <label className={labelClass}>Bottom description</label>
                    <textarea value={bottomDescription} onChange={(e) => setBottomDescription(e.target.value)} rows={4} className={`${fieldClass} resize-y`} placeholder="Short bottom description text" />
                  </div>
                )}
                {pageDescription && (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className={labelClass}>Page description</label>
                    <textarea value={pageDescription} onChange={(e) => setPageDescription(e.target.value)} rows={3} className={`${fieldClass} resize-y`} placeholder="Short page description shown under the heading" />
                  </div>
                )}
              </div>
            </div>

            {(talentFaqs.length > 0 || pageKey === 'faq') && (
              <div className={cardClass}>
                <button type="button" onClick={() => toggleFaqBlock('talent')} className="flex w-full items-center justify-between gap-3 text-left">
                  <span className="font-grotesque text-[22px] font-extrabold">Talent FAQs</span>
                  <span className="flex items-center gap-2 text-xs font-extrabold text-[#C71E7B]">
                    {talentFaqs.length} question{talentFaqs.length !== 1 ? 's' : ''}
                    <ChevronDown className={`h-4 w-4 transition-transform ${openFaqBlock === 'talent' ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {openFaqBlock === 'talent' && (
                  <div className="mt-4 space-y-3.5">
                    <div className="flex justify-end">
                      <button type="button" onClick={() => setTalentFaqs([...talentFaqs, { q: '', a: '' }])} className="text-xs font-extrabold text-[#C71E7B] hover:underline">+ Add question</button>
                    </div>
                    {talentFaqs.map((faq, i) => (
                      <div key={i} className={itemClass}>
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#4A5588]">Q{i + 1}</span>
                          <button type="button" onClick={() => setTalentFaqs(talentFaqs.filter((_, idx) => idx !== i))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                        </div>
                        <input type="text" value={faq.q} onChange={(e) => setTalentFaqs(talentFaqs.map((f, idx) => idx === i ? { ...f, q: e.target.value } : f))} className={`${smallField} mb-2.5`} placeholder="Question" />
                        <textarea value={faq.a} onChange={(e) => setTalentFaqs(talentFaqs.map((f, idx) => idx === i ? { ...f, a: e.target.value } : f))} rows={3} className={`${smallField} resize-y`} placeholder="Answer" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(companyFaqs.length > 0 || pageKey === 'faq') && (
              <div className={cardClass}>
                <button type="button" onClick={() => toggleFaqBlock('company')} className="flex w-full items-center justify-between gap-3 text-left">
                  <span className="font-grotesque text-[22px] font-extrabold">Company FAQs</span>
                  <span className="flex items-center gap-2 text-xs font-extrabold text-[#C71E7B]">
                    {companyFaqs.length} question{companyFaqs.length !== 1 ? 's' : ''}
                    <ChevronDown className={`h-4 w-4 transition-transform ${openFaqBlock === 'company' ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {openFaqBlock === 'company' && (
                  <div className="mt-4 space-y-3.5">
                    <div className="flex justify-end">
                      <button type="button" onClick={() => setCompanyFaqs([...companyFaqs, { q: '', a: '' }])} className="text-xs font-extrabold text-[#C71E7B] hover:underline">+ Add question</button>
                    </div>
                    {companyFaqs.map((faq, i) => (
                      <div key={i} className={itemClass}>
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#4A5588]">Q{i + 1}</span>
                          <button type="button" onClick={() => setCompanyFaqs(companyFaqs.filter((_, idx) => idx !== i))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                        </div>
                        <input type="text" value={faq.q} onChange={(e) => setCompanyFaqs(companyFaqs.map((f, idx) => idx === i ? { ...f, q: e.target.value } : f))} className={`${smallField} mb-2.5`} placeholder="Question" />
                        <textarea value={faq.a} onChange={(e) => setCompanyFaqs(companyFaqs.map((f, idx) => idx === i ? { ...f, a: e.target.value } : f))} rows={3} className={`${smallField} resize-y`} placeholder="Answer" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {pageKey === 'home' && (
              <div className={cardClass}>
                <button type="button" onClick={() => toggleSection('video')} className="flex w-full items-center justify-between gap-3 text-left">
                  <span className="font-grotesque text-[22px] font-extrabold">Video section (casting reels)</span>
                  <span className="flex items-center gap-2 text-xs font-extrabold text-[#C71E7B]">
                    {videoSection.length} reel{videoSection.length !== 1 ? 's' : ''}
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'video' ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {openSection === 'video' && (
                  <div className="mt-4 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[#4A5588]">Videos shown in the "High-Energy Casting Reels" section on the homepage. Provide a video URL (.mp4) for each reel.</p>
                      <button type="button" onClick={() => setVideoSection([...videoSection, { id: String(Date.now()), title: '', talentName: '', category: '', location: '', videoUrl: '', posterUrl: '', views: '', tags: [] }])} className="text-xs font-extrabold text-[#C71E7B] hover:underline">+ Add video</button>
                    </div>
                    {videoSection.map((clip, i) => (
                      <div key={i} className={itemClass}>
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#4A5588]">Reel {i + 1}</span>
                          <button type="button" onClick={() => setVideoSection(videoSection.filter((_, idx) => idx !== i))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div><label className={smallLabel}>Reel title</label><input type="text" value={clip.title} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, title: e.target.value } : c))} className={smallField} placeholder="e.g. Cyber Couture Editorial Walk" /></div>
                          <div><label className={smallLabel}>Talent name</label><input type="text" value={clip.talentName} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, talentName: e.target.value } : c))} className={smallField} placeholder="e.g. Amira Al-Mansoori" /></div>
                          <div><label className={smallLabel}>Category</label><input type="text" value={clip.category} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, category: e.target.value } : c))} className={smallField} placeholder="e.g. High Fashion Runway" /></div>
                          <div><label className={smallLabel}>Location</label><input type="text" value={clip.location} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, location: e.target.value } : c))} className={smallField} placeholder="e.g. Dubai Design District" /></div>
                          <div className="md:col-span-2"><label className={smallLabel}>Video URL *</label><input type="text" value={clip.videoUrl} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, videoUrl: e.target.value } : c))} className={smallField} placeholder="https://...casting_video_12345.mp4" /></div>
                          <div><label className={smallLabel}>Poster URL</label><input type="text" value={clip.posterUrl} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, posterUrl: e.target.value } : c))} className={smallField} placeholder="https://...poster.png (optional)" /></div>
                          <div><label className={smallLabel}>Views</label><input type="text" value={clip.views} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, views: e.target.value } : c))} className={smallField} placeholder="e.g. 12.4K views" /></div>
                          <div className="md:col-span-2"><label className={smallLabel}>Tags (comma separated)</label><input type="text" value={clip.tags.join(', ')} onChange={(e) => setVideoSection(videoSection.map((c, idx) => idx === i ? { ...c, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) } : c))} className={smallField} placeholder="Aesthetic Walk, Silver Metallic, Elite Model" /></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {pageKey === 'home' && (
              <div className={cardClass}>
                <button type="button" onClick={() => toggleSection('testimonials')} className="flex w-full items-center justify-between gap-3 text-left">
                  <span className="font-grotesque text-[22px] font-extrabold">Testimonials section (success diaries)</span>
                  <span className="flex items-center gap-2 text-xs font-extrabold text-[#C71E7B]">
                    {testimonialsSection.length} testimonial{testimonialsSection.length !== 1 ? 's' : ''}
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'testimonials' ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {openSection === 'testimonials' && (
                  <div className="mt-4 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[#4A5588]">Testimonials shown in the "Success Diaries & Feedback" section on the homepage.</p>
                      <button type="button" onClick={() => setTestimonialsSection([...testimonialsSection, { id: `t${Date.now()}`, name: '', role: '', image: '', rating: 5, quote: '', verified: true, project: '' }])} className="text-xs font-extrabold text-[#C71E7B] hover:underline">+ Add testimonial</button>
                    </div>
                    {testimonialsSection.map((t, i) => (
                      <div key={i} className={itemClass}>
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#4A5588]">Testimonial {i + 1}</span>
                          <button type="button" onClick={() => setTestimonialsSection(testimonialsSection.filter((_, idx) => idx !== i))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div><label className={smallLabel}>Name</label><input type="text" value={t.name} onChange={(e) => setTestimonialsSection(testimonialsSection.map((c, idx) => idx === i ? { ...c, name: e.target.value } : c))} className={smallField} placeholder="e.g. Baraa Rahmy" /></div>
                          <div><label className={smallLabel}>Role</label><input type="text" value={t.role} onChange={(e) => setTestimonialsSection(testimonialsSection.map((c, idx) => idx === i ? { ...c, role: e.target.value } : c))} className={smallField} placeholder="e.g. Fashion Model & Actor" /></div>
                          <div className="md:col-span-2"><label className={smallLabel}>Photo URL</label><input type="text" value={t.image} onChange={(e) => setTestimonialsSection(testimonialsSection.map((c, idx) => idx === i ? { ...c, image: e.target.value } : c))} className={smallField} placeholder="https://...portrait.jpg" /></div>
                          <div><label className={smallLabel}>Rating (1-5)</label><input type="number" min={1} max={5} value={t.rating} onChange={(e) => setTestimonialsSection(testimonialsSection.map((c, idx) => idx === i ? { ...c, rating: Math.max(1, Math.min(5, Number(e.target.value) || 0)) } : c))} className={smallField} placeholder="5" /></div>
                          <div><label className={smallLabel}>Project booked</label><input type="text" value={t.project} onChange={(e) => setTestimonialsSection(testimonialsSection.map((c, idx) => idx === i ? { ...c, project: e.target.value } : c))} className={smallField} placeholder="e.g. Emaar Properties Promo" /></div>
                          <div className="md:col-span-2"><label className={smallLabel}>Quote</label><textarea value={t.quote} onChange={(e) => setTestimonialsSection(testimonialsSection.map((c, idx) => idx === i ? { ...c, quote: e.target.value } : c))} rows={3} className={`${smallField} resize-y`} placeholder="Verified testimonial quote..." /></div>
                          <div className="flex items-center gap-2 md:col-span-2">
                            <input type="checkbox" checked={t.verified} onChange={(e) => setTestimonialsSection(testimonialsSection.map((c, idx) => idx === i ? { ...c, verified: e.target.checked } : c))} className="accent-[#FF4FA3]" id={`tw-${i}`} />
                            <label htmlFor={`tw-${i}`} className="cursor-pointer text-xs font-extrabold uppercase text-[#4A5588]">Verified cast</label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {pageKey === 'home' && (
              <div className={cardClass}>
                <button type="button" onClick={() => toggleSection('faq')} className="flex w-full items-center justify-between gap-3 text-left">
                  <span className="font-grotesque text-[22px] font-extrabold">FAQ section (got questions?)</span>
                  <span className="flex items-center gap-2 text-xs font-extrabold text-[#C71E7B]">
                    {faqSection.length} question{faqSection.length !== 1 ? 's' : ''}
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSection === 'faq' ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {openSection === 'faq' && (
                  <div className="mt-4 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[#4A5588]">FAQs shown in the "Got questions? We have answers." accordion on the homepage.</p>
                      <button type="button" onClick={() => setFaqSection([...faqSection, { question: '', answer: '' }])} className="text-xs font-extrabold text-[#C71E7B] hover:underline">+ Add question</button>
                    </div>
                    {faqSection.map((faq, i) => (
                      <div key={i} className={itemClass}>
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#4A5588]">Q{i + 1}</span>
                          <button type="button" onClick={() => setFaqSection(faqSection.filter((_, idx) => idx !== i))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                        </div>
                        <input type="text" value={faq.question} onChange={(e) => setFaqSection(faqSection.map((f, idx) => idx === i ? { ...f, question: e.target.value } : f))} className={`${smallField} mb-2.5`} placeholder="Question" />
                        <textarea value={faq.answer} onChange={(e) => setFaqSection(faqSection.map((f, idx) => idx === i ? { ...f, answer: e.target.value } : f))} rows={3} className={`${smallField} resize-y`} placeholder="Answer" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {body && (
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-grotesque text-[22px] font-extrabold">Page body</h2>
                  <button type="button" onClick={() => setShowHtml(!showHtml)} className="text-xs font-extrabold text-[#C71E7B] hover:underline">
                    {showHtml ? 'Show WYSIWYG' : 'Show HTML code'}
                  </button>
                </div>
                <div className="mt-[18px]">
                  {showHtml ? (
                    <textarea
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      className="h-[250px] w-full resize-y rounded-[14px] border-2 border-[#0B1E6B] p-4 font-mono text-sm text-[#0B1E6B] outline-none focus:border-[#FF4FA3]"
                      placeholder="<p>Enter HTML code here...</p>"
                    />
                  ) : (
                    <div className="overflow-hidden rounded-[14px] border-2 border-[#0B1E6B]" style={{ height: '250px' }}>
                      <ReactQuill
                        theme="snow"
                        value={body}
                        onChange={setBody}
                        modules={modules}
                        style={{ height: '100%' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[28px]">
              <span className="text-sm font-semibold text-white/80">Changes are saved when you press save</span>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/admin/cms"
                  className="rounded-full border-2 border-white px-[26px] py-3 text-sm font-extrabold text-white transition-colors hover:bg-white hover:text-[#0B1E6B]"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

export default CmsEdit;