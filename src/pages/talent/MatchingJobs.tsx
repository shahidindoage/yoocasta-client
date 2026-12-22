import { useState, useEffect, useRef, CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { getJobOptions, getPublicJobs } from '../../api/job.api';
import { getMyProfile } from '../../api/profile.api';
import { getMyApplications } from '../../api/application.api';
import { useAuthStore } from '../../store/authStore';
import ApplicationPopup from '../../components/ApplicationPopup';
import {
  ArrowRight, BadgeCheck, Banknote, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock,
  Lock, MapPin, RotateCcw, Search, SlidersHorizontal, X,
} from 'lucide-react';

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
const getCategoryImage = (name: string | undefined) => CATEGORY_IMAGES[name || ''] || DEFAULT_CATEGORY_IMAGE;

const stripHtml = (str: string) => str.replace(new RegExp('<[^>]*>', 'g'), '');

const daysUntil = (dateStr: string) => {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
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

// Pill-shaped selects: the native arrow is replaced by an ink chevron.
const CHEVRON = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%230B1E6B' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>"
);
const selectStyle: CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,${CHEVRON}")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 16px center',
};
const selectClass =
  'w-full cursor-pointer appearance-none rounded-full border-2 border-[#0B1E6B] bg-white py-3 pl-5 pr-10 text-[15px] font-semibold text-[#0B1E6B] outline-none transition-colors focus:border-[#C71E7B]';
const smallSelectClass =
  'cursor-pointer appearance-none rounded-full border-2 border-[#0B1E6B] bg-white py-2 pl-4 pr-9 text-sm font-bold text-[#0B1E6B] outline-none transition-colors focus:border-[#C71E7B]';
const pillButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF4FA3] px-5 py-3 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95';
const pillOutline =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-5 py-[10px] text-[15px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]';
const drawerLabel = 'mb-2 block text-[12px] font-extrabold uppercase tracking-[0.5px] text-[#C71E7B]';

const pageList = (current: number, total: number): (number | 'gap')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  const pages: (number | 'gap')[] = [1];
  if (start > 2) pages.push('gap');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('gap');
  pages.push(total);
  return pages;
};

const MultiSelectDropdown = ({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const summary = selected.length === 0 ? `All ${label}` : `${selected.length} selected`;
  const filteredOptions = options.filter(opt => opt.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div ref={ref} className="relative">
      <span className="mb-2 block text-[12px] font-extrabold uppercase tracking-[0.5px] text-[#C71E7B]">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-2.5 text-left text-sm font-bold text-[#0B1E6B]"
      >
        <span className="truncate">{summary}</span>
        {open ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-2xl border-2 border-[#0B1E6B] bg-white shadow-[0_14px_40px_rgba(11,30,107,0.25)]">
          <div className="border-b border-[#0B1E6B]/15 p-2">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label}...`}
              aria-label={`Search ${label}`}
              className="w-full rounded-full border-2 border-[#0B1E6B] px-3 py-1.5 text-[13px] font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588] focus:border-[#C71E7B]"
            />
          </div>
          <div className="max-h-[220px] overflow-y-auto p-2">
            {filteredOptions.length === 0 && (
              <p className="m-0 px-1 py-1.5 text-[13px] text-[#4A5588]">No options found</p>
            )}
            {filteredOptions.map(opt => (
              <label key={opt.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-[13px] font-semibold text-[#0B1E6B] hover:bg-[#FFEAF4]">
                <input
                  type="checkbox"
                  checked={selected.includes(opt.id)}
                  onChange={() => onToggle(opt.id)}
                  className="h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#0B1E6B]"
                />
                {opt.name}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const JobCardSkeleton = () => (
  <div className="overflow-hidden rounded-[28px] border-2 border-[#0B1E6B]/15 bg-white" aria-hidden="true">
    <div className="bj-shimmer h-[190px]" />
    <div className="space-y-3.5 px-6 pb-6 pt-[22px]">
      <div className="bj-shimmer h-7 w-1/2 rounded-full" />
      <div className="bj-shimmer h-7 w-5/6 rounded-full" />
      <div className="bj-shimmer h-4 w-1/3 rounded-full" />
      <div className="bj-shimmer h-16 w-full rounded-2xl" />
    </div>
  </div>
);

const MatchingJobs = () => {
  const { user } = useAuthStore();
  const [options, setOptions] = useState<any>(null);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [draftFilters, setDraftFilters] = useState<any>({ status: 'all', sort: 'latest' });
  const [appliedFilters, setAppliedFilters] = useState<any>({ status: 'all', sort: 'latest' });
  const [profileReady, setProfileReady] = useState(false);
  const [quickJob, setQuickJob] = useState<any>(null);
  const [applyRole, setApplyRole] = useState<any>(null);
  const [appliedRoleIds, setAppliedRoleIds] = useState<Set<string>>(new Set());
  const [loadingApplied, setLoadingApplied] = useState(false);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const draftRef = useRef(draftFilters);
  draftRef.current = draftFilters;

  useEffect(() => {
    setOptionsLoading(true);
    getJobOptions()
      .then(res => setOptions(res.data.data))
      .finally(() => setOptionsLoading(false));
  }, []);

  useEffect(() => {
    if (!options) return;
    getMyProfile().then(res => {
      const userData = res.data.data;
      const profile = userData?.talentProfile;
      const auto: Record<string, any> = { status: 'all', sort: 'latest' };

      if (profile) {
        if (profile.categories?.length) {
          auto.categoryIds = profile.categories.map((c: any) => c.category?.id || c.id).filter(Boolean);
        }
        if (profile.gender) auto.gender = profile.gender;
        if (profile.languages?.length) {
          auto.languageIds = profile.languages.map((l: any) => l.language?.id || l.id).filter(Boolean);
        }
        if (profile.dialects?.length) {
          auto.dialectIds = profile.dialects.map((d: any) => d.dialect?.id || d.id).filter(Boolean);
        }
        if (profile.ethnicity?.id) {
          auto.ethnicityIds = [profile.ethnicity.id];
        }
        if (profile.city?.country?.id) {
          auto.countryIds = [profile.city.country.id];
        }
        const age = profile.age || (profile.dob ? Math.floor((Date.now() - new Date(profile.dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : null);
        if (age != null) {
          auto.ageTo = String(age);
        }
      }
      if (userData?.nationality?.id) {
        auto.nationalityIds = [userData.nationality.id];
      }

      setDraftFilters(auto);
      setAppliedFilters({
        status: auto.status,
        sort: auto.sort,
        ...(auto.gender ? { gender: auto.gender } : {}),
        ...(auto.ageTo ? { ageTo: auto.ageTo } : {}),
      });
      setProfileReady(true);
    }).catch(() => {
      setProfileReady(true);
    });
  }, [options]);

  const fetchJobs = async (filters: any, page: number) => {
    setLoading(true);
    try {
      const res = await getPublicJobs({ ...filters, page, limit: 12 });
      setJobs(res.data.data.data);
      setPagination(res.data.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profileReady) fetchJobs(appliedFilters, pagination.page);
  }, [appliedFilters, pagination.page, profileReady]);

  const applyFilters = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    setAppliedFilters({ ...draftRef.current });
  };

  const handleFilterChange = (key: string, value: any) => {
    setDraftFilters((prev: any) => ({ ...prev, [key]: value || undefined }));
  };

  const handleMultiChange = (key: string, id: string) => {
    setDraftFilters((prev: any) => {
      const current = prev[key] || [];
      return { ...prev, [key]: current.includes(id) ? current.filter((x: string) => x !== id) : [...current, id] };
    });
  };

  const handleAutoFilterChange = (key: string, value: any) => {
    const next = { ...draftRef.current, [key]: value || undefined };
    setDraftFilters(next);
    setPagination(prev => ({ ...prev, page: 1 }));
    setAppliedFilters(next);
  };

  const resetFilters = () => {
    const defaults = { status: 'all', sort: 'latest' };
    setDraftFilters(defaults);
    setAppliedFilters(defaults);
    draftRef.current = defaults;
    setPagination({ total: 0, page: 1, totalPages: 1 });
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > pagination.totalPages || page === pagination.page) return;
    setPagination(prev => ({ ...prev, page }));
  };

  const closeQuickApply = () => {
    setQuickJob(null);
    setLimitMessage(null);
  };

  const handleQuickApply = async (e: ReactMouseEvent, job: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { alert('Please login to apply'); return; }
    if (user.role === 'RECRUITER') {
      setQuickJob(job);
      setLimitMessage('This feature is for talent only. Please register as a talent to apply for jobs.');
      return;
    }
    setQuickJob(job);
    setLoadingApplied(true);
    try {
      const [appsRes, profileRes] = await Promise.all([
        getMyApplications(),
        getMyProfile()
      ]);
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

  const categoryOptions = (
    <>
      <option value="">All Categories</option>
      {options?.categories?.filter((c: any) => c.name !== 'Additional Category').map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </>
  );
  const genderOptions = (
    <>
      <option value="">All Genders</option>
      <option value="male">Male</option>
      <option value="female">Female</option>
      <option value="both">Both</option>
    </>
  );
  const paymentOptions = (
    <>
      <option value="">All Payment</option>
      <option value="paid">Paid</option>
      <option value="unpaid">Unpaid</option>
    </>
  );
  const ageFromOptions = (
    <>
      <option value="">Min Age</option>
      {Array.from({ length: 101 }, (_, i) => <option key={i} value={i}>{i}</option>)}
    </>
  );
  const ageToOptions = (
    <>
      <option value="">Max Age</option>
      {Array.from({ length: 101 }, (_, i) => <option key={i} value={i}>{i}</option>)}
    </>
  );

  const advancedCount = ['projectTypeId', 'ageFrom', 'ageTo']
    .filter(key => !!draftFilters[key]).length
    + ['countryIds', 'languageIds', 'nationalityIds', 'dialectIds', 'ethnicityIds']
      .reduce((count, key) => count + (draftFilters[key]?.length || 0), 0);
  const hasFilters = advancedCount > 0
    || ['categoryIds', 'gender', 'paymentType', 'search'].some(key => !!draftFilters[key]);

  return (
    <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>
      <style>{`
        @keyframes bjshimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .bj-shimmer { background: linear-gradient(90deg, #FFEAF4 25%, #FFD1E8 50%, #FFEAF4 75%); background-size: 200% 100%; animation: bjshimmer 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .bj-shimmer { animation: none; } }
      `}</style>

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-[120px] pt-12 sm:px-8 lg:px-20 lg:pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Matching jobs</div>
          <h1 className="m-0 mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            Matching Jobs
          </h1>
          <p className="m-0 mt-[18px] max-w-[620px] text-[16px] leading-[1.6] text-white sm:text-[18px]">
            Explore casting calls across film, TV &amp; events. Find &amp; apply to the perfect role in minutes.
          </p>
        </div>
      </section>

      {/* FILTER CARD (overlaps the hero) */}
      <section className="relative z-10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20" style={{ marginTop: '-64px' }}>
          <form
            onSubmit={(e) => { e.preventDefault(); applyFilters(); }}
            className="rounded-[28px] bg-white p-5 shadow-[0_14px_40px_rgba(11,30,107,0.18)] sm:p-[26px]"
            style={{ border: '2px solid #0B1E6B' }}
          >
            <div className="hidden flex-wrap items-center gap-3 md:flex">
              <select
                aria-label="Category"
                value={draftFilters.categoryIds || ''}
                onChange={e => handleFilterChange('categoryIds', e.target.value)}
                className={`${selectClass} min-w-0 flex-[1_1_170px]`}
                style={selectStyle}
              >
                {categoryOptions}
              </select>
              <select
                aria-label="Gender"
                value={draftFilters.gender || ''}
                onChange={e => handleFilterChange('gender', e.target.value)}
                className={`${selectClass} min-w-0 flex-[1_1_170px]`}
                style={selectStyle}
              >
                {genderOptions}
              </select>
              <select
                aria-label="Payment"
                value={draftFilters.paymentType || ''}
                onChange={e => handleFilterChange('paymentType', e.target.value)}
                className={`${selectClass} min-w-0 flex-[1_1_170px]`}
                style={selectStyle}
              >
                {paymentOptions}
              </select>
              <span className="flex min-w-[200px] flex-[1_1_240px] items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-[10px] sm:max-w-[520px]">
                <Search className="h-[18px] w-[18px] shrink-0 text-[#0B1E6B]" />
                <input
                  type="text"
                  placeholder="Search jobs..."
                  aria-label="Search jobs"
                  value={draftFilters.search || ''}
                  onChange={e => handleFilterChange('search', e.target.value)}
                  className="w-full bg-transparent text-[15px] font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588]"
                />
              </span>
              <button type="submit" className={`${pillButton} shrink-0`}>Search</button>
              <button type="button" onClick={resetFilters} className={`${pillOutline} shrink-0`}>
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => { setDrawerMounted(true); setDrawerOpen(true); }}
                className={`${pillOutline} shrink-0`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {advancedCount ? `More filters (${advancedCount})` : 'More filters'}
              </button>
            </div>

            {/* Phones: search with one icon that opens the drawer with every filter. */}
            <div className="flex items-center gap-3 md:hidden">
              <span className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-[10px]">
                <Search className="h-[18px] w-[18px] shrink-0 text-[#0B1E6B]" />
                <input
                  type="text"
                  placeholder="Search jobs..."
                  aria-label="Search jobs"
                  value={draftFilters.search || ''}
                  onChange={e => handleFilterChange('search', e.target.value)}
                  className="w-full bg-transparent text-[15px] font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588]"
                />
              </span>
              <button
                type="button"
                onClick={() => { setDrawerMounted(true); setDrawerOpen(true); }}
                aria-label="Filters"
                title="Filters"
                className={`flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] text-[#0B1E6B] md:hidden ${hasFilters ? 'bg-[#FF4FA3]' : 'bg-white'}`}
              >
                <SlidersHorizontal className="h-5 w-5" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* RESULTS */}
      <section className="pb-24 pt-11" aria-busy={loading}>
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20">
          <div className="flex flex-wrap items-center justify-between gap-3.5">
            <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight text-[#0B1E6B] sm:text-[28px]">
              {pagination.total} matching jobs found
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-sm font-bold text-[#0B1E6B]">
              <label className="flex items-center gap-2">
                Show
                <select
                  value={draftFilters.status}
                  onChange={e => handleAutoFilterChange('status', e.target.value)}
                  className={smallSelectClass}
                  style={selectStyle}
                >
                  <option value="all">All Jobs</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                Sort by
                <select
                  value={draftFilters.sort}
                  onChange={e => handleAutoFilterChange('sort', e.target.value)}
                  className={smallSelectClass}
                  style={selectStyle}
                >
                  <option value="latest">Latest</option>
                  <option value="oldest">Oldest</option>
                  <option value="expiring_soon">Expiring Soon</option>
                  <option value="most_viewed">Most Viewed</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mt-9 grid gap-[30px]" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))' }}>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)
            ) : jobs.length === 0 ? (
              <div className="rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center" style={{ gridColumn: '1 / -1' }}>
                <div className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No jobs found</div>
                <p className="m-0 mt-2 text-[15px] text-[#4A5588]">No matching jobs fit your criteria right now. Try widening your filters.</p>
                <button type="button" onClick={resetFilters} className={`${pillButton} mt-5`}>
                  <RotateCcw className="h-4 w-4" />
                  Reset filters
                </button>
              </div>
            ) : (
              jobs.map((job: any) => {
                const firstRole = job.roles?.[0];
                const daysLeft = job.lastDateToApply ? daysUntil(job.lastDateToApply) : null;
                const isExpired = daysLeft !== null && daysLeft <= 0;
                const isPaid = job.paymentInfo === 'paid';
                const budget = firstRole
                  ? formatBudget(firstRole) || firstRole.paymentType?.replace(/_/g, ' ')
                  : null;
                const showSticker = !isExpired && daysLeft !== null;
                const lastDay = daysLeft !== null && daysLeft <= 1;

                return (
                  <article key={job.id} className="group relative">
                    <div
                      className="yc-lift flex h-full min-w-0 flex-col overflow-hidden rounded-[28px] bg-white"
                      style={{ border: '2px solid #0B1E6B', opacity: isExpired ? 0.72 : 1 }}
                    >
                      <div className="relative h-[190px] shrink-0 bg-[#0B1E6B]">
                        <img
                          src={job.image || getCategoryImage(job.category?.name)}
                          alt={job.title}
                          onError={(e) => { const fallback = getCategoryImage(job.category?.name); if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback; }}
                          className={`h-full w-full object-cover ${isExpired ? 'grayscale' : ''}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                      </div>

                      <div className="flex flex-1 flex-col px-5 pb-5 pt-[18px] sm:px-6 sm:pb-6 sm:pt-[22px]">
                        <div className="flex items-center justify-between gap-2.5">
                          <span className="truncate rounded-full bg-[#FFEAF4] px-3.5 py-1.5 text-[12px] font-extrabold text-[#C71E7B]">
                            {job.category?.name || 'General'}
                          </span>
                          {job.paymentInfo ? (
                            <span
                              className="inline-flex shrink-0 items-center rounded-full text-[12px] font-extrabold"
                              style={isPaid
                                ? { background: '#0B1E6B', color: '#ffffff', padding: '6px 14px' }
                                : { border: '2px solid #0B1E6B', color: '#0B1E6B', padding: '4px 12px' }}
                            >
                              {isPaid ? 'Paid' : 'Unpaid'}
                            </span>
                          ) : (
                            <span className="shrink-0 text-[13px] font-bold text-[#4A5588]">
                              {isExpired ? 'Closed' : 'Open'}
                            </span>
                          )}
                        </div>

                        <h3 className="m-0 mt-3.5 font-grotesque text-[23px] font-extrabold leading-[1.15] text-[#0B1E6B]">
                          <Link to={`/jobs/${job.id}`} className="text-[#0B1E6B] no-underline transition-colors hover:text-[#C71E7B]">
                            {job.title || 'Untitled'}
                          </Link>
                        </h3>

                        <div className="mt-2 flex items-center gap-1.5 text-[13px] text-[#4A5588]">
                          <span className="min-w-0 truncate">{job.company?.companyName || 'Company'}</span>
                          {job.company?.user?.isVerified && (
                            <BadgeCheck className="h-[15px] w-[15px] shrink-0 text-[#C71E7B]" aria-label="Verified company" />
                          )}
                        </div>

                        {job.castingCity && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[#4A5588]">
                            <MapPin className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
                            <span className="min-w-0 truncate">
                              {job.castingCity.name}{job.castingCity.country ? `, ${job.castingCity.country.name}` : ''}
                            </span>
                          </div>
                        )}

                        {budget && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[#4A5588]">
                            <Banknote className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
                            <span className="font-bold text-[#0B1E6B]">{budget}</span>
                          </div>
                        )}

                        {job.description && (
                          <p className="m-0 mt-2.5 line-clamp-3 text-[14px] leading-[1.6] text-[#4A5588]">{stripHtml(job.description)}</p>
                        )}

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5">
                          {isExpired ? (
                            <span className="inline-flex items-center rounded-full bg-[#E7E8EF] px-[18px] py-[9px] text-[14px] font-extrabold text-[#5B6285]">
                              Expired
                            </span>
                          ) : (
                            <span />
                          )}
                          <span className="ml-auto flex items-center gap-3.5">
                            {isExpired ? (
                              <span className="text-[14px] font-extrabold text-[#5B6285]">Application closed</span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => handleQuickApply(e, job)}
                                  className="cursor-pointer rounded-full border-0 bg-[#FF4FA3] px-[22px] py-[11px] text-[14px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                                >
                                  Quick apply
                                </button>
                                <Link to={`/jobs/${job.id}`} className="whitespace-nowrap text-[14px] font-extrabold text-[#C71E7B] no-underline hover:underline">
                                  View details
                                </Link>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {showSticker && (
                      <span className={lastDay ? 'yc-sticker yc-sticker-last' : 'yc-sticker'}>
                        <Clock className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                        {lastDay ? 'Last day!' : `${daysLeft} days left`}
                      </span>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {!loading && pagination.totalPages > 1 && (
            <nav aria-label="Job pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-full border-2 border-[#0B1E6B] bg-white pl-3 pr-4 font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              {pageList(pagination.page, pagination.totalPages).map((page, i) =>
                page === 'gap' ? (
                  <span key={`gap-${i}`} className="px-1 font-extrabold text-[#4A5588]" aria-hidden="true">…</span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => goToPage(page)}
                    aria-label={`Page ${page}`}
                    aria-current={page === pagination.page ? 'page' : undefined}
                    className={`inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 font-extrabold transition-colors ${
                      page === pagination.page
                        ? 'bg-[#0B1E6B] text-white'
                        : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
                    }`}
                  >
                    {page}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-full border-2 border-[#0B1E6B] bg-white pl-4 pr-3 font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* MORE FILTERS DRAWER */}
      {drawerMounted && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[rgba(6,18,74,0.8)] transition-opacity duration-150"
          style={{ opacity: drawerOpen ? 1 : 0, pointerEvents: drawerOpen ? 'auto' : 'none' }}
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="matching-filters-title"
            className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl transition-transform duration-150"
            style={{ transform: drawerOpen ? 'translateX(0)' : 'translateX(100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0B1E6B] px-5 py-4 text-white">
              <h2 id="matching-filters-title" className="m-0 font-grotesque text-[22px] font-extrabold leading-tight">All Filters</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/40 text-white transition-colors hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-5">
              <label className="block">
                <span className={drawerLabel}>Search</span>
                <span className="flex items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-[10px]">
                  <Search className="h-[18px] w-[18px] shrink-0 text-[#0B1E6B]" />
                  <input
                    type="text"
                    placeholder="Search jobs..."
                    aria-label="Search jobs"
                    value={draftFilters.search || ''}
                    onChange={e => handleFilterChange('search', e.target.value)}
                    className="w-full bg-transparent text-[15px] font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588]"
                  />
                </span>
              </label>
              <label className="block">
                <span className={drawerLabel}>Category</span>
                <select
                  aria-label="Category"
                  value={draftFilters.categoryIds || ''}
                  onChange={e => handleFilterChange('categoryIds', e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  {categoryOptions}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block min-w-0">
                  <span className={drawerLabel}>Gender</span>
                  <select
                    aria-label="Gender"
                    value={draftFilters.gender || ''}
                    onChange={e => handleFilterChange('gender', e.target.value)}
                    className={selectClass}
                    style={selectStyle}
                  >
                    {genderOptions}
                  </select>
                </label>
                <label className="block min-w-0">
                  <span className={drawerLabel}>Payment</span>
                  <select
                    aria-label="Payment"
                    value={draftFilters.paymentType || ''}
                    onChange={e => handleFilterChange('paymentType', e.target.value)}
                    className={selectClass}
                    style={selectStyle}
                  >
                    {paymentOptions}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className={drawerLabel}>Project type</span>
                <select
                  aria-label="Project type"
                  value={draftFilters.projectTypeId || ''}
                  onChange={e => handleFilterChange('projectTypeId', e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">All Project Types</option>
                  {options?.projectTypes?.map((pt: any) => <option key={pt.id} value={pt.id}>{pt.name}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block min-w-0">
                  <span className={drawerLabel}>Age from</span>
                  <select
                    aria-label="Age from"
                    value={draftFilters.ageFrom || ''}
                    onChange={e => handleFilterChange('ageFrom', e.target.value)}
                    className={selectClass}
                    style={selectStyle}
                  >
                    {ageFromOptions}
                  </select>
                </label>
                <label className="block min-w-0">
                  <span className={drawerLabel}>Age to</span>
                  <select
                    aria-label="Age to"
                    value={draftFilters.ageTo || ''}
                    onChange={e => handleFilterChange('ageTo', e.target.value)}
                    className={selectClass}
                    style={selectStyle}
                  >
                    {ageToOptions}
                  </select>
                </label>
              </div>
              <MultiSelectDropdown label="Country" options={options?.countries || []} selected={draftFilters.countryIds || []} onToggle={(id) => handleMultiChange('countryIds', id)} />
              <MultiSelectDropdown label="Language" options={options?.languages || []} selected={draftFilters.languageIds || []} onToggle={(id) => handleMultiChange('languageIds', id)} />
              <MultiSelectDropdown label="Nationality" options={options?.nationalities || []} selected={draftFilters.nationalityIds || []} onToggle={(id) => handleMultiChange('nationalityIds', id)} />
              <MultiSelectDropdown label="Dialect" options={options?.dialects || []} selected={draftFilters.dialectIds || []} onToggle={(id) => handleMultiChange('dialectIds', id)} />
              <MultiSelectDropdown label="Ethnicity" options={options?.ethnicities || []} selected={draftFilters.ethnicityIds || []} onToggle={(id) => handleMultiChange('ethnicityIds', id)} />
            </div>

            <div className="sticky bottom-0 mt-auto flex gap-3 border-t-2 border-[#0B1E6B]/15 bg-white p-5">
              <button type="button" onClick={() => { resetFilters(); setDrawerOpen(false); }} className={`${pillOutline} flex-1`}>
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </button>
              <button type="button" onClick={() => { applyFilters(); setDrawerOpen(false); }} className={`${pillButton} flex-[2]`}>
                Apply Filters
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* QUICK APPLY: pick a role */}
      {quickJob && !applyRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,18,74,0.8)] p-5"
          onClick={(e) => { if (e.target === e.currentTarget) closeQuickApply(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-apply-title"
            className="max-h-[92vh] w-full max-w-[620px] overflow-y-auto rounded-[32px] bg-white p-6 sm:p-[30px]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">Quick apply</div>
                <div id="quick-apply-title" className="mt-1 font-grotesque text-[26px] font-extrabold leading-[1.15] text-[#0B1E6B] [overflow-wrap:anywhere]">
                  {quickJob.title || 'Untitled'}
                </div>
                {quickJob.company?.companyName && (
                  <div className="mt-1 flex items-center gap-1.5 text-[15px] text-[#4A5588]">
                    {quickJob.company.companyName}
                    {quickJob.company?.user?.isVerified && <BadgeCheck className="h-4 w-4 text-[#C71E7B]" aria-label="Verified company" />}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={closeQuickApply}
                aria-label="Close"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingApplied && !limitMessage ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                <p className="m-0 mt-4 text-sm font-semibold text-[#4A5588]">Loading application info...</p>
              </div>
            ) : limitMessage ? (
              <div className="flex flex-col items-center px-4 py-9 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF4FA3]">
                  <Lock className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.4} />
                </span>
                <h3 className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">
                  {limitMessage.includes('application limit') ? 'Application limit reached' : 'Notice'}
                </h3>
                <p className="m-0 mt-2 max-w-[380px] text-[15px] leading-[1.6] text-[#4A5588]">{limitMessage}</p>
                {limitMessage.includes('application limit') && (
                  <Link to="/subscription-plans" onClick={closeQuickApply} className={`${pillButton} mt-6 no-underline`}>
                    Upgrade Plan
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            ) : (
              <>
                {quickJob.description && (
                  <p className="m-0 mt-[22px] text-[15px] leading-[1.6] text-[#4A5588]">{stripHtml(quickJob.description).slice(0, 300)}</p>
                )}
                <div className="mt-[22px] flex items-baseline justify-between gap-3">
                  <span className="text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">
                    Roles ({quickJob.roles?.length || 0})
                  </span>
                  <span className="text-[13px] font-semibold text-[#4A5588]">Choose the role you want to apply for</span>
                </div>
                <div className="mt-3 flex flex-col gap-2.5">
                  {(quickJob.roles || []).length === 0 && (
                    <p className="m-0 rounded-2xl bg-[#FFEAF4] px-4 py-3 text-[14px] text-[#4A5588]">This job has no roles open for applications.</p>
                  )}
                  {(quickJob.roles || []).map((role: any) => {
                    const meta = [
                      role.gender || '',
                      role.ageMin ? `${role.ageMin}${role.ageMax ? `-${role.ageMax}` : '+'} yrs` : '',
                      role.noOfCast ? `${role.noOfCast} talent${role.noOfCast > 1 ? 's' : ''}` : '',
                    ].filter(Boolean).join(' · ');
                    return (
                      <div key={role.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFEAF4] px-4 py-3">
                        <div className="min-w-0">
                          <p className="m-0 text-[15px] font-extrabold text-[#0B1E6B] [overflow-wrap:anywhere]">{role.title || 'Untitled Role'}</p>
                          {meta && <p className="m-0 mt-0.5 text-[13px] text-[#4A5588]">{meta}</p>}
                        </div>
                        {appliedRoleIds.has(role.id) ? (
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-2 text-[13px] font-extrabold text-[#0B1E6B]">
                            <Check className="h-4 w-4" strokeWidth={2.6} />
                            Applied
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setApplyRole(role)}
                            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-[#FF4FA3] px-5 py-2 text-[13px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                          >
                            Apply
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Role Application Popup */}
      {applyRole && (
        <ApplicationPopup
          jobId={quickJob?.id}
          role={applyRole}
          isExpired={false}
          onClose={() => setApplyRole(null)}
          onApplied={() => { setApplyRole(null); setQuickJob(null); }}
        />
      )}
    </div>
  );
};

export default MatchingJobs;
