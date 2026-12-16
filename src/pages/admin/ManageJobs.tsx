import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAdminJobs, updateAdminJobStatus, getActiveCompanies, adminCreateJob, adminAddRole, uploadAdminJobImage } from '../../api/admin.api';
import { getJobOptions } from '../../api/job.api';
import { Search, Plus, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import RolesStep from '../recruiter/post-job/RolesStep';
import HtmlEditor from '../../components/HtmlEditor';

interface Job {
  slNo: number;
  id: string;
  title: string;
  companyName: string;
  datePosted: string;
  expireDate: string | null;
  status: string;
}

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const selectClass = `${inputClass} cursor-pointer`;
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const statusPillStyle = (status: string) => {
  const s = (status || '').toLowerCase();
  if (s === 'active' || s === 'approved') return 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]';
  if (s === 'rejected') return 'border-[#5B6285] bg-[#E7E8EF] text-[#5B6285]';
  return 'border-[#0B1E6B] bg-white text-[#0B1E6B]';
};

const ManageJobs = () => {
  const [view, setView] = useState<'list' | 'post'>('list');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState(0);

  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);

  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      const fetchJobs = async () => {
        setLoading(true);
        try {
          const res = await getAdminJobs(page, 20, search || undefined, filter || undefined);
          setJobs(res.data.data.jobs);
          setTotalPages(res.data.data.pagination.totalPages);
          setTotal(res.data.data.pagination.total);
        } catch {
          // handle
        } finally {
          setLoading(false);
        }
      };
      fetchJobs();
    }, 400);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [page, search, filter, refreshKey]);

  const handleStatusClick = (j: Job, e: React.MouseEvent<HTMLButtonElement>) => {
    if (openDropdownId === j.id) { setOpenDropdownId(null); setDropdownPos(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const dropdownWidth = 160;
    let left = rect.left;
    if (left + dropdownWidth > window.innerWidth) left = window.innerWidth - dropdownWidth - 8;
    setDropdownPos({ top: rect.bottom + 4, left });
    setOpenDropdownId(j.id);
  };

  const handleConfirmStatus = async (jobId: string, newStatus: 'APPROVED' | 'PENDING' | 'REJECTED') => {
    try {
      const res = await updateAdminJobStatus(jobId, newStatus);
      const { id, status: newStatusStr } = res.data.data;
      setJobs((prev) =>
        prev.map((j) => (j.id === id ? { ...j, status: newStatusStr } : j)),
      );
      setOpenDropdownId(null);
      setDropdownPos(null);
    } catch {
      // handle
    }
  };

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
      setOpenDropdownId(null);
      setDropdownPos(null);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  // ─── Post Job State ──────────────────────────────────────────────
  const [companies, setCompanies] = useState<any[]>([]);
  const [postStep, setPostStep] = useState(1);
  const [options, setOptions] = useState<any>(null);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState('');
  const [imageUploading, setImageUploading] = useState(false);

  const handleJobImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setPostError('Please select an image file'); return; }
    setImageUploading(true);
    setPostError('');
    try {
      const formData = new FormData();
      formData.append('jobImage', file);
      const res = await uploadAdminJobImage(formData);
      updateJobData({ image: res.data.data.url });
    } catch {
      setPostError('Image upload failed');
    } finally {
      setImageUploading(false);
    }
  };
  const [jobData, setJobData] = useState({
    companyId: '',
    castingService: 'portal',
    title: '',
    subTitle: '',
    description: '',
    usage: '',
    categoryId: '',
    projectTypeId: '',
    paymentInfo: '',
    castingCityId: '',
    castingCountryId: '',
    castingDates: [] as string[],
    lastDateToApply: '',
    shootingCityId: '',
    shootingCountryId: '',
    shootingDates: [] as string[],
    image: '',
  });

  const [rolesData, setRolesData] = useState<any[]>([]);

  useEffect(() => {
    if (view !== 'post') return;
    setOptionsLoading(true);
    Promise.all([
      getActiveCompanies(),
      getJobOptions(),
    ])
      .then(([compRes, optRes]) => {
        setCompanies(compRes.data.data);
        setOptions(optRes.data.data);
        setOptionsLoading(false);
      })
      .catch(() => {
        setPostError('Failed to load data');
        setOptionsLoading(false);
      });
  }, [view]);

  const handlePostNext = () => {
    if (!jobData.title || !jobData.categoryId || !jobData.paymentInfo) {
      setPostError('Please fill in all required job fields.');
      return;
    }
    setPostError('');
    setPostStep(2);
  };

  const handlePostBack = () => setPostStep(1);

  const handlePostSubmit = async () => {
    if (!jobData.companyId) {
      setPostError('Please select a company.');
      return;
    }
    try {
      setSubmitting(true);
      setPostError('');

      const res = await adminCreateJob({
        companyId: jobData.companyId,
        ...jobData,
        castingService: 'manual',
        castingDates: jobData.castingDates.length > 0 ? jobData.castingDates : null,
        shootingDates: jobData.shootingDates.length > 0 ? jobData.shootingDates : null,
      });
      const newJobId = res.data.data.id;

      for (const role of rolesData) {
        await adminAddRole(newJobId, {
          ...role,
          languageIds: role.languageIds.length > 0 ? role.languageIds : null,
          dialectIds: role.dialectIds.length > 0 ? role.dialectIds : null,
          experience: role.experience.length > 0 ? role.experience : null,
        });
      }

      setPostStep(1);
      setJobData({
        companyId: '',
        castingService: 'portal',
        title: '',
        subTitle: '',
        description: '',
        usage: '',
        categoryId: '',
        projectTypeId: '',
        paymentInfo: '',
        castingCityId: '',
        castingCountryId: '',
        castingDates: [],
        lastDateToApply: '',
        shootingCityId: '',
        shootingCountryId: '',
        shootingDates: [],
        image: '',
      });
      setRolesData([]);
      setView('list');
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      setPostError(err.response?.data?.message || 'Failed to post job');
      setSubmitting(false);
    }
  };

  const [castingDateWarn, setCastingDateWarn] = useState('');
  const [shootingDateWarn, setShootingDateWarn] = useState('');

  const handleAddCastingDate = () => {
    const input = document.getElementById('adminNewCastingDate') as HTMLInputElement;
    const val = input?.value;
    if (!val) return;
    if (jobData.lastDateToApply && new Date(val) <= new Date(jobData.lastDateToApply)) {
      setCastingDateWarn('Casting Date must be after the Last Date To Apply.');
      return;
    }
    setCastingDateWarn('');
    if (!jobData.castingDates.includes(val)) {
      updateJobData({ castingDates: [...jobData.castingDates, val] });
    }
    input.value = '';
  };

  const handleAddShootingDate = () => {
    const input = document.getElementById('adminNewShootingDate') as HTMLInputElement;
    const val = input?.value;
    if (!val) return;
    if (jobData.lastDateToApply && new Date(val) <= new Date(jobData.lastDateToApply)) {
      setShootingDateWarn('Shoot Date must be after the Last Date To Apply.');
      return;
    }
    setShootingDateWarn('');
    if (!jobData.shootingDates.includes(val)) {
      updateJobData({ shootingDates: [...jobData.shootingDates, val] });
    }
    input.value = '';
  };

  const handleRemoveDate = (field: 'castingDates' | 'shootingDates', index: number) => {
    const newDates = [...jobData[field]];
    newDates.splice(index, 1);
    updateJobData({ [field]: newDates });
  };

  const updateJobData = (updates: any) => setJobData((prev) => ({ ...prev, ...updates }));

  const pageCircle =
    'flex h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-full text-[13px] font-extrabold transition-colors';
  const pageInactive = 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]';
  const pageDisabled = 'cursor-not-allowed border-2 border-[#0B1E6B]/25 text-[#4A5588]/60';

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero band */}
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <span className="text-[13px] font-bold text-[#4A5588]">Admin / Jobs</span>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B]">
              {view === 'list' ? 'Jobs' : 'Post a New Job'}
            </h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">
              {view === 'list' ? `${total.toLocaleString('en-US')} total jobs` : 'Admin creates a job under a company'}
            </div>
          </div>
          {view === 'list' ? (
            <button
              type="button"
              onClick={() => setView('post')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} /> Post Job
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setView('list')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.4} /> Back to Jobs
            </button>
          )}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {view === 'list' ? (
            <>
              {/* Toolbar */}
              <div className="mb-[18px] flex flex-wrap items-center gap-3">
                <div className="relative w-full max-w-[360px] flex-[1_1_240px]">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B1E6B]" strokeWidth={2.2} />
                  <input
                    type="text"
                    placeholder="Search jobs..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="w-full rounded-full border-2 border-[#0B1E6B] bg-white py-[9px] pl-11 pr-4 text-sm text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/70 focus:border-[#FF4FA3]"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: '', label: 'All' },
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                    { value: 'rejected', label: 'Rejected' },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => { setFilter(opt.value); setPage(1); }}
                      className={`cursor-pointer rounded-full px-4 py-2 text-[13px] font-extrabold transition-colors ${
                        filter === opt.value
                          ? 'bg-[#FF4FA3] text-[#0B1E6B]'
                          : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table */}
              <div className="overflow-hidden overflow-x-auto rounded-[24px] border-2 border-[#0B1E6B] bg-white">
                <table className="w-full min-w-[860px] border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#0B1E6B] text-white">
                      {['No', 'Job Title', 'Company Name', 'Date Posted', 'Expire Date', 'Action', 'Status'].map((h) => (
                        <th key={h} className={`whitespace-nowrap px-4 py-3.5 text-[12px] font-extrabold uppercase tracking-[1px] ${h === 'Action' || h === 'Status' ? 'text-center' : 'text-left'}`}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-14">
                          <div className="flex flex-col items-center gap-4">
                            <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                            <span className="text-sm font-bold text-[#4A5588]">Loading jobs...</span>
                          </div>
                        </td>
                      </tr>
                    ) : jobs.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-sm font-bold text-[#4A5588]">
                          No jobs found
                        </td>
                      </tr>
                    ) : (
                      jobs.map((j, idx) => (
                        <tr key={j.id} className={`border-t border-[#0B1E6B]/15 text-[#0B1E6B] ${idx % 2 === 1 ? 'bg-[#FFEAF4]/40' : ''}`}>
                          <td className="px-4 py-3.5 text-[#4A5588]">{j.slNo}</td>
                          <td className="px-4 py-3.5">
                            <Link to={`/jobs/${j.id}`} target="_blank" className="font-extrabold text-[#0B1E6B] transition-colors hover:text-[#C71E7B]">
                              {j.title}
                            </Link>
                          </td>
                          <td className="px-4 py-3.5 text-[#4A5588]">{j.companyName}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#4A5588]">
                            {new Date(j.datePosted).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#4A5588]">
                            {j.expireDate
                              ? new Date(j.expireDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                              : '—'}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap items-center justify-center gap-1.5">
                              <Link
                                to={`/admin/jobs/${j.id}/applications`}
                                className="inline-block cursor-pointer rounded-full bg-[#FFEAF4] px-3.5 py-1.5 text-[12px] font-extrabold text-[#C71E7B] transition hover:brightness-95"
                              >
                                Applications
                              </Link>
                              <Link
                                to={`/admin/jobs/${j.id}/payment`}
                                className="inline-block cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                              >
                                Payment
                              </Link>
                              <Link
                                to={`/admin/jobs/${j.id}/edit`}
                                className="inline-block cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                              >
                                Edit
                              </Link>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <button
                              onClick={(e) => handleStatusClick(j, e)}
                              className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[12px] font-extrabold lowercase transition-opacity hover:opacity-85 ${statusPillStyle(j.status)}`}
                            >
                              {j.status}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Status dropdown */}
              {dropdownPos && (
                <div
                  ref={dropdownRef}
                  style={{ position: 'fixed', top: dropdownPos.top, left: dropdownPos.left, zIndex: 9999 }}
                  className="min-w-[160px] rounded-2xl border-2 border-[#0B1E6B] bg-white p-2 shadow-[0_18px_40px_rgba(11,30,107,0.25)]"
                >
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleConfirmStatus(openDropdownId!, 'APPROVED')}
                      className="w-full cursor-pointer rounded-[10px] px-3 py-2 text-left text-xs font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                    >
                      Active
                    </button>
                    <button
                      onClick={() => handleConfirmStatus(openDropdownId!, 'PENDING')}
                      className="w-full cursor-pointer rounded-[10px] px-3 py-2 text-left text-xs font-extrabold text-[#4A5588] transition-colors hover:bg-[#FFEAF4]"
                    >
                      Inactive
                    </button>
                    <button
                      onClick={() => handleConfirmStatus(openDropdownId!, 'REJECTED')}
                      className="w-full cursor-pointer rounded-[10px] px-3 py-2 text-left text-xs font-extrabold text-[#5B6285] transition-colors hover:bg-[#FFEAF4]"
                    >
                      Rejected
                    </button>
                  </div>
                </div>
              )}

              {/* Pagination */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-[#4A5588]">
                  Showing {total === 0 ? 0 : (page - 1) * 20 + 1} to {Math.min(total, page * 20)} of {total.toLocaleString('en-US')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className={`${pageCircle} ${page <= 1 ? pageDisabled : pageInactive}`}
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2.4} />
                  </button>

                  {(() => {
                    const pages: (number | string)[] = [];
                    const tot = totalPages;
                    const current = page;
                    if (tot <= 7) {
                      for (let i = 1; i <= tot; i++) pages.push(i);
                    } else {
                      let start = current - 2;
                      let end = current + 2;
                      if (start < 1) { end += (1 - start); start = 1; }
                      if (end > tot) { start -= (end - tot); end = tot; }
                      start = Math.max(1, start);
                      end = Math.min(tot, end);
                      if (start > 1) { pages.push(1); if (start > 2) pages.push('...'); }
                      for (let i = start; i <= end; i++) pages.push(i);
                      if (end < tot) { if (end < tot - 1) pages.push('...'); pages.push(tot); }
                    }
                    return pages.map((p, idx) =>
                      p === '...' ? (
                        <span key={`ellipsis-${idx}`} className={`${pageCircle} ${pageInactive} cursor-default`}>
                          …
                        </span>
                      ) : (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPage(p as number)}
                          className={`${pageCircle} ${page === p ? 'bg-[#0B1E6B] text-white' : pageInactive}`}
                        >
                          {p}
                        </button>
                      ),
                    );
                  })()}

                  <button
                    type="button"
                    aria-label="Next page"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className={`${pageCircle} ${page >= totalPages ? pageDisabled : pageInactive}`}
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
                  </button>
                </div>
              </div>
            </>
          ) : optionsLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
              <span className="mt-5 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading form</span>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">
                  {postStep === 1 ? 'Step 1 · Job information' : 'Step 2 · Roles'}
                </div>
                <div className="rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-2 text-xs font-extrabold text-[#0B1E6B]">
                  Step {postStep} of {jobData.castingService === 'manual' ? 1 : 2}
                </div>
              </div>

              {postError && (
                <div className="rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">
                  {postError}
                </div>
              )}

              {/* Company Selection */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border-2 border-[#0B1E6B] bg-white p-5">
                  <label htmlFor="admin-job-company" className={labelClass}>Select Company *</label>
                  <select
                    id="admin-job-company"
                    value={jobData.companyId}
                    onChange={(e) => updateJobData({ companyId: e.target.value })}
                    className={selectClass}
                  >
                    <option value="">Select a company...</option>
                    {companies.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName} ({c.name})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-[24px] border-2 border-[#0B1E6B] bg-white p-5">
                  <span className={labelClass}>Casting Service</span>
                  <div className="rounded-[14px] bg-[#FFEAF4] px-4 py-[13px] text-[15px] font-extrabold text-[#0B1E6B]">
                    Manual
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border-2 border-[#0B1E6B] bg-white">
                {postStep === 1 && (
                  <div className="space-y-8 p-5 sm:p-7">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="md:col-span-2">
                        <span className={labelClass}>Casting Service</span>
                        <div className="rounded-[14px] bg-[#FFEAF4] px-4 py-[13px] text-[15px] font-extrabold text-[#0B1E6B]">
                          Manual
                        </div>
                      </div>
                      <div>
                        <label htmlFor="admin-job-title" className={labelClass}>Job Title *</label>
                        <input
                          id="admin-job-title"
                          name="title" value={jobData.title}
                          onChange={(e) => updateJobData({ title: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-job-subtitle" className={labelClass}>Job Sub Title *</label>
                        <input
                          id="admin-job-subtitle"
                          name="subTitle" value={jobData.subTitle}
                          onChange={(e) => updateJobData({ subTitle: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <span className={labelClass}>Description *</span>
                        <HtmlEditor
                          value={jobData.description}
                          onChange={(html) => updateJobData({ description: html })}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="admin-job-image" className={labelClass}>Job Image</label>
                        <div className="flex items-center gap-4">
                          <input
                            id="admin-job-image"
                            type="file"
                            accept="image/*"
                            onChange={handleJobImageUpload}
                            className="w-full cursor-pointer rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-3 text-sm text-[#0B1E6B] outline-none transition-colors file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#FF4FA3] file:px-4 file:py-1.5 file:text-xs file:font-extrabold file:text-[#0B1E6B] focus:border-[#FF4FA3]"
                          />
                          {imageUploading && <span className="whitespace-nowrap text-xs font-bold text-[#C71E7B] animate-pulse">Uploading...</span>}
                        </div>
                        {jobData.image && (
                          <div className="mt-2">
                            <img src={jobData.image} alt="Job" className="h-28 w-auto rounded-2xl border-2 border-[#0B1E6B] object-contain" />
                            <button type="button" onClick={() => updateJobData({ image: '' })} className="mt-1 cursor-pointer text-[11px] font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                          </div>
                        )}
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="admin-job-usage" className={labelClass}>Usage *</label>
                        <input
                          id="admin-job-usage"
                          name="usage" value={jobData.usage}
                          onChange={(e) => updateJobData({ usage: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-job-category" className={labelClass}>Category *</label>
                        <select
                          id="admin-job-category"
                          name="categoryId" value={jobData.categoryId}
                          onChange={(e) => updateJobData({ categoryId: e.target.value })}
                          className={selectClass}
                        >
                          <option value="">Select Category...</option>
                          {options?.categories?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="admin-job-project-type" className={labelClass}>Project Type *</label>
                        <select
                          id="admin-job-project-type"
                          name="projectTypeId" value={jobData.projectTypeId}
                          onChange={(e) => updateJobData({ projectTypeId: e.target.value })}
                          className={selectClass}
                        >
                          <option value="">Select Project Type...</option>
                          {options?.projectTypes?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="admin-job-payment" className={labelClass}>Payment Info *</label>
                        <select
                          id="admin-job-payment"
                          name="paymentInfo" value={jobData.paymentInfo}
                          onChange={(e) => updateJobData({ paymentInfo: e.target.value })}
                          className={selectClass}
                        >
                          <option value="">Select...</option>
                          <option value="paid">Paid</option>
                          <option value="unpaid">Unpaid</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="admin-job-last-date" className={labelClass}>Last Date To Apply *</label>
                        <input
                          id="admin-job-last-date"
                          type="date"
                          name="lastDateToApply" value={jobData.lastDateToApply}
                          onChange={(e) => updateJobData({ lastDateToApply: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-8 border-t-2 border-[#0B1E6B]/10 pt-8 md:grid-cols-2">
                      <div className="space-y-5">
                        <h3 className="m-0 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Casting Location & Dates</h3>
                        <div>
                          <label htmlFor="admin-casting-country" className={labelClass}>Country</label>
                          <select
                            id="admin-casting-country"
                            name="castingCountryId" value={jobData.castingCountryId}
                            onChange={(e) => updateJobData({ castingCountryId: e.target.value })}
                            className={selectClass}
                          >
                            <option value="">Select...</option>
                            {options?.countries?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="admin-casting-city" className={labelClass}>City</label>
                          <select
                            id="admin-casting-city"
                            name="castingCityId" value={jobData.castingCityId}
                            onChange={(e) => updateJobData({ castingCityId: e.target.value })}
                            className={selectClass}
                          >
                            <option value="">Select...</option>
                            {options?.cities?.filter((c: any) => !jobData.castingCountryId || c.countryId === jobData.castingCountryId)
                              .map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="adminNewCastingDate" className={labelClass}>Casting Dates *</label>
                          <div className="flex gap-2">
                            <input id="adminNewCastingDate" type="date" min={jobData.lastDateToApply || undefined}
                              className={`${inputClass} flex-1`} />
                            <button type="button" onClick={handleAddCastingDate}
                              className="shrink-0 cursor-pointer rounded-full bg-[#FF4FA3] px-5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95">Add</button>
                          </div>
                          {castingDateWarn && <p className="m-0 text-[11px] font-bold text-[#C71E7B]">{castingDateWarn}</p>}
                          <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.castingDates.map((date: string, i: number) => (
                              <span key={i} className="flex items-center gap-2 rounded-full bg-[#FFEAF4] px-3 py-1 text-xs font-extrabold text-[#0B1E6B]">
                                {date}
                                <button type="button" onClick={() => handleRemoveDate('castingDates', i)}
                                  className="cursor-pointer font-extrabold text-[#C71E7B]">&times;</button>
                              </span>
                            ))}
                          </div>
                          <p className="m-0 text-[11px] leading-relaxed text-[#4A5588]">
                            Note: Please add all casting dates for this job. Click &ldquo;Add&rdquo; after selecting a date. You can remove any date by clicking the &times; button.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-5">
                        <h3 className="m-0 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Shoot / Project Location</h3>
                        <div>
                          <label htmlFor="admin-shoot-country" className={labelClass}>Country *</label>
                          <select
                            id="admin-shoot-country"
                            name="shootingCountryId" value={jobData.shootingCountryId}
                            onChange={(e) => updateJobData({ shootingCountryId: e.target.value })}
                            className={selectClass}
                          >
                            <option value="">Select...</option>
                            {options?.countries?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="admin-shoot-city" className={labelClass}>City</label>
                          <select
                            id="admin-shoot-city"
                            name="shootingCityId" value={jobData.shootingCityId}
                            onChange={(e) => updateJobData({ shootingCityId: e.target.value })}
                            className={selectClass}
                          >
                            <option value="">Select...</option>
                            {options?.cities?.filter((c: any) => !jobData.shootingCountryId || c.countryId === jobData.shootingCountryId)
                              .map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="adminNewShootingDate" className={labelClass}>Shoot Dates *</label>
                          <div className="flex gap-2">
                            <input id="adminNewShootingDate" type="date" min={jobData.lastDateToApply || undefined}
                              className={`${inputClass} flex-1`} />
                            <button type="button" onClick={handleAddShootingDate}
                              className="shrink-0 cursor-pointer rounded-full bg-[#FF4FA3] px-5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95">Add</button>
                          </div>
                          {shootingDateWarn && <p className="m-0 text-[11px] font-bold text-[#C71E7B]">{shootingDateWarn}</p>}
                          <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.shootingDates.map((date: string, i: number) => (
                              <span key={i} className="flex items-center gap-2 rounded-full bg-[#FFEAF4] px-3 py-1 text-xs font-extrabold text-[#0B1E6B]">
                                {date}
                                <button type="button" onClick={() => handleRemoveDate('shootingDates', i)}
                                  className="cursor-pointer font-extrabold text-[#C71E7B]">&times;</button>
                              </span>
                            ))}
                          </div>
                          <p className="m-0 text-[11px] leading-relaxed text-[#4A5588]">
                            Note: Please add all shoot / project dates for this job. Click &ldquo;Add&rdquo; after selecting a date. You can remove any date by clicking the &times; button.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-6">
                      <button
                        type="button"
                        onClick={handlePostNext}
                        className="cursor-pointer rounded-full bg-[#FF4FA3] px-8 py-3.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                      >
                        Next Step &rarr;
                      </button>
                    </div>
                  </div>
                )}
                {postStep === 2 && (
                  <div className="p-5 sm:p-7">
                    <RolesStep
                      roles={rolesData}
                      setRoles={setRolesData}
                      jobPaymentInfo={jobData.paymentInfo}
                      options={options}
                      onBack={handlePostBack}
                      onSubmit={handlePostSubmit}
                      submitting={submitting}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ManageJobs;
