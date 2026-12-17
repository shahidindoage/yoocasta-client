import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEmailTemplates } from '../../api/admin.api';
import { Mail } from 'lucide-react';

interface Template {
  id: string;
  templateKey: string;
  subject: string;
  body: string;
  description: string;
}

const ManageTemplates = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEmailTemplates()
      .then((res) => setTemplates(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Content</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Email templates</h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">{templates.length} templates</div>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          <div className="overflow-hidden rounded-[24px] border-2 border-[#0B1E6B]">
            {loading ? (
              <div className="px-5 py-14 text-center text-sm font-bold text-[#4A5588]">Loading...</div>
            ) : templates.length === 0 ? (
              <div className="px-5 py-14 text-center text-sm font-bold text-[#4A5588]">No templates found</div>
            ) : templates.map((tpl) => (
              <div key={tpl.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0B1E6B]/15 px-[22px] py-4 first:border-t-0">
                <span className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#FFEAF4]">
                    <Mail className="h-5 w-5 text-[#C71E7B]" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0">
                    <b className="block capitalize text-[#0B1E6B]">{tpl.templateKey.replace(/_/g, ' ')}</b>
                    <span className="block truncate text-[14px] text-[#4A5588]">{tpl.subject}</span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/admin/templates/${tpl.templateKey}/edit`)}
                  className="shrink-0 rounded-full border-2 border-[#0B1E6B] bg-white px-[18px] py-2 text-[13px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ManageTemplates;
