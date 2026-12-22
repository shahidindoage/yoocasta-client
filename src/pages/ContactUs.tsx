import { Fragment, useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Check, Mail, MapPin, Phone } from 'lucide-react';
import api from '../api/axios';

interface CmsContent {
  metaTitle?: string;
  metaDescription?: string;
  pageHeading?: string;
  subHeading?: string;
  pageDescription?: string;
  address?: string;
  phone?: string;
  email?: string;
}

const DEFAULT_HEADING = 'Keep in touch.';
const DEFAULT_SUB_HEADING = 'Questions about casting, plans or hiring? Send us a message.';
const DEFAULT_ADDRESS = 'Yoocasta FZE LLC\nSharjah Publishing City, UAE';
const DEFAULT_PHONE = '+971 58 222 4178 · 04 884 8938';
const DEFAULT_EMAIL = 'casting@yoocasta.com\nmanagement@yoocasta.com';

const fieldClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] font-semibold text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588] focus:border-[#C71E7B]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pinkButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#FF4FA3] px-10 py-[15px] text-[15px] font-extrabold text-[#0B1E6B] no-underline transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100';
const outlineButton =
  'inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white px-[26px] py-[13px] text-[14px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]';

const lines = (raw: string) => raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

function InfoRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#FF4FA3] text-[#0B1E6B]">
        {icon}
      </span>
      <span className="min-w-0 text-[15px] leading-[1.5] [overflow-wrap:anywhere]">{children}</span>
    </div>
  );
}

export default function ContactUs() {
  const [cms, setCms] = useState<CmsContent>({});
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/cms/contact-us')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const d = res.data.data;
        setCms(d);
        if (d.metaTitle) document.title = d.metaTitle;
        if (d.metaDescription) {
          let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
          if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'description';
            document.head.appendChild(meta);
          }
          meta.content = d.metaDescription;
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const heading = cms.pageHeading || DEFAULT_HEADING;
  const subHeading = cms.subHeading || DEFAULT_SUB_HEADING;
  const addressLines = lines(cms.address || DEFAULT_ADDRESS);
  const company = addressLines.length > 1 ? addressLines[0] : 'Yoocasta FZE LLC';
  const addressText = addressLines.length > 1 ? addressLines.slice(1).join('\n') : addressLines[0] || '';
  const phoneParts = (cms.phone || DEFAULT_PHONE).split(/\r?\n|\||·/).map((s) => s.trim()).filter(Boolean);
  const emails = lines((cms.email || DEFAULT_EMAIL).replace(/\s*\|\s*/g, '\n'));

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setError('Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-[120px] pt-12 sm:px-8 lg:px-20 lg:pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Contact us</div>
          <h1 className="m-0 mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {heading}
          </h1>
          {subHeading && (
            <p className="m-0 mt-[18px] max-w-[620px] text-[16px] leading-[1.6] text-white sm:text-[18px]">{subHeading}</p>
          )}
        </div>
      </section>

      {/* FORM + CONTACT DETAILS (overlap the hero) */}
      <section className="relative z-10">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-stretch gap-7 px-5 pb-24 sm:px-8 lg:px-20" style={{ marginTop: '-64px' }}>
          <div
            className="flex min-w-0 flex-[1_1_560px] flex-col rounded-[32px] bg-white p-6 shadow-[0_14px_40px_rgba(11,30,107,0.18)] sm:p-9"
            style={{ border: '2px solid #0B1E6B' }}
          >
            {submitted ? (
              <div role="status" className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
                <span className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#FF4FA3]">
                  <Check className="h-10 w-10 text-[#0B1E6B]" strokeWidth={2.4} />
                </span>
                <h2 className="m-0 mt-5 font-grotesque text-[30px] font-extrabold leading-tight text-[#0B1E6B]">Message sent</h2>
                <p className="m-0 mt-2.5 max-w-[380px] text-[15px] leading-[1.6] text-[#4A5588]">We will get back to you soon.</p>
                <button type="button" onClick={() => setSubmitted(false)} className={`${outlineButton} mt-6`}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
                <label className="block min-w-0">
                  <span className={labelClass}>Full name (required)</span>
                  <input type="text" name="name" autoComplete="name" value={form.name} onChange={handleChange} required placeholder="Your name" className={fieldClass} />
                </label>
                <label className="block min-w-0">
                  <span className={labelClass}>Email (required)</span>
                  <input type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" className={fieldClass} />
                </label>
                <label className="block min-w-0">
                  <span className={labelClass}>Subject (required)</span>
                  <input type="text" name="subject" value={form.subject} onChange={handleChange} required placeholder="How can we help?" className={fieldClass} />
                </label>
                <label className="block min-w-0">
                  <span className={labelClass}>Message (required)</span>
                  <textarea name="message" value={form.message} onChange={handleChange} required rows={5} placeholder="Write your message" className={`${fieldClass} resize-y`} />
                </label>
                {error && (
                  <p role="alert" className="m-0 rounded-2xl border-2 border-[#C71E7B] bg-[#FFEAF4] px-4 py-3 text-[14px] font-bold text-[#C71E7B]">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={loading} className={`${pinkButton} self-start`}>
                  {loading ? (
                    <>
                      <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#0B1E6B]/25 border-t-[#0B1E6B]" />
                      Sending...
                    </>
                  ) : 'Send'}
                </button>
              </form>
            )}
          </div>

          <aside
            aria-label="Contact details"
            className="flex min-w-0 flex-[1_1_340px] flex-col gap-[22px] rounded-[32px] bg-[#0B1E6B] p-6 text-white sm:p-9"
          >
            <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight">{company}</h2>
            {addressText && (
              <InfoRow icon={<MapPin className="h-5 w-5" />}>
                <span className="whitespace-pre-line">{addressText}</span>
              </InfoRow>
            )}
            {phoneParts.length > 0 && (
              <InfoRow icon={<Phone className="h-5 w-5" />}>
                {phoneParts.map((part, i) => (
                  <Fragment key={part}>
                    {i > 0 && <span aria-hidden="true"> · </span>}
                    <a href={`tel:${part.replace(/[^\d+]/g, '')}`} className="text-white no-underline hover:underline">{part}</a>
                  </Fragment>
                ))}
              </InfoRow>
            )}
            {emails.map((email) => (
              <InfoRow key={email} icon={<Mail className="h-5 w-5" />}>
                <a href={`mailto:${email}`} className="text-white no-underline hover:underline">{email}</a>
              </InfoRow>
            ))}
          </aside>
        </div>
      </section>
    </div>
  );
}
