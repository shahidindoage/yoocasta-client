import { Fragment, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getPublicJobs } from '../../api/job.api';
import { getMyApplications } from '../../api/application.api';
import { getMyProfile } from '../../api/profile.api';
import { useAuthStore } from '../../store/authStore';
import api from '../../api/axios';
import { getCachedCms, setCachedCms } from '../../utils/cmsCache';
import ApplicationPopup from '../../components/ApplicationPopup';
import {
  ArrowRight, BadgeCheck, Banknote, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, Lock, MapPin, RotateCcw, Search, SlidersHorizontal, X,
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

const PAGE_SIZE = 12;
// A job whose deadline is this close gets the corner sticker.
const EXPIRING_SOON_DAYS = 7;
const AGE_OPTIONS = Array.from({ length: 101 }, (_, i) => i);
const ADVANCED_FILTER_KEYS = ['projectTypeId', 'countryIds', 'languageIds', 'nationalityIds'];

const DEFAULT_FILTERS = {
  status: 'all',
  sort: 'latest',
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

const daysUntil = (dateStr: string) => {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const truncate = (str: string, len: number) =>
  str && str.length > len ? str.slice(0, len) + '...' : str;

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
  'cursor-pointer appearance-none rounded-full border-1 border-[#0B1E6B]/15 bg-white py-2 pl-4 pr-9 text-sm font-bold text-[#0B1E6B] outline-none transition-colors focus:border-[#C71E7B]';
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

const shimmerStyle: CSSProperties = {
  background: 'linear-gradient(90deg, #fce7f3 25%, #fbcfe8 50%, #fce7f3 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s ease-in-out infinite',
  borderRadius: '8px',
};

const SkeletonBlock = ({ width = '100%', height = '40px' }: { width?: string; height?: string }) => (
  <div style={{ ...shimmerStyle, width, height }} />
);

const JobCardSkeleton = () => (
  <div style={{ position: 'relative', borderRadius: '28px', overflow: 'hidden', border: '2px solid #0B1E6B', background: '#ffffff' }} aria-hidden="true">
    <div style={{ ...shimmerStyle, width: '100%', height: '190px', borderRadius: 0 }} />
    <div style={{ padding: '22px 24px 24px' }}>
      <SkeletonBlock width="65%" height="24px" />
      <div style={{ marginTop: '8px' }}><SkeletonBlock width="45%" height="14px" /></div>
      <div style={{ marginTop: '14px' }}><SkeletonBlock width="80%" height="14px" /></div>
      <div style={{ marginTop: '16px' }}><SkeletonBlock width="100%" height="40px" /></div>
    </div>
  </div>
);

const BrowseJobs = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  };
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const [cms, setCms] = useState<any>(() => getCachedCms('browse-jobs'));
  const [jobs, setJobs] = useState<any[]>(() => {
    try {
      const key = `browse_jobs_${JSON.stringify(DEFAULT_FILTERS)}_page_1`;
      const cached = sessionStorage.getItem(key);
      if (cached) return JSON.parse(cached);
    } catch {}
    return [];
  });
  const [loading, setLoading] = useState(() => {
    try {
      const key = `browse_jobs_${JSON.stringify(DEFAULT_FILTERS)}_page_1`;
      return !sessionStorage.getItem(key);
    } catch { return true; }
  });
  const [pagination, setPagination] = useState(() => {
    try {
      const key = `browse_jobs_pagination_${JSON.stringify(DEFAULT_FILTERS)}_page_1`;
      const cached = sessionStorage.getItem(key);
      if (cached) return JSON.parse(cached);
    } catch {}
    return { total: 0, page: 1, totalPages: 1 };
  });
  const [draftFilters, setDraftFilters] = useState<any>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<any>(DEFAULT_FILTERS);
  const [quickJob, setQuickJob] = useState<any>(null);
  const [applyRole, setApplyRole] = useState<any>(null);
  const [appliedRoleIds, setAppliedRoleIds] = useState<Set<string>>(new Set());
  const [loadingApplied, setLoadingApplied] = useState(false);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);
  const [filterData, setFilterData] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const draftRef = useRef(draftFilters);
  draftRef.current = draftFilters;
  const resultsRef = useRef<HTMLElement>(null);

  const cacheKey = () => `browse_jobs_${JSON.stringify(appliedFilters)}_page_${pagination.page}`;

  useEffect(() => {
    fetch('https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/static/filterOptions.json?t=' + Date.now())
      .then(r => { if (!r.ok) throw new Error('R2 fetch failed'); return r.json(); })
      .then(setFilterData)
      .catch(() => fetch('/static/filterOptions.json').then(r => r.json()).then(setFilterData));
  }, []);

  // Apply Hero search params (?search=&category=&city=&gender=) once options load.
  useEffect(() => {
    if (!filterData) return;
    const search = searchParams.get('search');
    const gender = searchParams.get('gender');
    const categoryName = searchParams.get('category');
    const cityName = searchParams.get('city');
    if (!search && !gender && !categoryName && !cityName) return;

    const initial: any = { ...DEFAULT_FILTERS };
    if (search) initial.search = search;
    if (gender) initial.gender = gender;
    if (categoryName) {
      const match = filterData.categories?.find((c: any) => c.name === categoryName);
      if (match) initial.categoryIds = match.id;
    }
    if (cityName) {
      const match = filterData.cities?.find((c: any) => c.name === cityName);
      if (match) initial.cityIds = [match.id];
    }

    setDraftFilters(initial);
    draftRef.current = initial;
    setAppliedFilters(initial);
    setPagination(prev => ({ ...prev, page: 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterData, searchParams.toString()]);

  // Arriving from the home Hero with filters: jump straight to the results.
  useEffect(() => {
    if (!searchParams.toString()) return;
    const t = setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  useEffect(() => {
    const applyMeta = (d: any) => {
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
    };

    const cached = getCachedCms('browse-jobs');
    if (cached) applyMeta(cached);

    let active = true;
    api.get('/cms/browse-jobs')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const d = res.data.data;
        setCms(d);
        setCachedCms('browse-jobs', d);
        applyMeta(d);
      })
      .catch(() => { if (!cached) setCms({}); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setJobs([]);
    setPagination(prev => ({ ...prev, total: 0, totalPages: 1 }));
    const fetchJobs = async () => {
      try {
        const res = await getPublicJobs({ ...appliedFilters, page: pagination.page, limit: PAGE_SIZE });
        if (cancelled) return;
        const data = res.data.data.data;
        const pag = res.data.data.pagination;
        setJobs(data);
        setPagination(pag);
        sessionStorage.setItem(cacheKey(), JSON.stringify(data));
        sessionStorage.setItem(`browse_jobs_pagination_${JSON.stringify(appliedFilters)}_page_${pagination.page}`, JSON.stringify(pag));
      } catch (err) {
        if (!cancelled) console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchJobs();
    return () => { cancelled = true; };
  }, [appliedFilters, pagination.page]);

  // Quick-apply window and the filters drawer: close on Escape, keep the page behind them still.
  const rolesOpen = !!quickJob && !applyRole;
  useEffect(() => {
    if (!rolesOpen && !drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setQuickJob(null);
      setLimitMessage(null);
      setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [rolesOpen, drawerOpen]);

  const applyFilters = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    setAppliedFilters(draftRef.current);
  };

  const handleFilterChange = (key: string, value: any) => {
    setDraftFilters((prev: any) => {
      const next = { ...prev, [key]: value || undefined };
      if (key === 'countryIds') delete next.cityIds;
      return next;
    });
  };

  const handleMultiChange = (key: string, id: string) => {
    setDraftFilters((prev: any) => {
      const current = prev[key] || [];
      const next = { ...prev, [key]: current.includes(id) ? current.filter((x: string) => x !== id) : [...current, id] };
      if (key === 'countryIds') delete next.cityIds;
      return next;
    });
  };

  const handleAutoFilterChange = (key: string, value: any) => {
    const next = { ...draftRef.current, [key]: value || undefined };
    if (key === 'countryIds') delete next.cityIds;
    setDraftFilters(next);
    setPagination(prev => ({ ...prev, page: 1 }));
    setAppliedFilters(next);
  };

  const resetFilters = () => {
    const defaults = { ...DEFAULT_FILTERS };
    setDraftFilters(defaults);
    setAppliedFilters(defaults);
    draftRef.current = defaults;
    setPagination({ total: 0, page: 1, totalPages: 1 });
  };

  const closeQuickApply = () => {
    setQuickJob(null);
    setLimitMessage(null);
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > pagination.totalPages || page === pagination.page) return;
    setPagination(p => ({ ...p, page }));
    resultsRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const handleQuickApply = async (e: ReactMouseEvent, job: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { showToast('Please login to apply for this job'); setTimeout(() => navigate('/login'), 1200); return; }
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

  const fd = filterData ?? { categories: [], projectTypes: [], countries: [], languages: [], nationalities: [] };
  const heroEyebrow = cms?.subHeading || 'Castings & jobs';
  const heroHeading = cms?.pageHeading || 'Open roles right now.';
  const heroDescription = cms?.pageDescription
    || (!loading && pagination.total > 0
      ? `${pagination.total} casting calls from casting teams on Yoocasta. Apply in one click.`
      : 'Browse casting calls from casting teams on Yoocasta and apply in one click.');
  const advancedCount = ADVANCED_FILTER_KEYS.filter(key => {
    const value = draftFilters[key];
    return Array.isArray(value) ? value.length > 0 : !!value;
  }).length;
  const hasFilters = advancedCount > 0
    || ['categoryIds', 'countryIds', 'cityIds', 'gender', 'ageFrom', 'ageTo', 'search'].some(key => !!draftFilters[key]);
  const selectedCountryId = (draftFilters.countryIds || [])[0] || '';
  // The desktop filter row and the phone drawer show the same choices.
  const categoryOptions = (
    <>
      <option value="">Any category</option>
      {fd.categories?.filter((c: any) => c.name !== 'Additional Category').map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </>
  );
  const genderOptions = (
    <>
      <option value="">Any gender</option>
      <option value="male">Male</option>
      <option value="female">Female</option>
      <option value="both">Both</option>
    </>
  );
  const ageFromOptions = (
    <>
      <option value="">Age from</option>
      {AGE_OPTIONS.map(age => <option key={age} value={age}>{age}</option>)}
    </>
  );
  const ageToOptions = (
    <>
      <option value="">Age to</option>
      {AGE_OPTIONS.map(age => <option key={age} value={age}>{age}</option>)}
    </>
  );

  const FILTER_GROUPS = [
    { key: 'projectTypeId', label: 'Project type', single: true, options: fd.projectTypes || [] },
    { key: 'countryIds', label: 'Country', single: false, options: fd.countries || [] },
    { key: 'languageIds', label: 'Language', single: false, options: fd.languages || [] },
    { key: 'nationalityIds', label: 'Nationality', single: false, options: fd.nationalities || [] },
  ];

  const TOP_AGE_RANGES = [
    { id: 'below18', label: 'Below 18', from: undefined as number | undefined, to: 17 as number | undefined },
    { id: '18-25', label: '18–25', from: 18 as number | undefined, to: 25 as number | undefined },
    { id: '26-35', label: '26–35', from: 26 as number | undefined, to: 35 as number | undefined },
    { id: '36-50', label: '36–50', from: 36 as number | undefined, to: 50 as number | undefined },
    { id: '51+', label: '51+', from: 51 as number | undefined, to: undefined as number | undefined },
  ];

  const groupCount = (g: typeof FILTER_GROUPS[number]) =>
    g.single ? (draftFilters[g.key] ? 1 : 0) : (draftFilters[g.key]?.length || 0);

  const optionChip = (active: boolean, label: string, onClick: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors"
      style={active
        ? { border: '2px solid #0B1E6B', background: '#FF4FA3', color: '#0B1E6B' }
        : { border: '2px solid #0B1E6B', background: '#ffffff', color: '#0B1E6B' }}
    >
      {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      {label}
    </button>
  );

  // Top-row filters (Category / Country / Gender / Age) auto-apply on pick, like BrowseTalents.
  const autoApplyTop = (updates: any) => {
    const next: any = { ...draftRef.current };
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined) delete next[k];
      else next[k] = v;
    });
    setDraftFilters(next);
    draftRef.current = next;
    setPagination(prev => ({ ...prev, page: 1 }));
    setAppliedFilters(next);
    setOpenGroup(null);
  };

  const TOP_LABELS: Record<string, string> = {
    category: 'Category',
    countryTop: 'Country',
    gender: 'Gender',
    age: 'Age',
  };

  const showMoreButton = (key: string, total: number) => total > 10 ? (
    <button
      type="button"
      onClick={() => setExpandedGroups(p => ({ ...p, [key]: !p[key] }))}
      className="rounded-full px-4 py-2 text-sm font-extrabold"
      style={{ border: '2px dashed #0B1E6B', background: '#FFEAF4', color: '#0B1E6B' }}
    >
      {expandedGroups[key] ? 'Show less' : `Show more (${total - 10})`}
    </button>
  ) : null;

  const topPanel = () => {
    let chips: React.ReactNode = null;
    if (openGroup === 'category') {
      const cats = (fd.categories || []).filter((c: any) => c.name !== 'Additional Category');
      chips = (
        <>
          {optionChip(!draftFilters.categoryIds, 'Any category', () => autoApplyTop({ categoryIds: undefined }))}
          {(expandedGroups.category ? cats : cats.slice(0, 10)).map((c: any) => optionChip(
            String(draftFilters.categoryIds || '') === String(c.id),
            c.name,
            () => autoApplyTop({ categoryIds: String(draftFilters.categoryIds || '') === String(c.id) ? undefined : c.id }),
          ))}
          {showMoreButton('category', cats.length)}
        </>
      );
    } else if (openGroup === 'countryTop') {
      chips = (
        <>
          {optionChip(!(draftFilters.countryIds?.length), 'Any country', () => autoApplyTop({ countryIds: undefined, cityIds: undefined }))}
          {(expandedGroups.countryTop ? (fd.countries || []) : (fd.countries || []).slice(0, 10)).map((c: any) => optionChip(
            (draftFilters.countryIds || []).includes(c.id),
            c.name,
            () => autoApplyTop({ countryIds: [c.id], cityIds: undefined }),
          ))}
          {showMoreButton('countryTop', (fd.countries || []).length)}
        </>
      );
    } else if (openGroup === 'gender') {
      chips = (
        <>
          {optionChip(!draftFilters.gender, 'Any gender', () => autoApplyTop({ gender: undefined }))}
          {optionChip(draftFilters.gender === 'male', 'Male', () => autoApplyTop({ gender: 'male' }))}
          {optionChip(draftFilters.gender === 'female', 'Female', () => autoApplyTop({ gender: 'female' }))}
          {optionChip(draftFilters.gender === 'both', 'Both', () => autoApplyTop({ gender: 'both' }))}
        </>
      );
    } else if (openGroup === 'age') {
      const activeRange = TOP_AGE_RANGES.find(r => String(draftFilters.ageFrom ?? '') === String(r.from ?? '') && String(draftFilters.ageTo ?? '') === String(r.to ?? '') && (draftFilters.ageFrom !== undefined || draftFilters.ageTo !== undefined));
      chips = (
        <>
          {optionChip(!draftFilters.ageFrom && !draftFilters.ageTo, 'Any age', () => autoApplyTop({ ageFrom: undefined, ageTo: undefined }))}
          {TOP_AGE_RANGES.map(r => optionChip(
            activeRange?.id === r.id,
            r.label,
            () => autoApplyTop({ ageFrom: r.from, ageTo: r.to }),
          ))}
        </>
      );
    }
    return (
      <div className="rounded-2xl bg-white px-4 py-3.5" style={{ border: '1px solid rgba(11, 30, 107, 0.15)' }}>
        <div className="mb-3 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">
          {TOP_LABELS[openGroup || ''] || 'Filters'}
        </div>
        <div className="flex flex-wrap gap-2">{chips}</div>
      </div>
    );
  };

  const isTopGroup = !!openGroup && ['category', 'countryTop', 'gender', 'age'].includes(openGroup);

  const moreFiltersContent = isTopGroup ? (
    <>
      <div className="mb-3 font-extrabold text-[#0B1E6B]">{TOP_LABELS[openGroup || '']}</div>
      {topPanel()}
    </>
  ) : (
    <>
      <div className="mb-3 font-extrabold text-[#0B1E6B]">{FILTER_GROUPS.find(g => g.key === openGroup)?.label || 'Filters'}</div>
      <div className="grid gap-4">
        {FILTER_GROUPS.filter(g => g.key === openGroup).map(g => {
          const expanded = !!expandedGroups[g.key];
          const shownOptions = expanded ? g.options : g.options.slice(0, 10);
          return (
            <div key={g.key} className="rounded-2xl bg-white px-4 py-3.5" style={{ border: '1px solid rgba(11, 30, 107, 0.15)' }}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">{g.label}</span>
                {groupCount(g) > 0 && (
                  <span className="rounded-full bg-[#FF4FA3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B1E6B]">{groupCount(g)} selected</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {g.options.length === 0 && <span className="text-sm text-[#4A5588]">No options</span>}
                {g.single ? (
                  <>
                    {optionChip(!draftFilters.projectTypeId, 'All project types', () => handleFilterChange('projectTypeId', ''))}
                    {shownOptions.map((o: any) => optionChip(
                      String(draftFilters.projectTypeId || '') === String(o.id),
                      o.name,
                      () => handleFilterChange('projectTypeId', String(draftFilters.projectTypeId || '') === String(o.id) ? '' : o.id),
                    ))}
                  </>
                ) : (
                  shownOptions.map((o: any) => optionChip(
                    (draftFilters[g.key] || []).includes(o.id),
                    o.name,
                    () => handleMultiChange(g.key, o.id),
                  ))
                )}
                {g.options.length > 10 && (
                  <button
                    type="button"
                    onClick={() => setExpandedGroups(p => ({ ...p, [g.key]: !p[g.key] }))}
                    className="rounded-full px-4 py-2 text-sm font-extrabold"
                    style={{ border: '2px dashed #0B1E6B', background: '#FFEAF4', color: '#0B1E6B' }}
                  >
                    {expanded ? 'Show less' : `Show more (${g.options.length - 10})`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => {
            const next = { ...draftFilters };
            delete next.projectTypeId;
            delete next.countryIds;
            delete next.languageIds;
            delete next.nationalityIds;
            delete next.cityIds;
            setDraftFilters(next);
            draftRef.current = next;
            setPagination(prev => ({ ...prev, page: 1 }));
            setAppliedFilters(next);
          }}
          className="rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#C71E7B]"
          style={{ border: '2px solid #0B1E6B' }}
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => { applyFilters(); setOpenGroup(null); }}
          className="flex-1 rounded-xl px-5 py-3 text-sm font-extrabold text-white"
          style={{ background: '#0B1E6B' }}
        >
          Apply Filters
        </button>
      </div>
    </>
  );

  return (
    <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-[120px] pt-12 sm:px-8 lg:px-20 lg:pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">{heroEyebrow}</div>
          <h1 className="m-0 mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {heroHeading}
          </h1>
          <p className="m-0 mt-[18px] max-w-[620px] text-[16px] leading-[1.6] text-white sm:text-[18px]">{heroDescription}</p>
        </div>
      </section>

      {/* FILTER CARD (overlaps the hero) */}
      <section className="relative z-10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20" style={{ marginTop: '-64px' }}>
          <form
            onSubmit={(e) => { e.preventDefault(); applyFilters(); }}
            className="rounded-[28px] bg-white p-5 shadow-[0_14px_40px_rgba(11,30,107,0.18)] sm:p-[26px]"
        
          >
            {/* One wrapping row on larger screens: whatever does not fit beside the dropdowns (the
                Filter button, search and buttons) continues on the same next line. */}
            <div className="hidden flex-col gap-3 md:flex">
              {/* Row 1: Category / Country / Gender / Age + search + Filter */}
              <div className="flex flex-wrap items-center gap-3">
                {[
                  { key: 'category', label: 'Category', count: draftFilters.categoryIds ? 1 : 0 },
                  { key: 'countryTop', label: 'Country', count: draftFilters.countryIds?.length || 0 },
                  { key: 'gender', label: 'Gender', count: draftFilters.gender ? 1 : 0 },
                  { key: 'age', label: 'Age', count: (draftFilters.ageFrom || draftFilters.ageTo) ? 1 : 0 },
                ].map(g => {
                  const isOpen = openGroup === g.key;
                  return (
                    <button
                      key={g.key}
                      type="button"
                      onClick={() => setOpenGroup(isOpen ? null : g.key)}
                      aria-expanded={isOpen}
                      className="flex min-w-0 flex-[1_1_140px] items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm font-bold"
                      style={isOpen
                        ? { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#0B1E6B', color: '#fff' }
                        : g.count
                          ? { border: '2px solid #C71E7B', background: '#fff' }
                          : { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#fff' }}
                    >
                      <span>{g.count ? `${g.label}: ${g.count}` : g.label}</span>
                      <span className="text-[11px]">▾</span>
                    </button>
                  );
                })}
                <span className="flex min-w-[200px] flex-[1_1_240px] items-center gap-2 rounded-full border-1 border-[#0B1E6B]/15 bg-white px-4 py-[10px]">
                  <Search className="h-[18px] w-[18px] shrink-0 text-[#0B1E6B]" />
                  <input
                    type="text"
                    placeholder="Search jobs"
                    aria-label="Search jobs"
                    value={draftFilters.search || ''}
                    onChange={e => handleFilterChange('search', e.target.value)}
                    className="w-full bg-transparent text-[15px] font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588]"
                  />
                </span>
                <button type="submit" className={`${pillButton} shrink-0`}>Search</button>
              </div>

              {/* Tray for Row-1 filters opens right below Row 1 */}
              {openGroup && ['category', 'countryTop', 'gender', 'age'].includes(openGroup) && (
                <div className="rounded-3xl bg-[#FFEAF4] px-5 py-[18px]">
                  {moreFiltersContent}
                </div>
              )}

              {/* Row 2: remaining filters */}
              <div className="flex flex-wrap items-center gap-3">
                {[
                  { key: 'projectTypeId', label: 'Project type' },
                  { key: 'countryIds', label: 'Country' },
                  { key: 'languageIds', label: 'Language' },
                  { key: 'nationalityIds', label: 'Nationality' },
                ].map(g => {
                  const count = g.key === 'projectTypeId' ? (draftFilters.projectTypeId ? 1 : 0) : (draftFilters[g.key]?.length || 0);
                  const isOpen = openGroup === g.key;
                  return (
                    <button
                      key={g.key}
                      type="button"
                      onClick={() => setOpenGroup(isOpen ? null : g.key)}
                      aria-expanded={isOpen}
                      className="flex min-w-0 flex-[1_1_140px] items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm font-bold"
                      style={isOpen
                        ? { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#0B1E6B', color: '#fff' }
                        : count
                          ? { border: '2px solid #C71E7B', background: '#fff' }
                          : { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#fff' }}
                    >
                      <span>{count ? `${g.label}: ${count}` : g.label}</span>
                      <span className="text-[11px]">▾</span>
                    </button>
                  );
                })}
              </div>
            </div>

              {/* Filter tray for Row-2 filters opens below Row 2 */}
              {openGroup && !['category', 'countryTop', 'gender', 'age'].includes(openGroup) && (
                <div className="mt-4 hidden rounded-3xl bg-[#FFEAF4] px-5 py-[18px] md:block">
                  {moreFiltersContent}
                </div>
              )}

              {/* Phones: search with one icon that opens the drawer with every filter. */}
              <div className="flex items-center gap-3 md:hidden">
                <span className="flex min-w-0 flex-1 items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-[10px]">
                  <Search className="h-[18px] w-[18px] shrink-0 text-[#0B1E6B]" />
                  <input
                    type="text"
                    placeholder="Search jobs"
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
      <section ref={resultsRef} aria-busy={loading} className="scroll-mt-28 pb-24 pt-11">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20">
          <div className="flex flex-wrap items-center justify-between gap-3.5">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight text-[#0B1E6B] sm:text-[28px]">
                Showing {pagination.total === 0 ? 0 : (pagination.page - 1) * PAGE_SIZE + 1}-{Math.min(pagination.page * PAGE_SIZE, pagination.total)} of {pagination.total.toLocaleString()} jobs
              </h2>
              {hasFilters && (
                <button type="button" onClick={resetFilters} className="cursor-pointer text-sm font-extrabold text-[#C71E7B] underline underline-offset-2">
                  Clear all
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-sm font-bold text-[#0B1E6B]">
              <label className="flex items-center gap-2">
                Show
                <select value={draftFilters.status} onChange={e => handleAutoFilterChange('status', e.target.value)} className={smallSelectClass} style={selectStyle}>
                  <option value="all">All jobs</option>
                  <option value="active">Open</option>
                  <option value="expired">Closed</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                Filter by
                <select value={draftFilters.paymentType || ''} onChange={e => handleAutoFilterChange('paymentType', e.target.value)} className={smallSelectClass} style={selectStyle}>
                  <option value="">All</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                Sort by
                <select value={draftFilters.sort} onChange={e => handleAutoFilterChange('sort', e.target.value)} className={smallSelectClass} style={selectStyle}>
                  <option value="latest">Latest jobs</option>
                  <option value="oldest">Oldest first</option>
                  <option value="expiring_soon">Expiring soon</option>
                  <option value="most_viewed">Most viewed</option>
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
                <p className="m-0 mt-2 text-[15px] text-[#4A5588]">No jobs match your filters right now. Try widening the age range or clearing a filter.</p>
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
                const budget = firstRole ? formatBudget(firstRole) : null;
                const city = job.castingCity?.name || '';
                const company = job.company?.companyName || '';
                const showSticker = !isExpired && daysLeft !== null && daysLeft <= EXPIRING_SOON_DAYS;
                const lastDay = daysLeft !== null && daysLeft <= 1;

                return (
                  <article key={job.id} className="group relative">
                    <div
                      className="yc-lift flex h-full min-w-0 flex-col overflow-hidden rounded-[28px] bg-white"
                      style={{ border: "1px solid rgba(11, 30, 107, 0.10)",boxShadow: 'rgba(11, 30, 107, 0.09) 0px 10px 34px', opacity: isExpired ? 0.72 : 1 }}
                    >
                      <div className="relative h-[190px] shrink-0 bg-[#0B1E6B]">
                        <img
                          src={job.image || getCategoryImage(job.category?.name)}
                          alt={job.title || 'Job photo'}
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
                          <span className={`shrink-0 text-[13px] font-bold ${isExpired ? 'text-[#5B6285]' : 'text-[#4A5588]'}`}>
                            {isExpired ? 'Closed' : 'Open'}
                          </span>
                        </div>

                        <h3 className="m-0 mt-3.5 font-grotesque text-[23px] font-extrabold leading-[1.15] text-[#0B1E6B]">
                          <Link to={`/jobs/${job.id}`} className="text-[#0B1E6B] no-underline transition-colors hover:text-[#C71E7B]">
                            {job.title || 'Untitled'}
                          </Link>
                        </h3>

                        {city && (
                          <div className="mt-2 flex items-center gap-1.5 text-[14px] text-[#4A5588]">
                            <MapPin className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
                            <span className="min-w-0 truncate">{city}</span>
                          </div>
                        )}
                        {company && (
                          <div className={`${city ? 'mt-1' : 'mt-2'} flex items-center gap-1.5 text-[13px] text-[#4A5588]`}>
                            <span className="min-w-0 truncate">{company}</span>
                            {job.company?.user?.isVerified && (
                              <BadgeCheck className="h-[15px] w-[15px] shrink-0 text-[#C71E7B]" aria-label="Verified company" />
                            )}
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
                          {job.paymentInfo && (
                            <span
                              className="inline-flex items-center rounded-full text-[14px] font-extrabold"
                              style={isPaid
                                ? { background: '#0B1E6B', color: '#ffffff', padding: '8px 18px' }
                                : { border: '2px solid #0B1E6B', color: '#0B1E6B', padding: '6px 16px' }}
                            >
                              {isPaid ? 'Paid' : 'Unpaid'}
                            </span>
                          )}
                          {/* ml-auto keeps the actions on the right when a narrow card wraps them onto a second line. */}
                          <span className="ml-auto flex items-center gap-3.5">
                            {isExpired ? (
                              <span className="inline-flex items-center rounded-full bg-[#E7E8EF] px-[18px] py-[9px] text-[14px] font-extrabold text-[#5B6285]">
                                Expired
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => handleQuickApply(e, job)}
                                className="cursor-pointer rounded-full border-0 bg-[#FF4FA3] px-[22px] py-[11px] text-[14px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                              >
                                Quick apply
                              </button>
                            )}
                            <Link to={`/jobs/${job.id}`} className="whitespace-nowrap text-[14px] font-extrabold text-[#C71E7B] no-underline hover:underline">
                              View details
                            </Link>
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
            aria-labelledby="job-filters-title job-filters-title-more"
            className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl transition-transform duration-150"
            style={{ transform: drawerOpen ? 'translateX(0)' : 'translateX(100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0B1E6B] px-5 py-4 text-white">
              <h2 id="job-filters-title" className="m-0 font-grotesque text-[22px] font-extrabold leading-tight md:hidden">Filters</h2>
              <h2 id="job-filters-title-more" className="m-0 hidden font-grotesque text-[22px] font-extrabold leading-tight md:block">More filters</h2>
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
              {/* Phones have no filter row on the page, so the drawer carries these too. */}
              <div className="flex flex-col gap-5 md:hidden">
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
                <label className="block">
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
              </div>
              <label className="block">
                <span className={drawerLabel}>Project type</span>
                <select
                  value={draftFilters.projectTypeId || ''}
                  onChange={e => handleFilterChange('projectTypeId', e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">All project types</option>
                  {fd.projectTypes?.map((pt: any) => <option key={pt.id} value={pt.id}>{pt.name}</option>)}
                </select>
              </label>
              <MultiSelectDropdown label="Country" options={fd.countries || []} selected={draftFilters.countryIds || []} onToggle={(id) => handleMultiChange('countryIds', id)} />
              <MultiSelectDropdown label="Language" options={fd.languages || []} selected={draftFilters.languageIds || []} onToggle={(id) => handleMultiChange('languageIds', id)} />
              <MultiSelectDropdown label="Nationality" options={fd.nationalities || []} selected={draftFilters.nationalityIds || []} onToggle={(id) => handleMultiChange('nationalityIds', id)} />
              <p className="m-0 text-[13px] leading-[1.6] text-[#4A5588]">
                Jobs that have at least one role matching every filter you pick are shown.
              </p>
            </div>

            <div className="sticky bottom-0 mt-auto flex gap-3 border-t-2 border-[#0B1E6B]/15 bg-white p-5">
              <button type="button" onClick={() => { resetFilters(); setDrawerOpen(false); }} className={`${pillOutline} flex-1`}>
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
              <button type="button" onClick={() => { applyFilters(); setDrawerOpen(false); }} className={`${pillButton} flex-[2]`}>
                Apply filters
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* QUICK APPLY: pick a role */}
      {rolesOpen && (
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
                    See plans
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            ) : (
              <>
                {quickJob.description && (
                  <p className="m-0 mt-[22px] text-[15px] leading-[1.6] text-[#4A5588]">{truncate(stripHtml(quickJob.description), 300)}</p>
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

      {/* Role application form */}
      {applyRole && (
        <ApplicationPopup
          jobId={quickJob?.id}
          role={applyRole}
          isExpired={false}
          onClose={() => setApplyRole(null)}
          onApplied={() => { setApplyRole(null); setQuickJob(null); }}
        />
      )}

      {toast && (
        <div role="status" className="fixed bottom-6 right-6 z-[100] flex items-center gap-2.5 rounded-full bg-[#0B1E6B] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_40px_rgba(11,30,107,0.35)]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF4FA3]" />
          {toast}
        </div>
      )}
    </div>
  );
};

export default BrowseJobs;
