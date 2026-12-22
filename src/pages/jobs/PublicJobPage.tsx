import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, MapPin, Eye, Clock, Wallet, SearchX, Hourglass, Ban } from 'lucide-react';
import { getPublicJobById } from '../../api/job.api';
import { getMyApplications } from '../../api/application.api';
import { getMyProfile } from '../../api/profile.api';
import { useAuthStore } from '../../store/authStore';
import ApplicationPopup from '../../components/ApplicationPopup';

const formatDate = (d: string | Date) => {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const parseJsonArray = (val: string | null | undefined | any[]): string[] => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const CATEGORY_IMAGES: Record<string, string> = {
  'Actors & Extras': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/actors_image.jpg',
  'Dancers': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/category.jpg',
  'Models': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/WhatsApp_Image_2024-10-11_at_3_22_56_PM.jpeg',
  'Photographers': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/2892613_8705625.jpg',
  'Makeup & Hairstylists': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/makeup.jpg',
  'Singers': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/singers.jpg',
  'Directors': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/Directors.jpg',
  'Cinematographers / Videographers': 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/Videographers.jpg',
};

const DEFAULT_CATEGORY_IMAGE = 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/category/pexels-bertellifotografia-2608515.jpg';

const getCategoryImage = (categoryName: string) => {
  return CATEGORY_IMAGES[categoryName] || DEFAULT_CATEGORY_IMAGE;
};

const PAYMENT_TYPE_ALIAS: Record<string, string> = {
  per_hour: 'per_hour',
  per_hour_pay: 'per_hour',
  per_day: 'per_day',
  per_day_pay: 'per_day',
  per_week: 'per_week',
  per_month: 'per_month',
  per_month_pay: 'per_month',
  package: 'package',
  package_pay: 'package',
};

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  per_hour: 'Per hour',
  per_day: 'Per day',
  per_week: 'Per week',
  per_month: 'Per month',
  package: 'Fixed package',
};

const formatPaymentType = (type?: string) => {
  if (!type) return '—';
  const key = PAYMENT_TYPE_ALIAS[type] || type;
  return PAYMENT_TYPE_LABELS[key] || type.replace(/_/g, ' ');
};

const isMoneyLabel = (label: string) => /budget|total|fee|amount/i.test(label);
const formatMoney = (value: number) => `AED ${value.toLocaleString()}`;

const getPaymentRows = (role: any): { label: string; value: string }[] => {
  if (!role) return [];
  const payment = role.payment;
  if (!payment) {
    return role.paymentInfo ? [{ label: 'Payment', value: String(role.paymentInfo) }] : [];
  }
  const t = PAYMENT_TYPE_ALIAS[role.paymentType] || role.paymentType;
  let rows: { label: string; value: number | null | undefined }[] = [];
  switch (t) {
    case 'per_hour':
      rows = [
        { label: 'Hours / Day', value: payment.hourPerDay },
        { label: 'Budget / Hour', value: payment.hourBudgetPerHour },
        { label: 'No. of Days', value: payment.hourNoOfDays },
      ];
      break;
    case 'per_day':
      rows = [
        { label: 'Full Day', value: payment.dayFullDay },
        { label: 'Half Day', value: payment.dayHalfDay },
        { label: 'Budget Full Day', value: payment.dayBudgetFullDay },
        { label: 'Budget Half Day', value: payment.dayBudgetHalfDay },
        { label: 'Total Budget', value: payment.dayTotalBudget },
      ];
      break;
    case 'per_week':
      rows = [
        { label: 'No. of Weeks', value: payment.weekNoOfWeek },
        { label: 'Days / Week', value: payment.weekDaysPerWeek },
        { label: 'Budget / Week', value: payment.weekBudgetPerWeek },
      ];
      break;
    case 'per_month':
      rows = [
        { label: 'No. of Months', value: payment.monthNoOfMonth },
        { label: 'Days / Month', value: payment.monthDayPerMonth },
        { label: 'Budget / Month', value: payment.monthBudgetPerMonth },
      ];
      break;
    case 'package':
      rows = [
        { label: 'Budget Full Day', value: payment.packageBudgetFullDay },
        { label: 'Budget Half Day', value: payment.packageBudgetHalfDay },
        { label: 'Total Budget', value: payment.packageTotalBudget },
        { label: 'Talent Total', value: payment.packageTotalTalent },
      ];
      break;
  }
  return rows
    .filter(r => r.value != null && r.value !== 0)
    .map(r => ({
      label: r.label,
      value: isMoneyLabel(r.label) ? formatMoney(r.value as number) : String(r.value),
    }));
};

const getRoleTiles = (role: any, isExpired: boolean): { label: string; value: string }[] => {
  if (!role) return [];
  const experience = parseJsonArray(role.experience);
  const ageLabel = role.ageMin && role.ageMax
    ? `${role.ageMin}–${role.ageMax} years`
    : role.ageMin
      ? `${role.ageMin}+ years`
      : role.ageMax
        ? `Up to ${role.ageMax} years`
        : 'Any';
  const locationCity = role.locationCity?.name
    ? `${role.locationCity.name}${role.locationCity.country?.name ? `, ${role.locationCity.country.name}` : ''}`
    : '';
  const locationCountries = role.locationCountryNames
    || (role.locationCountry && !String(role.locationCountry).trim().startsWith('[') ? role.locationCountry : '');
  const location = [locationCity, locationCountries].filter(Boolean).join(', ') || 'Anywhere from the UAE';

  const tiles: { label: string; value: string }[] = [
    { label: 'Gender', value: role.gender || 'Any' },
    { label: 'Age', value: ageLabel },
    { label: 'Ethnicity', value: role.ethnicityAll ? 'Any' : role.ethnicityNames || 'Any' },
    { label: 'Nationality', value: role.nationalityAll ? 'Any' : role.nationalityNames || 'Any' },
    { label: 'Experience', value: role.experienceAll ? 'Any' : experience.length ? experience.join(', ') : 'Any' },
    { label: 'Language', value: role.languageNames || 'Any' },
    ...(!isExpired ? [{ label: 'Location can apply', value: location }] : []),
    { label: 'Payment type', value: role.payment ? formatPaymentType(role.paymentType) : 'Unpaid' },
  ];
  if (role.dialectNames) tiles.push({ label: 'Dialects', value: role.dialectNames });
  if (role.noOfCast) tiles.push({ label: 'Openings', value: String(role.noOfCast) });
  return tiles;
};

const PublicJobPage = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const { user } = useAuthStore();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyRole, setApplyRole] = useState<any>(null);
  const [appliedRoleIds, setAppliedRoleIds] = useState<string[]>([]);
  const [limitReached, setLimitReached] = useState(false);
  const [userPlan, setUserPlan] = useState<string | null>(null);
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const [shareCopied, setShareCopied] = useState(false);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (!jobId) return;
    if (hasFetched.current) return;
    hasFetched.current = true;

    getPublicJobById(jobId)
      .then(res => setJob(res.data.data))
      .catch((err) => {
        const msg = err?.response?.data?.message || 'Job not found or has been removed';
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, [jobId]);

  useEffect(() => {
    if (!user || user.role !== 'TALENT') return;
    Promise.all([getMyApplications(), getMyProfile()]).then(([appsRes, profileRes]) => {
      const apps = appsRes.data.data || [];
      const roleIds = apps.map((a: any) => a.roleId);
      setAppliedRoleIds(roleIds);
      const plan = profileRes.data.data?.subscription?.plan;
      setUserPlan(plan?.name || 'Basic');
      const maxJobsPerMonth = plan?.maxJobsPerMonth ?? 1;
      if (maxJobsPerMonth < 999) {
        const now = new Date();
        const thisMonthCount = apps.filter((a: any) => {
          const d = new Date(a.createdAt);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;
        if (thisMonthCount >= maxJobsPerMonth) setLimitReached(true);
      }
    }).catch(console.error);
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-white">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
        <p className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading job details</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="max-w-md space-y-5 rounded-[32px] border-2 border-[#0B1E6B] bg-white p-8 text-center">
          <SearchX className="mx-auto h-10 w-10 text-[#C71E7B]" />
          <p className="inline-block rounded-xl bg-[#FFEAF4] px-4 py-2 text-sm font-bold text-[#C71E7B]">{error}</p>
          <Link
            to="/browse-jobs"
            className="block rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform active:scale-95 hover:-translate-y-0.5"
          >
            Browse jobs
          </Link>
        </div>
      </div>
    );
  }

  if (!job) return null;

  const backTo = user?.role === 'RECRUITER' ? '/dashboard/recruiter/jobs' : '/browse-jobs';
  const backLabel = user?.role === 'RECRUITER' ? 'Back to Manage Jobs' : 'Browse jobs';

  if (user?.role !== 'ADMIN') {
    if (job.status === 'PENDING') {
      return (
        <StatusMessage
          icon={<Hourglass className="h-10 w-10 text-[#FF4FA3]" />}
          title="Awaiting Approval"
          message="This job posting is currently under review."
          backTo={backTo}
          backLabel={backLabel}
        />
      );
    }
    if (job.status === 'REJECTED') {
      return (
        <StatusMessage
          icon={<Ban className="h-10 w-10 text-[#C71E7B]" />}
          title="Job Not Approved"
          message="This job posting has not been approved."
          backTo={backTo}
          backLabel={backLabel}
        />
      );
    }
  }

  const isExpired = job.lastDateToApply && new Date(job.lastDateToApply) < new Date();
  const isTalent = user?.role === 'TALENT';
  const castingDates = parseJsonArray(job.castingDates).filter(Boolean);
  const shootingDates = parseJsonArray(job.shootingDates).filter(Boolean);
  const totalOpenings = job.roles?.reduce((sum: number, r: any) => sum + (r.noOfCast || 0), 0) || 0;
  const totalApplications = job.roles?.reduce((sum: number, r: any) => sum + (r._count?.applications || 0), 0) || 0;
  const catName = job.category?.name || '';
  const createdAt = job.createdAt || job.postedDate;
  const views = job.views || job._count?.views || 0;
  const location = job.castingCity
    ? `${job.castingCity.name}${job.castingCity.country ? `, ${job.castingCity.country.name}` : ''}`
    : 'Location TBC';
  const heroMeta = [location, catName || 'Casting', `${totalOpenings} open position${totalOpenings === 1 ? '' : 's'}`, `${views} views`].join(' · ');

  const selectedRole = job.roles?.[selectedRoleIndex];
  const feeRows = selectedRole ? getPaymentRows(selectedRole) : [];
  const roleTiles = selectedRole ? getRoleTiles(selectedRole, isExpired) : [];
  const roleAge = selectedRole
    ? selectedRole.ageMin && selectedRole.ageMax
      ? `${selectedRole.ageMin}–${selectedRole.ageMax} years`
      : selectedRole.ageMin
        ? `${selectedRole.ageMin}+ years`
        : selectedRole.ageMax
          ? `Up to ${selectedRole.ageMax} years`
          : ''
    : '';
  const roleHeader = selectedRole
    ? [selectedRole.gender, roleAge, selectedRole.title || `Role ${selectedRoleIndex + 1}`].filter(Boolean).join(' · ')
    : '';

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: job.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
      } catch {
        /* clipboard unavailable */
      }
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-white font-jakarta text-[#0B1E6B] selection:bg-[#FF4FA3]/30">
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-4 pb-16 pt-12 sm:px-8 lg:px-20 sm:pb-[100px] sm:pt-16">
          <p className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Job details</p>
          <h1 className="mt-3 max-w-5xl font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {job.title || 'Untitled Casting'}
          </h1>
          <p className="mt-4 max-w-[620px] text-base leading-[1.6] text-white sm:mt-[18px] sm:text-lg">{heroMeta}</p>

          {(userPlan || '').toLowerCase() === 'basic' && (
            <div className="mt-8 flex max-w-[620px] flex-col items-start justify-between gap-4 rounded-[28px] bg-[#FFEAF4] p-6 text-[#0B1E6B] sm:flex-row sm:items-center">
              <div>
                <p className="text-[12px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Premium</p>
                <h2 className="mt-1 font-grotesque text-xl font-extrabold leading-tight">Unlock more with Premium</h2>
                <p className="mt-1 text-sm font-medium text-[#4A5588]">Unlimited applications and advanced features.</p>
              </div>
              <Link
                to="/subscription-plans"
                className="whitespace-nowrap rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform active:scale-95 hover:-translate-y-0.5"
              >
                Upgrade plan
              </Link>
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-8 px-4 pb-24 pt-14 sm:px-8 lg:px-20">
          {/* ─── LEFT COLUMN ─── */}
          <div className="w-full min-w-0 lg:flex-1">
            <div className="h-[260px] overflow-hidden rounded-[32px] bg-[#0B1E6B] sm:h-[340px]">
              <img
                src={job.image || getCategoryImage(catName)}
                alt={catName || 'Casting'}
                onError={(e) => {
                  const fallback = getCategoryImage(catName);
                  if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                }}
                className="h-full w-full object-cover object-[40%_40%]"
              />
            </div>

            <div className="mt-[22px] flex flex-wrap items-center gap-2.5 text-sm font-bold">
              <span className="rounded-full bg-[#FFEAF4] px-[18px] py-[9px]">Applications {totalApplications}</span>
              <span className="rounded-full bg-[#FFEAF4] px-[18px] py-[9px]">Posted {createdAt ? formatDate(createdAt) : '—'}</span>
              <span className="rounded-full bg-[#FFEAF4] px-[18px] py-[9px]">Views {views}</span>
              <button
                type="button"
                onClick={handleShare}
                className="rounded-full border-2 border-[#0B1E6B] px-[18px] py-[7px] transition-colors hover:bg-[#FFEAF4]"
              >
                {shareCopied ? 'Link copied' : 'Share'}
              </button>
            </div>

            <div className="mt-6 text-base leading-[1.75] text-[#0B1E6B]">
              {job.subTitle && <p className="font-bold">{job.subTitle}</p>}
              {job.description && (
                <div
                  className="[&_a]:text-[#C71E7B] [&_a]:underline [&_h1]:text-xl [&_h1]:font-extrabold [&_h2]:text-lg [&_h2]:font-extrabold [&_h3]:text-base [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_strong]:font-extrabold [&_ul]:list-disc [&_ul]:pl-5"
                  dangerouslySetInnerHTML={{ __html: job.description }}
                />
              )}
              {job.usage && (
                <p className="mt-4 text-sm font-semibold text-[#4A5588]">
                  Usage: <span className="font-extrabold text-[#0B1E6B]">{job.usage}</span>
                </p>
              )}
            </div>

            {isTalent && feeRows.length > 0 && (
              <div className="mt-8 rounded-[28px] bg-[#FFEAF4] p-6 sm:px-[30px] sm:py-7">
                <h2 className="font-grotesque text-2xl font-extrabold">Fees</h2>
                <div className="mt-2.5">
                  {feeRows.map((row, idx) => (
                    <div
                      key={`${row.label}-${idx}`}
                      className={`flex justify-between gap-3 border-b border-[#0B1E6B]/15 py-[13px] text-[15px] ${
                        idx === feeRows.length - 1 ? 'border-b-0 font-extrabold' : 'font-medium'
                      }`}
                    >
                      <span>{row.label}</span>
                      <span>{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {job.roles && job.roles.length > 0 && (
              <div className="mt-8">
                <h2 className="font-grotesque text-[26px] font-extrabold">Roles</h2>

                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  {job.roles.map((role: any, idx: number) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRoleIndex(idx)}
                      className={`rounded-full border-2 px-[18px] py-[9px] text-sm font-bold transition-colors ${
                        idx === selectedRoleIndex
                          ? 'border-[#FF4FA3] bg-[#FF4FA3] text-[#0B1E6B]'
                          : 'border-[#0B1E6B] bg-white text-[#0B1E6B] hover:border-[#FF4FA3] hover:text-[#C71E7B]'
                      }`}
                    >
                      {role.title || `Role ${idx + 1}`}
                    </button>
                  ))}
                </div>

                {selectedRole && (
                  <div className="mt-[18px] rounded-[28px] border-2 border-[#0B1E6B] p-6 sm:p-7">
                    <h3 className="font-grotesque text-[22px] font-extrabold leading-tight">{roleHeader}</h3>

                    {selectedRole.description && (
                      <div
                        className="mt-2 text-[15px] leading-relaxed text-[#4A5588] [&_a]:text-[#C71E7B] [&_a]:underline [&_h1]:text-lg [&_h1]:font-extrabold [&_h2]:text-base [&_h2]:font-extrabold [&_h3]:text-sm [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_strong]:font-extrabold [&_strong]:text-[#0B1E6B] [&_ul]:list-disc [&_ul]:pl-5"
                        dangerouslySetInnerHTML={{ __html: selectedRole.description }}
                      />
                    )}

                    {selectedRole.usage && (
                      <p className="mt-3 text-sm font-semibold text-[#4A5588]">
                        Usage: <span className="font-extrabold text-[#0B1E6B]">{selectedRole.usage}</span>
                      </p>
                    )}

                    {roleTiles.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {roleTiles.map((tile) => (
                          <div key={tile.label} className="rounded-2xl bg-[#FFEAF4] px-4 py-3.5">
                            <div className="text-xs font-bold text-[#4A5588]">{tile.label}</div>
                            <div className="mt-1 text-base font-extrabold">{tile.value}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {(selectedRole.question1 || selectedRole.question2 || selectedRole.question3) && (
                      <div className="mt-4 space-y-2 rounded-2xl bg-[#FFEAF4] p-4">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#4A5588]">Questions</span>
                        {selectedRole.question1 && <p className="text-sm text-[#4A5588]"><span className="font-bold text-[#C71E7B]">Q1:</span> {selectedRole.question1}</p>}
                        {selectedRole.question2 && <p className="text-sm text-[#4A5588]"><span className="font-bold text-[#C71E7B]">Q2:</span> {selectedRole.question2}</p>}
                        {selectedRole.question3 && <p className="text-sm text-[#4A5588]"><span className="font-bold text-[#C71E7B]">Q3:</span> {selectedRole.question3}</p>}
                      </div>
                    )}

                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() => {
                          if (isExpired) return;
                          if (appliedRoleIds.includes(selectedRole.id)) return;
                          if (!user) { alert('Please login to apply'); return; }
                          if (user.role === 'RECRUITER') return;
                          if (limitReached) return;
                          setApplyRole(selectedRole);
                        }}
                        disabled={isExpired || appliedRoleIds.includes(selectedRole.id) || user?.role === 'RECRUITER' || limitReached}
                        className={`rounded-full px-7 py-3 text-base font-extrabold transition-colors ${
                          isExpired
                            ? 'cursor-not-allowed bg-stone-100 text-stone-400'
                            : appliedRoleIds.includes(selectedRole.id)
                              ? 'bg-green-100 text-green-700'
                              : user?.role === 'RECRUITER'
                                ? 'cursor-not-allowed bg-[#FFEAF4] text-[#C71E7B]'
                                : limitReached
                                  ? 'cursor-not-allowed bg-stone-100 text-stone-400'
                                  : 'bg-[#FF4FA3] text-[#0B1E6B] hover:bg-[#ff96c9] cursor-pointer'
                        }`}
                      >
                        {isExpired
                          ? 'Closed'
                          : appliedRoleIds.includes(selectedRole.id)
                            ? '✓ Applied'
                            : user?.role === 'RECRUITER'
                              ? 'Talent only'
                              : limitReached
                                ? 'Limit reached'
                                : 'Apply'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ─── RIGHT COLUMN ─── */}
          <aside className="w-full lg:sticky lg:top-8 lg:w-[380px] lg:flex-none">
            <div className="flex flex-col gap-[22px]">
              <div className="flex flex-col gap-[22px] rounded-[32px] bg-[#0B1E6B] p-7 text-white sm:p-8">
                <h2 className="font-grotesque text-2xl font-extrabold text-white">Job overview</h2>
                {(() => {
                  const formatted = castingDates.map(d => formatDate(d)).filter(d => d !== '—');
                  return formatted.length > 0
                    ? <OverviewItem icon={<Calendar className="h-5 w-5" />} label="Casting dates" value={formatted.join(', ')} />
                    : null;
                })()}
                {(() => {
                  const formatted = shootingDates.map(d => formatDate(d)).filter(d => d !== '—');
                  return formatted.length > 0
                    ? <OverviewItem icon={<Calendar className="h-5 w-5" />} label="Shooting dates" value={formatted.join(', ')} />
                    : null;
                })()}
                {job.shootingCity?.name && (
                  <OverviewItem
                    icon={<MapPin className="h-5 w-5" />}
                    label="Shooting location"
                    value={`${job.shootingCity.name}${job.shootingCity.country?.name ? `, ${job.shootingCity.country.name}` : ''}`}
                  />
                )}
                {job.lastDateToApply && (
                  <OverviewItem
                    icon={<Clock className="h-5 w-5" />}
                    label="Last date to apply"
                    value={formatDate(job.lastDateToApply)}
                    valueClass={isExpired ? 'text-[#FFB7D9]' : 'text-white'}
                  />
                )}
                {/* {isTalent && job.paymentInfo && (
                  <OverviewItem icon={<Wallet className="h-5 w-5" />} label="Payment" value={job.paymentInfo} />
                )} */}
                {/* <OverviewItem icon={<Eye className="h-5 w-5" />} label="Views" value={String(views)} /> */}
              </div>

              {job.company && (
                <div className="rounded-[32px] border-2 border-[#0B1E6B] bg-white p-7">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-grotesque text-[22px] font-extrabold">About company</h2>
                    {job.company.user?.isVerified && (
                      <span className="rounded-full bg-[#FFEAF4] px-3.5 py-1.5 text-xs font-extrabold text-[#C71E7B]">Verified</span>
                    )}
                  </div>
                  <div className="mt-4 space-y-1 text-[15px] leading-[2]">
                    <p>Company <b>{job.company.companyName}</b></p>
                    {job.company.user?.createdAt && (
                      <p>Member since <b>{formatDate(job.company.user.createdAt)}</b></p>
                    )}
                    {job.company._count?.jobs != null && (
                      <p>Total jobs posted <b>{job.company._count.jobs}</b></p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {applyRole && (
        <ApplicationPopup
          jobId={job.id}
          role={applyRole}
          isExpired={isExpired}
          onClose={() => setApplyRole(null)}
          onApplied={() => setAppliedRoleIds(prev => [...prev, applyRole.id])}
        />
      )}
    </div>
  );
};

const OverviewItem = ({
  icon,
  label,
  value,
  valueClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) => (
  <div className="flex gap-3.5">
    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#FF4FA3] text-[#0B1E6B]">
      {icon}
    </span>
    <div>
      <div className="text-[13px] font-extrabold text-[#FF4FA3]">{label}</div>
      <p className={`mt-1 text-sm leading-[1.5] ${valueClass || 'text-white'}`}>{value}</p>
    </div>
  </div>
);

const StatusMessage = ({
  icon,
  title,
  message,
  backTo,
  backLabel,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
  backTo: string;
  backLabel: string;
}) => (
  <div className="flex min-h-screen items-center justify-center bg-white px-4">
    <div className="max-w-md space-y-4 rounded-[32px] border-2 border-[#0B1E6B] bg-white p-8 text-center">
      <span className="flex justify-center">{icon}</span>
      <h2 className="font-grotesque text-2xl font-extrabold text-[#0B1E6B]">{title}</h2>
      <p className="text-sm font-medium text-[#4A5588]">{message}</p>
      <Link
        to={backTo}
        className="inline-block rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-transform active:scale-95 hover:-translate-y-0.5"
      >
        {backLabel}
      </Link>
    </div>
  </div>
);

export default PublicJobPage;
