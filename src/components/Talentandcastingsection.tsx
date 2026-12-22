import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { getTalentCategoryCounts } from '../api/talent.api';
import { getPublicJobs } from '../api/job.api';
import { getMyApplications } from '../api/application.api';
import { getMyProfile } from '../api/profile.api';
import { useAuthStore } from '../store/authStore';
import ApplicationPopup from './ApplicationPopup';

let cachedCounts: { map: Record<string, number>; total: number; names: string[] } | null = null;

const CATEGORY_IMAGES: Record<string, string> = {
  'Actors & Extras': '/home/b6b55842888fd7e40c9be25138315dce.jpg',
  'Dancers': '/home/9a00128ac0077dfb801d19d8161bbb2e.jpg',
  'Models': '/home/cd142e750499bbe764e6e9c319706667.jpg',
  'Photographers': '/home/180a0b1b1db89467e0e5976bfd49b547.png',
  'Makeup & Hairstylists': '/home/1bbe63d8d4122cc41482cb73bdf51485.jpg',
  'Singers': '/home/d818c1f21ded8e6da033d20dd10cd354.png',
  'Directors': '/home/317eb8efcf10cad85fe47be6aa75dcc3.jpg',
  'Cinematographers / Videographers': '/home/762f745a88a6b4bcc24d2b9fbc6ae38e.jpg',
  'Promoters': '/home/b6b55842888fd7e40c9be25138315dce.jpg',
  'Hostesses': '/home/d818c1f21ded8e6da033d20dd10cd354.png',
  'MC/RJ/VJ/Voice Over': '/home/317eb8efcf10cad85fe47be6aa75dcc3.jpg',
  'Influencer': '/home/762f745a88a6b4bcc24d2b9fbc6ae38e.jpg',
};
const DEFAULT_CATEGORY_IMAGE = '/home/cd142e750499bbe764e6e9c319706667.jpg';
const getCategoryImage = (name: string | undefined) => CATEGORY_IMAGES[name || ''] || DEFAULT_CATEGORY_IMAGE;

// Preferred display order (design order). Any other DB category is appended after these.
const PREFERRED_ORDER = [
  'Models', 'Actors & Extras', 'Dancers', 'Singers', 'Photographers', 'Directors',
  'Cinematographers / Videographers', 'Makeup & Hairstylists', 'Promoters', 'Hostesses',
  'MC/RJ/VJ/Voice Over', 'Influencer', 'Additional Category',
];

const CATEGORY_POS: Record<string, string> = {
  'Models': '25% 20%',
  'Actors & Extras': '40% 50%',
  'Dancers': '35% 50%',
  'Singers': '50% 15%',
  'Photographers': '50% 20%',
  'Directors': '50% 25%',
  'Cinematographers / Videographers': '50% 15%',
  'Makeup & Hairstylists': '50% 20%',
  'Promoters': '80% 40%',
  'Hostesses': '50% 30%',
  'MC/RJ/VJ/Voice Over': '50% 10%',
  'Influencer': '50% 35%',
  'Additional Category': '70% 30%',
};
const getCategoryPos = (name: string) => CATEGORY_POS[name] || '50% 20%';

const sortCategories = (names: string[]) => {
  const rank = (n: string) => {
    const i = PREFERRED_ORDER.indexOf(n);
    return i === -1 ? PREFERRED_ORDER.length : i;
  };
  return [...names].sort((a, b) => {
    const d = rank(a) - rank(b);
    return d !== 0 ? d : a.localeCompare(b);
  });
};

// Fallback used before the API responds (shows instantly; replaced by live categories).
const FALLBACK_CATEGORIES = PREFERRED_ORDER;

const stripHtml = (str: string) => str.replace(new RegExp('<[^>]*>', 'g'), '');

const daysUntil = (dateStr: string) => {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const PAYMENT_TYPE_ALIAS: Record<string, string> = {
  per_hour: 'per_hour', per_hour_pay: 'per_hour',
  per_day: 'per_day', per_day_pay: 'per_day',
  per_week: 'per_week',
  per_month: 'per_month', per_month_pay: 'per_month',
  package: 'package', package_pay: 'package',
};

const formatBudget = (role: any): string | null => {
  if (!role?.payment) return null;
  const p = role.payment;
  const t = PAYMENT_TYPE_ALIAS[role.paymentType] || role.paymentType;
  switch (t) {
    case 'per_hour': return p.hourBudgetPerHour ? `${p.hourBudgetPerHour} AED / HOUR` : null;
    case 'per_day': {
      if (p.dayBudgetFullDay && p.dayBudgetHalfDay) return `${p.dayBudgetFullDay} AED / DAY (Full) • ${p.dayBudgetHalfDay} AED / HALF DAY`;
      if (p.dayBudgetFullDay) return `${p.dayBudgetFullDay} AED / DAY`;
      if (p.dayBudgetHalfDay) return `${p.dayBudgetHalfDay} AED / HALF DAY`;
      return p.dayTotalBudget ? `${p.dayTotalBudget} AED` : null;
    }
    case 'per_week': return p.weekBudgetPerWeek ? `${p.weekBudgetPerWeek} AED / WEEK` : null;
    case 'per_month': return p.monthBudgetPerMonth ? `${p.monthBudgetPerMonth} AED / MONTH` : null;
    case 'package': return p.packageTotalBudget ? `${p.packageTotalBudget} AED` : null;
    default: return null;
  }
};

const shimmerStyle: React.CSSProperties = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.2s ease-in-out infinite',
  borderRadius: '4px',
  display: 'inline-block',
};

interface Props {
  selectedCategory: string;
  onSelectCategory: (categoryName: string) => void;
}

export default function TalentAndCastingSection({ selectedCategory, onSelectCategory }: Props) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'jobs' | 'talent'>('jobs');
  const [categoryCounts, setCategoryCounts] = useState<{ map: Record<string, number>; total: number; names: string[] } | null>(cachedCounts);

  const { user } = useAuthStore();
  const [jobs, setJobs] = useState<any[]>(() => {
    try {
      const cached = sessionStorage.getItem('home_jobs_cache_latest');
      if (cached) return JSON.parse(cached);
    } catch {}
    return [];
  });
  const [jobsLoading, setJobsLoading] = useState(() => {
    try { return !sessionStorage.getItem('home_jobs_cache_latest'); } catch { return true; }
  });
  const [quickJob, setQuickJob] = useState<any>(null);
  const [applyRole, setApplyRole] = useState<any>(null);
  const [appliedRoleIds, setAppliedRoleIds] = useState<Set<string>>(new Set());
  const [loadingApplied, setLoadingApplied] = useState(false);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cachedCounts) return;
    getTalentCategoryCounts()
      .then(res => {
        const map: Record<string, number> = {};
        const names: string[] = [];
        res.data.data.categories.forEach((c: any) => { map[c.name] = c.count; names.push(c.name); });
        cachedCounts = { map, total: res.data.data.total, names: sortCategories(names) };
        setCategoryCounts(cachedCounts);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    getPublicJobs({ page: 1, limit: 50, sort: 'latest' })
      .then(res => {
        const data = res.data.data.data || [];
        setJobs(data);
        sessionStorage.setItem('home_jobs_cache_latest', JSON.stringify(data));
      })
      .catch(() => {})
      .finally(() => setJobsLoading(false));
  }, []);

  const handleTileClick = (name: string) => {
    const params = new URLSearchParams();
    params.set('category', name);
    navigate(`/browse-talents?${params.toString()}`);
  };

  const handleQuickApply = async (e: React.MouseEvent, job: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { alert('Please login to apply'); return; }
    setQuickJob(job);
    if (user.role === 'RECRUITER') {
      setLimitMessage('This feature is for talent only. Please register as a talent to apply for jobs.');
      return;
    }
    setLoadingApplied(true);
    try {
      const [appsRes, profileRes] = await Promise.all([getMyApplications(), getMyProfile()]);
      const plan = profileRes.data.data?.subscription?.plan;
      const maxJobsPerMonth = plan?.maxJobsPerMonth ?? 1;
      if (maxJobsPerMonth < 999) {
        const now = new Date();
        const thisMonthCount = (appsRes.data.data || []).filter((a: any) => {
          const d = new Date(a.createdAt);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;
        if (thisMonthCount >= maxJobsPerMonth) {
          setLimitMessage(`You've reached your application limit (${maxJobsPerMonth}/month). Upgrade to Premium for unlimited applications.`);
          return;
        }
      }
      const apps = appsRes.data.data || [];
      const roleIds = apps
        .filter((a: any) => a.role?.job?.id === job.id)
        .map((a: any) => a.roleId);
      setAppliedRoleIds(new Set(roleIds));
    } catch (err) {
      console.error(err);
      setAppliedRoleIds(new Set());
    } finally {
      setLoadingApplied(false);
    }
  };

  const openJobs = jobs.filter((job: any) => !job.lastDateToApply || daysUntil(job.lastDateToApply) > 0);
  const displayJobs = [...jobs]
    .sort((a: any, b: any) => {
      const aOpen = !a.lastDateToApply || daysUntil(a.lastDateToApply) > 0;
      const bOpen = !b.lastDateToApply || daysUntil(b.lastDateToApply) > 0;
      if (aOpen !== bOpen) return aOpen ? -1 : 1;
      return new Date(b.datePosted || 0).getTime() - new Date(a.datePosted || 0).getTime();
    })
    .slice(0, 6);

  return (
    <section id="talent" className="bg-white font-jakarta">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-20 lg:py-[72px]">
        <div className="rounded-[32px] bg-[#FFEAF4] px-5 py-12 sm:px-8 sm:py-14 lg:rounded-[48px] lg:px-12 lg:pb-[52px] lg:pt-14">
          <div className="text-center">
            <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">
              What are you looking for?
            </div>
            <h2 className="mt-3 font-grotesque text-[36px] font-extrabold leading-[1.05] tracking-[-1.8px] text-[#0B1E6B] sm:text-[46px] lg:text-[56px] lg:leading-none">
              Start here: find work or find talent.
            </h2>
            <p className="mx-auto mt-3.5 max-w-[560px] text-[17px] leading-relaxed text-[#4A5588]">
              Browse open casting calls, or explore talent by craft.
            </p>

            <div className="mt-[30px] flex w-full max-w-[520px] flex-col gap-2.5 rounded-[24px] bg-white p-2 sm:mt-[30px] sm:w-auto sm:max-w-none sm:flex-row sm:rounded-full lg:inline-flex" style={{ border: '2px solid #0B1E6B' }}>
              <button
                type="button"
                onClick={() => setTab('jobs')}
                className={`flex w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 py-[13px] text-sm font-extrabold transition-colors sm:w-auto sm:flex-none sm:px-[26px] sm:text-base ${
                  tab === 'jobs' ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'bg-transparent text-[#0B1E6B]'
                }`}
              >
                <svg className="flex-none" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="7" width="18" height="13" rx="2" />
                  <path d="M9 7V4h6v3M3 13h18" />
                </svg>
                <span>Casting calls</span>
                <span className="whitespace-nowrap text-xs font-bold opacity-80">
                  {openJobs.length > 0 ? `${openJobs.length} open` : 'Open'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTab('talent')}
                className={`flex w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 py-[13px] text-sm font-extrabold transition-colors sm:w-auto sm:flex-none sm:px-[26px] sm:text-base ${
                  tab === 'talent' ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'bg-transparent text-[#0B1E6B]'
                }`}
              >
                <svg className="flex-none" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="9" cy="8" r="3.5" />
                  <path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14.5a6.5 6.5 0 013.5 5.5" />
                </svg>
                <span>Find talent</span>
                <span className="whitespace-nowrap text-xs font-bold opacity-80">
                  {categoryCounts ? `${categoryCounts.total.toLocaleString()} profiles` : 'Profiles'}
                </span>
              </button>
            </div>
          </div>

          {tab === 'talent' && (
            <div className="mt-10">
              <div className="flex flex-wrap justify-center gap-3 sm:gap-3.5">
                {(categoryCounts?.names ?? FALLBACK_CATEGORIES).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handleTileClick(name)}
                    className="yc-lift group relative block overflow-hidden rounded-[18px] bg-[#0B1E6B] text-left basis-[calc(50%-6px)] sm:basis-[calc(33.333%-9.34px)] lg:basis-[calc(16.666%-11.67px)] sm:rounded-[22px]"
                    style={{ aspectRatio: '3 / 4', minWidth: '140px' }}
                  >
                    <img
                      src={getCategoryImage(name)}
                      alt={name}
                      className="block h-full w-full object-cover"
                      style={{ objectPosition: getCategoryPos(name) }}
                      loading="lazy"
                    />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(11,30,107,0) 40%, rgba(11,30,107,0.95) 100%)' }} />
                    <div className="absolute inset-x-2.5 bottom-2.5 text-white sm:inset-x-3.5 sm:bottom-3.5">
                      <div className="font-grotesque text-[13px] font-extrabold leading-[1.15] sm:text-[17px]">{name}</div>
                      <div className="mt-1 text-[11px] font-bold text-[#FFD1E8] sm:text-xs">
                        {categoryCounts
                          ? `${(categoryCounts.map[name] ?? 0).toLocaleString()} talents`
                          : <span style={{ ...shimmerStyle, height: '11px', width: '56px', verticalAlign: 'middle' }} />}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-[30px] text-center">
                <Link
                  to="/browse-talents"
                  className="inline-block w-full rounded-full bg-[#0B1E6B] px-8 py-[15px] text-sm font-extrabold text-white sm:w-auto sm:text-[15px]"
                >
                  Browse the full talent pool →
                </Link>
              </div>
            </div>
          )}

          {tab === 'jobs' && (
            <div className="mt-10">
              {jobsLoading ? (
                <div className="grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="overflow-hidden rounded-[28px] border-2 border-[#0B1E6B] bg-white">
                      <div style={{ height: '190px', background: 'linear-gradient(90deg,#ffeaf4 25%,#ffd1e8 50%,#ffeaf4 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s ease-in-out infinite' }} />
                      <div className="p-5">
                        <div style={{ height: '14px', width: '60%', ...shimmerStyle }} className="mb-3" />
                        <div style={{ height: '20px', width: '85%', ...shimmerStyle }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : displayJobs.length === 0 ? (
                <div className="mx-auto max-w-2xl rounded-[32px] border border-dashed border-[#0B1E6B]/30 bg-white/60 py-20 text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFEAF4]">
                    <AlertCircle className="h-7 w-7 text-[#C71E7B]" />
                  </div>
                  <h3 className="font-grotesque text-xl font-extrabold text-[#0B1E6B]">No active briefs listed</h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#4A5588]">
                    There are currently no open roles published. Check back shortly as new campaigns launch daily.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
                  {displayJobs.map((job: any) => {
                    const firstRole = job.roles?.[0];
                    const daysLeft = job.lastDateToApply ? daysUntil(job.lastDateToApply) : null;
                    const isExpired = daysLeft !== null && daysLeft <= 0;
                    const img = job.image || getCategoryImage(job.category?.name);

                    return (
                      <Link
                        key={job.id}
                        to={`/jobs/${job.id}`}
                        className="yc-lift relative flex min-w-0 flex-col rounded-[28px] bg-white"
                        style={{ border: '2px solid #0B1E6B', opacity: isExpired ? 0.72 : 1 }}
                      >
                        <div className="relative h-[190px] overflow-hidden rounded-t-[26px] bg-[#0B1E6B]">
                          <img
                            src={img}
                            alt={job.title}
                            onError={(e) => { const fallback = getCategoryImage(job.category?.name); if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback; }}
                            className={`absolute inset-0 block h-full w-full object-cover ${isExpired ? 'grayscale' : ''}`}
                            style={{ objectPosition: '40% 50%' }}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                          />
                        </div>

                        {!isExpired && daysLeft !== null && (
                          <span className={daysLeft <= 1 ? 'yc-sticker yc-sticker-last' : 'yc-sticker'}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 2" />
                            </svg>
                            {daysLeft <= 1 ? 'Last day!' : `${daysLeft} days left`}
                          </span>
                        )}

                        <div className="flex flex-1 flex-col rounded-b-[26px] px-[22px] pb-[22px] pt-5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-[#FFEAF4] px-3 py-[5px] text-[11px] font-extrabold text-[#C71E7B]">
                              {job.category?.name || 'General'}
                            </span>
                            <span className="text-xs font-extrabold text-[#4A5588]">
                              {job.paymentInfo === 'unpaid' ? 'Unpaid' : 'Paid'}
                            </span>
                          </div>

                          <div className="mt-3 font-grotesque text-[22px] font-extrabold leading-[1.15] text-[#0B1E6B]">
                            {job.title || 'Untitled'}
                          </div>

                          <div className="mt-1.5 text-[13px] text-[#4A5588]">
                            {job.company?.companyName || 'Company'} · {job.castingCity?.name || 'UAE'}
                          </div>

                          <div className="mt-auto flex flex-wrap items-center gap-3 pt-[18px]">
                            {!isExpired ? (
                              <>
                                <span
                                  onClick={(e) => handleQuickApply(e, job)}
                                  className="cursor-pointer rounded-full bg-[#FF4FA3] px-[22px] py-[11px] text-sm font-extrabold text-[#0B1E6B]"
                                >
                                  Quick apply
                                </span>
                                <span className="text-sm font-extrabold text-[#C71E7B]">View details</span>
                              </>
                            ) : (
                              <span className="rounded-full bg-[#FFEAF4] px-[22px] py-[11px] text-sm font-extrabold text-[#C71E7B]">
                                Applications closed
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className="mt-[30px] text-center">
                <Link
                  to="/browse-jobs"
                  className="inline-block w-full rounded-full bg-[#0B1E6B] px-8 py-[15px] text-sm font-extrabold text-white sm:w-auto sm:text-[15px]"
                >
                  See all casting calls →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-20 lg:pb-24">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
          <div className="relative min-w-0 overflow-hidden rounded-[32px] bg-[#FF4FA3] p-8 text-[#0B1E6B] sm:p-10 lg:rounded-[40px] lg:p-[52px]">
            <div className="pointer-events-none absolute -bottom-[70px] -right-[50px] h-[180px] w-[180px] rounded-full bg-[#0B1E6B] opacity-90 sm:-bottom-[90px] sm:-right-[70px] sm:h-[260px] sm:w-[260px]" />
            <div className="relative max-w-[460px]">
              <h2 className="font-grotesque text-[32px] font-extrabold leading-[1.02] tracking-[-1.5px] sm:text-[38px] lg:text-[46px]">
                Create a stunning profile.
              </h2>
              <p className="mt-4 text-base leading-[1.65] sm:mt-[18px] sm:text-[17px]">
                Design your own portfolio with photos and videos to showcase your talent and catch the eye of casting professionals.
              </p>
              <Link
                to="/signup/talent"
                className="mt-6 inline-block rounded-full bg-[#0B1E6B] px-[30px] py-4 text-[15px] font-extrabold text-white sm:mt-7"
              >
                Create profile
              </Link>
            </div>
          </div>

          <div className="relative min-w-0 overflow-hidden rounded-[32px] bg-[#0B1E6B] p-8 text-white sm:p-10 lg:rounded-[40px] lg:p-[52px]">
            <div className="pointer-events-none absolute -bottom-[70px] -right-[50px] h-[180px] w-[180px] rounded-full bg-[#FF4FA3] opacity-90 sm:-bottom-[90px] sm:-right-[70px] sm:h-[260px] sm:w-[260px]" />
            <div className="relative max-w-[480px]">
              <h2 className="font-grotesque text-[32px] font-extrabold leading-[1.02] tracking-[-1.5px] sm:text-[38px] lg:text-[46px]">
                Casting? Discover some <span className="text-[#FF4FA3]">amazing talent.</span>
              </h2>
              <p className="mt-4 text-base leading-[1.65] sm:mt-[18px] sm:text-[17px]">
                Reach thousands of actors, models, musicians and other creatives by placing a free casting call, or hand-pick from our talent directory.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 sm:mt-7">
                <Link
                  to="/signup/recruiter"
                  className="rounded-full bg-[#FF4FA3] px-7 py-4 text-[15px] font-extrabold text-[#0B1E6B]"
                >
                  Place a casting call
                </Link>
                <Link
                  to="/browse-talents"
                  className="rounded-full px-7 py-3.5 text-[15px] font-extrabold text-white"
                  style={{ border: '2px solid #ffffff' }}
                >
                  Search from talent pool
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {quickJob && !applyRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm font-jakarta" onClick={(e) => { if (e.target === e.currentTarget) { setQuickJob(null); setLimitMessage(null); } }}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-3xl border-b border-neutral-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-[#0B1E6B]">{quickJob.title || 'Untitled'}</h2>
                <p className="mt-0.5 text-xs font-medium text-neutral-500">{quickJob.company?.companyName || ''}</p>
              </div>
              <button onClick={() => { setQuickJob(null); setLimitMessage(null); }} className="text-xl leading-none text-neutral-400 hover:text-neutral-600">&times;</button>
            </div>
            <div className="space-y-5 px-6 py-5">
              {loadingApplied && !limitMessage ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FF4FA3] border-t-transparent" />
                  <p className="mt-4 text-xs font-medium text-neutral-400">Loading application info...</p>
                </div>
              ) : limitMessage ? (
                <div className="flex flex-col items-center px-4 py-8 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEAF4]">
                    <AlertCircle className="h-8 w-8 text-[#C71E7B]" />
                  </div>
                  <h3 className="mb-2 text-lg font-extrabold text-[#C71E7B]">{limitMessage.includes('application limit') ? 'Application Limit Reached' : 'Notice'}</h3>
                  <p className="max-w-sm text-sm leading-relaxed text-neutral-600">{limitMessage}</p>
                  {limitMessage.includes('application limit') && (
                    <Link to="/subscription-plans" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FF4FA3] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B1E6B]">
                      Upgrade Plan
                    </Link>
                  )}
                </div>
              ) : (
                <>
                  {quickJob.description && (
                    <div>
                      <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest text-neutral-400">Description</p>
                      <p className="text-sm leading-relaxed text-neutral-700">{stripHtml(quickJob.description).slice(0, 300)}</p>
                    </div>
                  )}
                  <div>
                    <p className="mb-3 text-[10px] font-extrabold uppercase tracking-widest text-neutral-400">
                      Roles ({quickJob.roles?.length || 0})
                    </p>
                    <div className="space-y-2">
                      {(quickJob.roles || []).map((role: any) => (
                        <div key={role.id} className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3">
                          <div>
                            <p className="text-sm font-bold text-[#0B1E6B]">{role.title || 'Untitled Role'}</p>
                            <p className="text-[10px] text-neutral-500">
                              {role.gender && `${role.gender} · `}{role.ageMin && `${role.ageMin}${role.ageMax ? `-${role.ageMax}` : '+'} yrs`}
                              {role.noOfCast && ` · ${role.noOfCast} talent${role.noOfCast > 1 ? 's' : ''}`}
                            </p>
                            {formatBudget(role) && (
                              <p className="mt-0.5 text-[10px] font-bold text-[#C71E7B]">{formatBudget(role)}</p>
                            )}
                          </div>
                          {appliedRoleIds.has(role.id) ? (
                            <span className="ml-3 whitespace-nowrap rounded-lg bg-green-100 px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest text-green-700">
                              Applied
                            </span>
                          ) : (
                            <button
                              onClick={() => setApplyRole(role)}
                              className="ml-3 whitespace-nowrap rounded-lg bg-[#FF4FA3] px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest text-[#0B1E6B] hover:opacity-90"
                            >
                              Apply
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {applyRole && (
        <ApplicationPopup
          jobId={quickJob?.id}
          role={applyRole}
          isExpired={false}
          onClose={() => setApplyRole(null)}
          onApplied={() => { setApplyRole(null); setQuickJob(null); }}
        />
      )}
    </section>
  );
}
