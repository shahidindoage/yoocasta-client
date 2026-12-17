import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getEmailTemplates, getEmailTemplateByKey, updateEmailTemplate } from '../../api/admin.api';
import { ArrowLeft } from 'lucide-react';
import HtmlEditor from '../../components/HtmlEditor';

const cardClass = 'rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

interface Template {
  id: string;
  templateKey: string;
  subject: string;
  body: string;
  description: string;
}

const TemplateEdit = () => {
  const { key } = useParams<{ key: string }>();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getEmailTemplates()
      .then((res) => setTemplates(res.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!key) return;
    setLoading(true);
    setError('');
    setSuccess('');
    getEmailTemplateByKey(key)
      .then((res) => {
        const tpl = res.data.data;
        setSubject(tpl.subject || '');
        setBody(tpl.body || '');
      })
      .catch(() => setError('Failed to load template'))
      .finally(() => setLoading(false));
  }, [key]);

  const handleSwitch = (newKey: string) => {
    navigate(`/admin/templates/${newKey}/edit`);
  };

  const handleSave = async () => {
    if (!key) return;
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      await updateEmailTemplate(key, { subject, body });
      setSuccess('Template updated successfully');
    } catch {
      setError('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="-m-6 flex min-h-[320px] w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading template</span>
        </div>
      </div>
    );
  }

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <Link to="/admin/templates" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to templates
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Edit template</h1>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {error && <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>}
          {success && <div className="mb-5 rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{success}</div>}

          <div className="flex flex-col gap-5">
            <div className={cardClass}>
              <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Template</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Template</label>
                  <select value={key || ''} onChange={(e) => handleSwitch(e.target.value)} className={`${fieldClass} cursor-pointer`}>
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.templateKey}>{tpl.templateKey.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="New Talent Registration"
                    className={fieldClass}
                  />
                </div>
              </div>
            </div>

            <div className={cardClass}>
              <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Email body</h2>
              <label className={labelClass}>Email body (HTML)</label>
              <div className="overflow-hidden rounded-[14px] border-2 border-[#0B1E6B] bg-white" style={{ height: '320px' }}>
                <HtmlEditor key={key} value={body} onChange={setBody} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[28px]">
              <span className="text-sm font-semibold text-white/80">Changes are saved when you press save</span>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save template'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TemplateEdit;
