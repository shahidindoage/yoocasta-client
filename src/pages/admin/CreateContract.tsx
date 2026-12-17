import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createContract } from '../../api/contracts.api';
import { getAdminJobs } from '../../api/admin.api';
import { getAdminJobApplications } from '../../api/admin.api';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

const cardClass = 'rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const CreateContract = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applications, setApplications] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApps, setLoadingApps] = useState(false);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState({
    projectName: '',
    contractStart: '',
    contractExpiry: '',
    usageDurationDays: '',
    usageDurationLabel: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getAdminJobs(1, 50, undefined, 'active')
      .then(res => setJobs(res.data.data.jobs))
      .catch(() => setError('Failed to load jobs'))
      .finally(() => setLoadingJobs(false));
  }, []);

  const loadApplications = async (jobId: string) => {
    setSelectedJobId(jobId);
    setSelected({});
    if (!jobId) { setApplications([]); return; }
    setLoadingApps(true);
    setError('');
    try {
      const res = await getAdminJobApplications(jobId);
      const all = res.data.data.applications || [];
      setApplications(all.filter((a: any) => a.status === 'SELECTED'));
    } catch {
      setApplications([]);
      setError('Failed to load applications for this job');
    } finally {
      setLoadingApps(false);
    }
  };

  const toggle = (applicationId: string) => {
    setSelected(prev => ({ ...prev, [applicationId]: !prev[applicationId] }));
  };

  const updateForm = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const formatDurationLabel = (days: number) => {
    if (days < 1) return '';
    if (days < 30) return days === 1 ? '1 day' : `${days} days`;
    const months = days / 30;
    if (months < 12) {
      const wholeMonths = Math.floor(months);
      const remDays = days - wholeMonths * 30;
      const monthPart = `${wholeMonths} month${wholeMonths > 1 ? 's' : ''}`;
      return remDays > 0 ? `${monthPart} ${remDays} day${remDays > 1 ? 's' : ''}` : monthPart;
    }
    const years = days / 365;
    const wholeYears = Math.floor(years);
    const remMonths = Math.round((years - wholeYears) * 12);
    const yearPart = `${wholeYears} year${wholeYears > 1 ? 's' : ''}`;
    return remMonths > 0 ? `${yearPart} ${remMonths} month${remMonths > 1 ? 's' : ''}` : yearPart;
  };

  const handleDateChange = (key: 'contractStart' | 'contractExpiry', value: string) => {
    const next = { ...form, [key]: value };
    if (next.contractStart && next.contractExpiry) {
      const start = new Date(next.contractStart);
      const expiry = new Date(next.contractExpiry);
      if (!isNaN(start.getTime()) && !isNaN(expiry.getTime()) && expiry > start) {
        const diffMs = expiry.getTime() - start.getTime();
        const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
        next.usageDurationDays = String(days);
        next.usageDurationLabel = formatDurationLabel(days);
      } else {
        next.usageDurationDays = '';
        next.usageDurationLabel = '';
      }
    } else {
      next.usageDurationDays = '';
      next.usageDurationLabel = '';
    }
    setForm(next);
  };

  const handleSubmit = async () => {
    setError('');
    const mappings = applications
      .filter(a => selected[a.id])
      .map(a => ({ talentUserId: a.talent.id, applicationId: a.id }));

    if (!selectedJobId) { setError('Please select a job'); return; }
    if (mappings.length === 0) { setError('Please select at least one talent'); return; }
    if (!form.contractStart || !form.contractExpiry) { setError('Contract start and expiry dates are required'); return; }

    setSubmitting(true);
    try {
      await createContract({
        jobId: selectedJobId,
        talentApplicationMappings: mappings,
        projectName: form.projectName || null,
        contractStart: form.contractStart,
        contractExpiry: form.contractExpiry,
        usageDurationDays: form.usageDurationDays ? Number(form.usageDurationDays) : undefined,
        usageDurationLabel: form.usageDurationLabel || undefined,
        notes: form.notes || undefined,
      });
      navigate('/admin/contracts');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create contract');
      setSubmitting(false);
    }
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

  return (
    <div className="-m-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <Link to="/admin/contracts" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to contracts
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Create contract</h1>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {error && (
            <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>
          )}

          <div className="flex flex-col gap-5">
            <div className={cardClass}>
              <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Job and contract</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Select job *</label>
                  <select
                    value={selectedJobId}
                    onChange={e => loadApplications(e.target.value)}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    <option value="">{loadingJobs ? 'Loading jobs...' : 'Select job...'}</option>
                    {jobs.map((j: any) => (
                      <option key={j.id} value={j.id}>{j.title} &mdash; {j.companyName}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Project name</label>
                  <input
                    type="text"
                    value={form.projectName}
                    onChange={e => updateForm('projectName', e.target.value)}
                    placeholder="e.g. Season 2 casting"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Contract start *</label>
                  <input
                    type="date"
                    value={form.contractStart}
                    onChange={e => handleDateChange('contractStart', e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Contract expiry *</label>
                  <input
                    type="date"
                    value={form.contractExpiry}
                    onChange={e => handleDateChange('contractExpiry', e.target.value)}
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Usage duration (days)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.usageDurationDays}
                    readOnly
                    title="Auto-calculated from start and expiry dates"
                    className={`${fieldClass} cursor-not-allowed bg-white/70`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Usage duration label</label>
                  <input
                    type="text"
                    value={form.usageDurationLabel}
                    readOnly
                    title="Auto-calculated from start and expiry dates"
                    className={`${fieldClass} cursor-not-allowed bg-white/70`}
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-4">
                  <label className={labelClass}>Notes</label>
                  <textarea
                    value={form.notes}
                    onChange={e => updateForm('notes', e.target.value)}
                    rows={4}
                    placeholder="Notes for this contract"
                    className={`${fieldClass} resize-y`}
                  />
                </div>
              </div>
            </div>

            <div className={cardClass}>
              <div className="mb-[18px] flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-grotesque text-[22px] font-extrabold">Select talents *</h2>
                {selectedJobId && (
                  <span className="rounded-full bg-white px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]">
                    {selectedCount} selected
                  </span>
                )}
              </div>

              {!selectedJobId ? (
                <p className="rounded-[18px] bg-white px-5 py-10 text-center text-sm font-bold text-[#4A5588]">Select a job to load its applicants.</p>
              ) : loadingApps ? (
                <p className="rounded-[18px] bg-white px-5 py-10 text-center text-sm font-bold text-[#4A5588]">Loading applicants...</p>
              ) : applications.length === 0 ? (
                <p className="rounded-[18px] bg-white px-5 py-10 text-center text-sm font-bold text-[#4A5588]">No selected talents for this job.</p>
              ) : (
                <div className="grid max-h-[480px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {applications.map((a: any) => (
                    <label
                      key={a.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-[14px] border-2 bg-white px-3.5 py-2.5 transition-colors ${
                        selected[a.id] ? 'border-[#FF4FA3]' : 'border-[#0B1E6B] hover:bg-[#FFEAF4]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={!!selected[a.id]}
                        onChange={() => toggle(a.id)}
                        className="h-[18px] w-[18px] accent-[#0B1E6B]"
                      />
                      <img
                        src={a.talent?.image || 'https://via.placeholder.com/80x80?text=No+Photo'}
                        alt={a.talent?.firstName}
                        className="h-10 w-10 rounded-[12px] bg-[#FFEAF4] object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold">
                          {a.talent?.firstName} {a.talent?.lastName || ''}
                        </p>
                        <p className="truncate text-xs text-[#4A5588]">
                          @{a.talent?.username} &middot; {a.roleTitle} &middot; {a.status?.replace(/_/g, ' ')}
                        </p>
                      </div>
                      {selected[a.id] && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C71E7B]" />}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[28px]">
              <span className="text-sm font-semibold text-white/80">Changes are saved when you press save</span>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
              >
                {submitting ? 'Creating...' : 'Create contract'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CreateContract;
