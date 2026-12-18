import { useState, useEffect } from 'react';
import { getTalents, getCompanies, getAdminJobs } from '../../api/admin.api';
import { Download, BarChart3 } from 'lucide-react';

const downloadCSV = (rows: string[][], filename: string) => {
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const wrap = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;

const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

export default function Report() {
  const [talents, setTalents] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    Promise.all([
      getTalents(1, 99999),
      getCompanies(1, 99999),
      getAdminJobs(1, 99999),
    ])
      .then(([tRes, cRes, jRes]) => {
        setTalents(tRes.data.data.talents);
        setCompanies(cRes.data.data.companies);
        setJobs(jRes.data.data.jobs);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const inRange = (dateValue: string | null | undefined) => {
    if (!dateValue) return true;
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return true;
    if (from && d < new Date(from)) return false;
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      if (d > end) return false;
    }
    return true;
  };

  const filteredTalents = talents.filter(t => inRange(t.registeredDate));
  const filteredCompanies = companies.filter(c => inRange(c.registeredDate));
  const filteredJobs = jobs.filter(j => inRange(j.datePosted));

  const downloadTalents = () => {
    const headers = ['Sl No', 'User ID', 'Name', 'Username', 'Email', 'Phone', 'WhatsApp', 'Country', 'City', 'Subscription Plan', 'Profile Completed', 'Status', 'Registered Date'];
    const rows = filteredTalents.map(t => [
      t.slNo, t.userId, wrap(t.name), t.username, t.email, t.phone, t.whatsapp,
      t.country, t.city, t.subscriptionPlan, t.profileCompleted ? 'Yes' : 'No', t.status,
      new Date(t.registeredDate).toLocaleDateString('en-GB'),
    ]);
    downloadCSV([headers, ...rows], `talent-report-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const downloadCompanies = () => {
    const headers = ['Sl No', 'Company Name', 'Contact Person', 'Email', 'Phone', 'Company Type', 'Website', 'Country', 'City', 'Trade License', 'Verified', 'Profile Completed', 'Status', 'Registered Date'];
    const rows = filteredCompanies.map(c => [
      c.slNo, wrap(c.companyName), wrap(c.name), c.email, c.phone,
      c.companyType || '', c.website || '', c.country, c.city,
      c.tradeLicense || '', c.isVerified ? 'Yes' : 'No',
      c.profileCompleted ? 'Yes' : 'No', c.status,
      new Date(c.registeredDate).toLocaleDateString('en-GB'),
    ]);
    downloadCSV([headers, ...rows], `company-report-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const downloadJobs = () => {
    const headers = ['Sl No', 'Job Title', 'Company Name', 'Status', 'Date Posted', 'Expire Date'];
    const rows = filteredJobs.map(j => [
      j.slNo, wrap(j.title), wrap(j.companyName), j.status,
      new Date(j.datePosted).toLocaleDateString('en-GB'),
      j.expireDate ? new Date(j.expireDate).toLocaleDateString('en-GB') : '',
    ]);
    downloadCSV([headers, ...rows], `job-report-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  if (loading) {
    return (
      <div className="-m-6 flex min-h-[320px] w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading reports</span>
        </div>
      </div>
    );
  }

  const selected = reportType === 'talents'
    ? { title: 'Talent report', count: filteredTalents.length, noun: 'talents', download: downloadTalents }
    : reportType === 'companies'
      ? { title: 'Company report', count: filteredCompanies.length, noun: 'companies', download: downloadCompanies }
      : reportType === 'jobs'
        ? { title: 'Job report', count: filteredJobs.length, noun: 'jobs', download: downloadJobs }
        : null;

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Report</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Report</h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">Reports</div>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-14 pt-7">
          <div className="mb-6 flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-[1_1_260px] max-w-[360px]">
              <label className={labelClass}>Report type</label>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)} className={`${fieldClass} cursor-pointer`}>
                <option value="">Select a report</option>
                <option value="talents">Talent report</option>
                <option value="companies">Company report</option>
                <option value="jobs">Job report</option>
              </select>
            </div>
            <div className="min-w-[170px] flex-[1_1_180px] max-w-[220px]">
              <label className={labelClass}>From</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={fieldClass} />
            </div>
            <div className="min-w-[170px] flex-[1_1_180px] max-w-[220px]">
              <label className={labelClass}>To</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={fieldClass} />
            </div>
          </div>

          {!selected ? (
            <div className="rounded-[28px] border-[3px] border-dashed border-[#0B1E6B] bg-[#FFEAF4] px-6 py-[70px] text-center">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B]">
                <BarChart3 className="h-[30px] w-[30px]" strokeWidth={2.2} />
              </span>
              <div className="mt-4 font-grotesque text-[26px] font-extrabold">No reports yet</div>
              <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#4A5588]">Choose a report type and a date range to see results here.</p>
            </div>
          ) : (
            <div className="rounded-[28px] border-[3px] border-dashed border-[#0B1E6B] bg-[#FFEAF4] px-6 py-[70px] text-center">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B]">
                <BarChart3 className="h-[30px] w-[30px]" strokeWidth={2.2} />
              </span>
              <div className="mt-4 font-grotesque text-[26px] font-extrabold">{selected.title}</div>
              <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#4A5588]">
                {selected.count} {selected.noun} in the selected range.
              </p>
              <button
                type="button"
                onClick={selected.download}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95"
              >
                <Download className="h-4 w-4" /> Download CSV
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}