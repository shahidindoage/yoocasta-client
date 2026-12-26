import { useState, useEffect, useRef, Fragment } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';

import { getTalentFilterOptions, searchTalents } from '../../api/talent.api';
import {
  FaTheaterMasks,
  FaVideo,
  FaFilm,
  FaMicrophone,
  FaPaintBrush,
  FaCamera,
  FaBullhorn,
  FaMusic,
  IconType,
} from 'react-icons/fa';
import { FaPersonWalkingLuggage, FaPersonDress } from 'react-icons/fa6'; // hostess, dancer
import { GiWalk } from 'react-icons/gi'; // models
import { MapPin, X, Send, ChevronDown, ChevronUp, ChevronRight, Heart, Search, RotateCcw, Filter } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getCastBags, addTalentsToBag, createCastBag } from '../../api/castBag.api';
import { getFavouriteIds, addFavourite, removeFavourite } from '../../api/favourites.api';
import { getMyJobs } from '../../api/job.api';
import { sendInvitation } from '../../api/invitations.api';
import api from '../../api/axios';
import { getCachedVideoUrl, getCachedVideoUrlSync } from '../../utils/videoCache';
import { getCachedCms, setCachedCms } from '../../utils/cmsCache';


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
    <div ref={ref} style={{ position: 'relative' }}>
      <span style={{ fontSize: '11px', color: '#C71E7B', fontWeight: 'bold', display: 'block', marginBottom: '8px', letterSpacing: '0.5px' }}>
        {label.toUpperCase()}
      </span>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', textAlign: 'left', background: '#fff', color: selected.length ? '#C71E7B' : '#333',
          border: '2px solid #0B1E6B', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', cursor: 'pointer',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}
      >
        {summary}
        <span style={{ fontSize: '10px', color: '#C71E7B' }}>{open ? <ChevronUp style={{ width: '15px', height: '15px' }} /> : <ChevronDown style={{ width: '15px', height: '15px' }} />}</span>
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 50,
          background: '#fff', border: '2px solid #0B1E6B', borderRadius: '8px',
          overflow: 'hidden', boxShadow: '0 8px 24px rgba(11,30,107,0.3)',
        }}>
          <div style={{ padding: '8px', borderBottom: '1px solid #f0d9e7' }}>
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label}...`}
              style={{
                width: '100%', border: '1px solid #f0d9e7', borderRadius: '6px', padding: '6px 10px',
                fontSize: '12px', color: '#333', outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ maxHeight: '220px', overflowY: 'auto', padding: '8px' }}>
            {filteredOptions.length === 0 && (
              <p style={{ fontSize: '12px', color: '#999', padding: '6px 4px' }}>No options found</p>
            )}
            {filteredOptions.map(opt => (
              <label key={opt.id} style={{ fontSize: '12px', color: '#555', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '6px 4px' }}>
                <input type="checkbox" checked={selected.includes(opt.id)} onChange={() => onToggle(opt.id)} />
                {opt.name}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const DEFAULT_FILTERS = { sort: 'newest' };

const STATIC_CATEGORIES = [
  'Actors & Extras', 'Cinematographers / Videographers', 'Dancers',
  'Directors', 'Hostesses', 'MC/RJ/VJ/Voice Over', 'Makeup & Hairstylists',
  'Models', 'Photographers', 'Promoters', 'Singers',
];

const STATIC_LOCATIONS = [
  'Sharjah, United Arab Emirates', 'Dubai, United Arab Emirates',
  'Abu Dhabi, United Arab Emirates', 'Al Ayn, United Arab Emirates',
  '`Ajman, United Arab Emirates', 'Al Fujayrah, United Arab Emirates',
];

const CATEGORY_ICONS: Record<string, IconType> = {
  'Actors & Extras': FaTheaterMasks,
  'Cinematographers / Videographers': FaVideo,
  'Dancers': FaPersonDress,
  'Directors': FaFilm,
  'Hostesses': FaPersonWalkingLuggage,
  'MC/RJ/VJ/Voice Over': FaMicrophone,
  'Makeup & Hairstylists': FaPaintBrush,
  'Models': GiWalk,
  'Photographers': FaCamera,
  'Promoters': FaBullhorn,
  'Singers': FaMusic,
};
const DEFAULT_CATEGORY_ICON: IconType = FaTheaterMasks;

const EAV_CONFIG: Record<string, Record<string, { label: string; type: 'multiSelect' | 'text'; staticOptions?: string[] }>> = {
  'Singers': {
    singing_language: { label: 'Singing Language', type: 'multiSelect' },
    style_of_songs: { label: 'Style of Songs', type: 'multiSelect' },
    singer_individual_or_band: { label: 'Individual or Band', type: 'multiSelect', staticOptions: ['Individual', 'Band'] },
  },
  'Dancers': {
    style_of_dance: { label: 'Style of Dance', type: 'multiSelect' },
    dancer_individual_or_band: { label: 'Individual or Troupe', type: 'multiSelect', staticOptions: ['Individual', 'Troupe'] },
  },
  'Photographers': {
    camera_worked_on: { label: 'Camera Worked On', type: 'text' },
    photography_types: { label: 'Photography Types', type: 'multiSelect' },
  },
  'Directors': {
    director_types_of_project: { label: 'Types of Project', type: 'multiSelect' },
    director_assistant_level: { label: 'Role Level', type: 'multiSelect' },
  },
  'Cinematographers / Videographers': {
    cinematographer_cameras: { label: 'Camera Worked On', type: 'text' },
    cinematographer_project_types: { label: 'Types of Project', type: 'multiSelect' },
  },
  'Makeup & Hairstylists': {
    makeup_project_types: { label: 'Types of Project', type: 'multiSelect' },
    makeup_or_hairstylist: { label: 'Specialization', type: 'multiSelect', staticOptions: ['Makeup', 'Hairstylist', 'Both'] },
  },
  'MC/RJ/VJ/Voice Over': {
    voiceover_project_types: { label: 'Types of Project', type: 'multiSelect' },
    voiceover_role_type: { label: 'Role Type', type: 'multiSelect', staticOptions: ['MC', 'RJ', 'VJ', 'Voiceover', 'TV Presenter'] },
  },
};

const AGE_RANGES = [
  { id: 'below18', label: 'Below 18', from: undefined as number | undefined, to: 17 },
  { id: '18-25', label: '18–25', from: 18, to: 25 },
  { id: '26-35', label: '26–35', from: 26, to: 35 },
  { id: '36-50', label: '36–50', from: 36, to: 50 },
  { id: '51+', label: '51+', from: 51, to: undefined as number | undefined },
];

// Physical numeric fields (options come from the API's physicalNumeric)
const PHYSICAL_NUMERIC_FIELDS = [
  { key: 'height', label: 'Height', unit: 'cm', step: 10 },
  { key: 'weight', label: 'Weight', unit: 'kg', step: 10 },
  { key: 'chest', label: 'Chest size', unit: 'cm', step: 10 },
  { key: 'waist', label: 'Waist size', unit: 'cm', step: 10 },
  { key: 'shoeSize', label: 'Shoe size', unit: 'EU', step: 2 },
];

// Physical categorical fields (options come from the API's physicalCategorical)
const PHYSICAL_CATEGORICAL_FIELDS = [
  { key: 'eyeColor', label: 'Eye color' },
  { key: 'hairColor', label: 'Hair color' },
  { key: 'hairType', label: 'Hair type' },
  { key: 'hairLength', label: 'Hair length' },
  { key: 'bodyStructure', label: 'Body structure' },
  { key: 'tattoo', label: 'Tattoos' },
];

// Display-only title casing (actual stored value is still used as the filter id)
const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

// Build easy, evenly-sized range pills (aligned to the step) from the actual DB values
const buildNumericRanges = (values: number[], unit: string, step = 10) => {
  // Normalize messy stored values (meters vs cm, junk, out-of-range)
  let clean = (values || []).filter(v => typeof v === 'number' && isFinite(v) && v > 0);
  if (unit === 'cm') {
    clean = clean.map(v => (v < 3 ? v * 100 : v)).filter(v => v >= 50 && v <= 260);
  } else if (unit === 'kg') {
    clean = clean.filter(v => v >= 20 && v <= 250);
  } else if (unit === 'EU') {
    clean = clean.filter(v => v >= 20 && v <= 60);
  }
  clean = Array.from(new Set(clean.map(v => Math.round(v)))).sort((a, b) => a - b);
  if (!clean.length) return [] as { id: string; label: string; from: number; to: number }[];
  const min = clean[0];
  const max = clean[clean.length - 1];
  const start = Math.floor(min / step) * step;
  const out: { id: string; label: string; from: number; to: number }[] = [];
  for (let s = start; s <= max; s += step) {
    const e = s + step - 1;
    out.push({ id: `${s}-${e}`, label: `${s}–${e} ${unit}`, from: s, to: e });
  }
  return out;
};

const shortId = (id?: string) => (id ? `YC${id.replace(/-/g, '').slice(0, 8).toUpperCase()}` : 'YC00000000');

const shimmerStyle: React.CSSProperties = {
  background: 'linear-gradient(90deg, #fce7f3 25%, #fbcfe8 50%, #fce7f3 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s ease-in-out infinite',
  borderRadius: '8px',
};

const SkeletonBlock = ({ width = '100%', height = '40px' }: { width?: string; height?: string }) => (
  <div style={{ ...shimmerStyle, width, height }} />
);

const TalentCardSkeleton = () => (
  <div style={{ position: 'relative', aspectRatio: '4 / 5', borderRadius: '26px', overflow: 'hidden', border: '5px solid #0B1E6B', boxSizing: 'border-box' }}>
    <div style={{ ...shimmerStyle, width: '100%', height: '100%', borderRadius: 0 }} />
    <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px' }}>
      <SkeletonBlock width="65%" height="24px" />
      <div style={{ marginTop: '8px' }}><SkeletonBlock width="45%" height="14px" /></div>
    </div>
  </div>
);

const BrowseTalents = () => {
  const [talents, setTalents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });

  const [draftFilters, setDraftFilters] = useState<any>(DEFAULT_FILTERS);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hasUrlParams = !!(searchParams.get('search') || searchParams.get('gender') || searchParams.get('category') || searchParams.get('city'));
  const [appliedFilters, setAppliedFilters] = useState<any>(hasUrlParams ? null : DEFAULT_FILTERS);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [detailTalent, setDetailTalent] = useState<any>(null);
  const [detailPhoto, setDetailPhoto] = useState<string>('');
  const [bioExpanded, setBioExpanded] = useState(false);
  const [showAllCats, setShowAllCats] = useState(false);

  const [showFilters, setShowFilters] = useState(false); // Professional Attributes in drawer
  const [showPhysicalFilters, setShowPhysicalFilters] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);

  // Design filter bar state
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [showMore, setShowMore] = useState(false);
  const [openProf, setOpenProf] = useState<string | null>(null);
  const [expandedOptions, setExpandedOptions] = useState<Record<string, boolean>>({});

  const [dynamicOptions, setDynamicOptions] = useState<any>(null);
  const [dynamicLoading, setDynamicLoading] = useState(true);
  const [filterData, setFilterData] = useState<any>(null);

  const [cms, setCms] = useState<any>(() => getCachedCms('browse-talents'));
  const [videoSrc, setVideoSrc] = useState<string | null>(() => {
    const cached = getCachedCms('browse-talents');
    const url = cached?.videoUrl || 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/casting_video/casting_video_10107.mp4';
    return getCachedVideoUrlSync(url);
  });
  const videoRef = useRef<HTMLVideoElement>(null);

  const { user } = useAuthStore();
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [castBagTalent, setCastBagTalent] = useState<any>(null);
  const [castBags, setCastBags] = useState<any[]>([]);
  const [selectedBagIds, setSelectedBagIds] = useState<string[]>([]);
  const [castBagsLoading, setCastBagsLoading] = useState(false);
  const [castBagLoading, setCastBagLoading] = useState(false);
  const [castBagMsg, setCastBagMsg] = useState('');
  const [newBagName, setNewBagName] = useState('');
  const [creatingBag, setCreatingBag] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const refreshCastBags = () => {
    setCastBagsLoading(true);
    getCastBags().then(res => setCastBags(res.data.data || [])).catch(() => {}).finally(() => setCastBagsLoading(false));
  };

  const [inviteTalent, setInviteTalent] = useState<any>(null);
  const [inviteJobs, setInviteJobs] = useState<any[]>([]);
  const [inviteJobsLoading, setInviteJobsLoading] = useState(false);
  const [inviteSendingJobs, setInviteSendingJobs] = useState<Set<string>>(new Set());
  const [inviteMsg, setInviteMsg] = useState('');

  const [selectedTalentIds, setSelectedTalentIds] = useState<Set<string>>(new Set());
  const [zCardLoading, setZCardLoading] = useState(false);

  useEffect(() => {
    if (user?.role === 'RECRUITER') {
      getFavouriteIds().then(res => setFavouriteIds(res.data.data || [])).catch(() => {});
    }
  }, [user]);

  const toggleFavourite = async (talentUserId: string) => {
    try {
      if (favouriteIds.includes(talentUserId)) {
        await removeFavourite(talentUserId);
        setFavouriteIds(prev => prev.filter(id => id !== talentUserId));
      } else {
        await addFavourite(talentUserId);
        setFavouriteIds(prev => [...prev, talentUserId]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const downloadZCard = async (talent: any) => {
    setZCardLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${import.meta.env.VITE_API_URL}/recruiter/z-card`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ talentIds: [talent.id] }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zcard-${talent.firstName || talent.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err: any) {
      alert('Z Card failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setZCardLoading(false);
    }
  };

  useEffect(() => {
    const url = 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/static/filterOptions.json?t=' + Date.now();
    fetch(url)
      .then(r => { if (!r.ok) throw new Error('R2 fetch failed'); return r.json(); })
      .then(setFilterData)
      .catch(() => fetch('/static/filterOptions.json').then(r => r.json()).then(setFilterData));
  }, []);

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

    const cached = getCachedCms('browse-talents');
    if (cached) applyMeta(cached);

    let active = true;
    api.get('/cms/browse-talents')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const d = res.data.data;
        setCms(d);
        setCachedCms('browse-talents', d);
        applyMeta(d);
      })
      .catch(() => { if (!cached) setCms({}); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const url = cms?.videoUrl || 'https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/casting_video/casting_video_10107.mp4';
    if (getCachedVideoUrlSync(url)) return;
    getCachedVideoUrl(url);
  }, [cms?.videoUrl]);

  useEffect(() => {
    const initial: any = { ...DEFAULT_FILTERS };
    let hasParam = false;

    const search = searchParams.get('search');
    const gender = searchParams.get('gender');
    const categoryName = searchParams.get('category');
    const cityName = searchParams.get('city');

    if (search) { initial.search = search; hasParam = true; }
    if (gender) { initial.gender = gender; hasParam = true; }

    if (categoryName && filterData) {
      const match = filterData.categories.find((c: any) => c.name === categoryName);
      if (match) { initial.categories = [match.id]; initial.categoryName = categoryName; hasParam = true; }
    }

    if (cityName && filterData) {
      const match = filterData.cities.find((c: any) => c.name === cityName);
      if (match) {
        initial.cityId = match.id;
        initial.countryId = match.countryId;
        const country = filterData.countries.find((c: any) => c.id === match.countryId);
        initial.location = country ? `${cityName}, ${country.name}` : cityName;
        hasParam = true;
      }
    }

    if (hasParam) {
      setDraftFilters(initial);
    }
    setAppliedFilters(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterData, searchParams.toString()]);

  useEffect(() => {
    if (searchParams.toString()) {
      const t = setTimeout(() => {
        const el = document.getElementById('talents-section');
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 16, behavior: 'smooth' });
      }, 50);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  useEffect(() => {
    if (!dynamicOptions) {
      setDynamicLoading(true);
      getTalentFilterOptions()
        .then(res => setDynamicOptions(res.data.data))
        .catch(() => {})
        .finally(() => setDynamicLoading(false));
    }
  }, [dynamicOptions, showMore]);

  useEffect(() => {
    if (!appliedFilters) return;
    let cancelled = false;
    const requestedPage = pagination.page;
    const fetchTalents = async () => {
      const cacheKey = JSON.stringify({ v: 2, filters: appliedFilters, page: requestedPage });
      let hasCached = false;

      try {
        const cached = sessionStorage.getItem('bt_cache');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.key === cacheKey) {
            if (cancelled) return;
            setTalents(parsed.talents);
            setPagination(parsed.pagination);
            hasCached = true;
          }
        }
      } catch {}

      if (hasCached) setLoading(false); else setLoading(true);

      try {
        const res = await searchTalents({ ...appliedFilters, page: requestedPage, limit: 12 });
        if (cancelled) return;
        const talents = res.data.data.data;
        const pg = res.data.data.pagination;
        setTalents(talents);
        setPagination(pg);
        sessionStorage.setItem('bt_cache', JSON.stringify({ key: cacheKey, talents, pagination: pg }));
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchTalents();
    return () => { cancelled = true; };
  }, [appliedFilters, pagination.page]);

  const handleFilterChange = (key: string, value: any) => {
    setDraftFilters((prev: any) => ({ ...prev, [key]: value || undefined }));
  };

  const handleMultiChange = (key: string, id: string) => {
    setDraftFilters((prev: any) => {
      const current = prev[key] || [];
      return { ...prev, [key]: current.includes(id) ? current.filter((x: string) => x !== id) : [...current, id] };
    });
  };

  const applyFilters = () => {
    setLoading(true);
    setPagination(prev => ({ ...prev, page: 1 }));
    setAppliedFilters({ ...draftFilters });
  };

  const resetFilters = () => {
    setLoading(true);
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters({ ...DEFAULT_FILTERS });
    setPagination({ total: 0, page: 1, totalPages: 1 });
    setOpenFilter(null);
    setShowMore(false);
    setOpenProf(null);
  };

  const toggleProfessionalValue = (key: string, val: string) => {
    setDraftFilters((prev: any) => {
      const pro: { key: string; values: string[] }[] = prev.professional ? [...prev.professional] : [];
      const idx = pro.findIndex(p => p.key === key);
      if (idx === -1) {
        pro.push({ key, values: [val] });
      } else {
        const current = pro[idx].values;
        const nextValues = current.includes(val) ? current.filter(v => v !== val) : [...current, val];
        if (nextValues.length === 0) pro.splice(idx, 1);
        else pro[idx] = { key, values: nextValues };
      }
      return { ...prev, professional: pro };
    });
  };

  const setProfessionalText = (key: string, val: string) => {
    setDraftFilters((prev: any) => {
      const pro = (prev.professional || []).filter((p: any) => p.key !== key);
      if (val) pro.push({ key, values: [val] });
      return { ...prev, professional: pro };
    });
  };

  // ---- Design filter bar helpers (apply immediately on pick) ----
  const applyDraft = (next: any) => {
    setLoading(true);
    setDraftFilters(next);
    setPagination(prev => ({ ...prev, page: 1 }));
    setAppliedFilters({ ...next });
  };

  const mkOpts = (arr: any[]) => (arr || []).map((x: any) => ({ id: x.id, label: x.name }));

  const toggleIn = (arr: string[] | undefined, id: string) => {
    const cur = arr || [];
    return cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
  };

  const buildGroups = () => {
    const fd = filterData || {};
    const api = dynamicOptions || {};
    // Prefer API lists (already limited to values present in talents); fall back to static
    const countries = (api.countries?.length ? api.countries : fd.countries) || [];
    const cities = (api.cities?.length ? api.cities : fd.cities) || [];
    const nationalities = (api.nationalities?.length ? api.nationalities : fd.nationalities) || [];
    const ethnicities = (api.ethnicities?.length ? api.ethnicities : fd.ethnicities) || [];
    const languages = (api.languages?.length ? api.languages : fd.languages) || [];
    const dialects = (api.dialects?.length ? api.dialects : fd.dialects) || [];
    const countryIds = draftFilters.countryIds || [];
    const groups: Record<string, { label: string; options: { id: string; label: string }[]; multiple?: boolean; selected: (d: any) => string[]; pick: (n: any, id: string) => void; clear: (n: any) => void }> = {};

    groups.category = {
      label: 'Category',
      options: mkOpts(fd.categories),
      selected: (d) => d.categories || [],
      pick: (n, id) => { n.categories = [id]; n.categoryName = (fd.categories || []).find((c: any) => c.id === id)?.name; },
      clear: (n) => { delete n.categories; delete n.categoryName; delete n.categoryId; },
    };
    groups.ethnicity = {
      label: 'Ethnicity',
      multiple: true,
      options: mkOpts(ethnicities),
      selected: (d) => d.ethnicities || [],
      pick: (n, id) => { n.ethnicities = toggleIn(n.ethnicities, id); },
      clear: (n) => { delete n.ethnicities; },
    };
    groups.gender = {
      label: 'Gender',
      options: [{ id: 'male', label: 'Male' }, { id: 'female', label: 'Female' }],
      selected: (d) => (d.gender ? [d.gender] : []),
      pick: (n, id) => { n.gender = id; },
      clear: (n) => { delete n.gender; },
    };
    groups.age = {
      label: 'Age',
      options: AGE_RANGES.map(a => ({ id: a.id, label: a.label })),
      selected: (d) => (d._age ? [d._age] : []),
      pick: (n, id) => { const r = AGE_RANGES.find(a => a.id === id)!; n._age = id; n.ageFrom = r.from; n.ageTo = r.to; },
      clear: (n) => { delete n._age; delete n.ageFrom; delete n.ageTo; },
    };
    groups.country = {
      label: 'Country',
      multiple: true,
      options: mkOpts(countries),
      selected: (d) => d.countryIds || [],
      pick: (n, id) => { n.countryIds = toggleIn(n.countryIds, id); delete n.countryId; },
      clear: (n) => { delete n.countryIds; delete n.countryId; },
    };
    groups.city = {
      label: 'City',
      multiple: true,
      options: mkOpts(cities.filter((c: any) => !countryIds.length || countryIds.includes(c.countryId))),
      selected: (d) => d.cityIds || [],
      pick: (n, id) => { n.cityIds = toggleIn(n.cityIds, id); delete n.cityId; },
      clear: (n) => { delete n.cityIds; delete n.cityId; delete n.location; },
    };
    groups.nationality = {
      label: 'Nationality',
      multiple: true,
      options: mkOpts(nationalities),
      selected: (d) => d.nationalities || [],
      pick: (n, id) => { n.nationalities = toggleIn(n.nationalities, id); },
      clear: (n) => { delete n.nationalities; },
    };
    groups.language = {
      label: 'Language',
      multiple: true,
      options: mkOpts(languages),
      selected: (d) => d.languages || [],
      pick: (n, id) => { n.languages = toggleIn(n.languages, id); },
      clear: (n) => { delete n.languages; },
    };
    groups.dialect = {
      label: 'Dialect',
      multiple: true,
      options: mkOpts(dialects),
      selected: (d) => d.dialects || [],
      pick: (n, id) => { n.dialects = toggleIn(n.dialects, id); },
      clear: (n) => { delete n.dialects; },
    };

    PHYSICAL_NUMERIC_FIELDS.forEach(def => {
      const ranges = buildNumericRanges(dynamicOptions?.physicalNumeric?.[def.key] || [], def.unit, def.step);
      groups[def.key] = {
        label: def.label,
        multiple: true,
        options: ranges.map(r => ({ id: r.id, label: r.label })),
        selected: (d) => (d.physical?.[def.key] || []).map((r: any) => {
          const match = ranges.find(x => x.from === r.from && x.to === r.to);
          return match?.id;
        }).filter(Boolean),
        pick: (n, id) => {
          const r = ranges.find(x => x.id === id);
          if (!r) return;
          const list: any[] = n.physical?.[def.key] || [];
          const exists = list.some(x => x.from === r.from && x.to === r.to);
          const next = exists ? list.filter(x => !(x.from === r.from && x.to === r.to)) : [...list, { from: r.from, to: r.to }];
          n.physical = { ...n.physical, [def.key]: next };
        },
        clear: (n) => { const ph = { ...n.physical }; delete ph[def.key]; n.physical = ph; },
      };
    });

    PHYSICAL_CATEGORICAL_FIELDS.forEach(def => {
      const values = dynamicOptions?.physicalCategorical?.[def.key] || [];
      groups[def.key] = {
        label: def.label,
        multiple: true,
        options: values.map(v => ({ id: v, label: titleCase(v) })),
        selected: (d) => d.physical?.[def.key] || [],
        pick: (n, id) => { n.physical = { ...n.physical, [def.key]: toggleIn(n.physical?.[def.key], id) }; },
        clear: (n) => { const ph = { ...n.physical }; delete ph[def.key]; n.physical = ph; },
      };
    });

    return groups;
  };

  const DEFS = buildGroups();

  const getSelected = (key: string): string[] => DEFS[key]?.selected(draftFilters) || [];

  const pickOption = (key: string, id: string) => {
    if (!DEFS[key]) return;
    const next = { ...draftFilters };
    DEFS[key].pick(next, id);
    applyDraft(next);
    if (!DEFS[key].multiple) setOpenFilter(null);
  };

  const removeFilter = (key: string) => {
    if (!DEFS[key]) return;
    const next = { ...draftFilters };
    DEFS[key].clear(next);
    applyDraft(next);
  };

  const TOP_KEYS = ['ethnicity', 'gender', 'age', 'category'];
  const MORE_KEYS = [
    'country', 'city', 'nationality', 'language', 'dialect',
    'height', 'weight', 'chest', 'waist', 'shoeSize',
    'eyeColor', 'hairColor', 'hairType', 'hairLength', 'bodyStructure', 'tattoo',
  ];

  const selectedLabelFor = (key: string): string | null => {
    const sel = getSelected(key);
    if (!sel.length) return null;
    const def = DEFS[key];
    const names = sel.map(id => def?.options.find(o => o.id === id)?.label || id);
    return `${def?.label}: ${names.join(', ')}`;
  };

  const activeKeys = Object.keys(DEFS).filter(k => getSelected(k).length);

  const profActive = (draftFilters.professional || []).filter((p: any) => p.values?.length);
  const profKeyLabel = (key: string) => {
    for (const fields of Object.values(EAV_CONFIG)) {
      if ((fields as any)[key]) return (fields as any)[key].label;
    }
    return key;
  };
  const hasAnyFilter = activeKeys.length > 0 || profActive.length > 0;

  const heroHeading = cms?.pageHeading || 'Find the right face.';
  const heroSubHeading = cms?.subHeading || 'Talent pool';
  const heroDescription = cms?.pageDescription || 'Search verified talents, shortlist them and invite them to apply.';
  const cmsLoaded = cms !== null;

  const pageNumbers = (() => {
    const total = pagination.totalPages;
    const cur = pagination.page;
    const out: number[] = [];
    const start = Math.max(1, Math.min(cur - 2, total - 4));
    for (let i = start; i < start + 5 && i <= total; i++) out.push(i);
    return out;
  })();

  const profCategories = (dynamicOptions?.attributes?.length
    ? Object.entries(EAV_CONFIG).map(([category, fields]) => ({
        category,
        fields,
        fieldKeys: Object.keys(fields).filter(k => dynamicOptions.attributes.includes(k)),
      }))
    : []
  ).filter(c => c.fieldKeys.length > 0);

  const renderProfFields = (fieldKeys: string[], fields: (typeof EAV_CONFIG)[string]) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {fieldKeys.map(key => {
        const field = fields[key];
        const currentValues: string[] = (draftFilters.professional || []).find((p: any) => p.key === key)?.values || [];
        const values = field.staticOptions ?? (dynamicOptions.attributeValues?.[key] || []);

        if (field.type === 'multiSelect') {
          const expKey = `prof_${key}`;
          const expanded = !!expandedOptions[expKey];
          const shownVals = expanded ? values : values.slice(0, 10);
          return (
            <div key={key}>
              <div style={{ fontSize: '11px', color: '#C71E7B', fontWeight: 'bold', letterSpacing: '0.5px', marginBottom: '8px' }}>
                {field.label.toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {values.length === 0 && <span style={{ fontSize: '13px', color: '#4A5588' }}>No options</span>}
                {shownVals.map((v: string) => {
                  const on = currentValues.includes(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => toggleProfessionalValue(key, v)}
                      className="rounded-full px-4 py-2 text-sm font-bold"
                      style={on
                        ? { border: '2px solid #FF4FA3', background: '#FF4FA3', color: '#0B1E6B' }
                        : { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#ffffff', color: '#0B1E6B' }}
                    >
                      {v}
                    </button>
                  );
                })}
                {values.length > 10 && (
                  <button
                    type="button"
                    onClick={() => setExpandedOptions(p => ({ ...p, [expKey]: !expanded }))}
                    className="rounded-full px-4 py-2 text-sm font-extrabold"
                    style={{ border: '2px dashed #0B1E6B', background: '#FFEAF4', color: '#0B1E6B' }}
                  >
                    {expanded ? 'Show less' : `Show more (${values.length - 10})`}
                  </button>
                )}
              </div>
            </div>
          );
        }

        const textVal = currentValues[0] || '';
        return (
          <div key={key} style={{ width: '240px', maxWidth: '100%' }}>
            <div style={{ fontSize: '11px', color: '#C71E7B', fontWeight: 'bold', letterSpacing: '0.5px', marginBottom: '8px' }}>
              {field.label.toUpperCase()}
            </div>
            <input
              type="text"
              placeholder={field.label}
              value={textVal}
              onChange={e => setProfessionalText(key, e.target.value)}
              style={{ background: '#fff', color: '#333', border: '2px solid #0B1E6B', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', width: '100%', boxSizing: 'border-box' }}
            />
          </div>
        );
      })}
    </div>
  );

  const renderOptionsPanel = (key: string) => {
    if (!DEFS[key]) return null;
    const allOpts = DEFS[key].options;
    const expanded = !!expandedOptions[key];
    const shown = expanded ? allOpts : allOpts.slice(0, 10);
    return (
      <div className="rounded-2xl bg-white px-4 py-3.5" style={{ border: "1px solid rgba(11, 30, 107, 0.15)" }}>
        <div className="mb-2.5 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">
          {DEFS[key].label}
        </div>
        <div className="flex flex-wrap gap-2">
          {allOpts.length === 0 && <span className="text-sm text-[#4A5588]">No options</span>}
          {shown.map((opt) => {
            const on = getSelected(key).includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => pickOption(key, opt.id)}
                className="rounded-full px-4 py-2 text-sm font-bold"
                style={on
                  ? { border: '2px solid #FF4FA3', background: '#FF4FA3', color: '#0B1E6B' }
                  : { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#fff', color: '#0B1E6B' }}
              >
                {opt.label}
              </button>
            );
          })}
          {allOpts.length > 10 && (
            <button
              type="button"
              onClick={() => setExpandedOptions(p => ({ ...p, [key]: !expanded }))}
              className="rounded-full px-4 py-2 text-sm font-extrabold"
              style={{ border: '2px dashed #0B1E6B', background: '#FFEAF4', color: '#0B1E6B' }}
            >
              {expanded ? 'Show less' : `Show more (${allOpts.length - 10})`}
            </button>
          )}
        </div>
      </div>
    );
  };

  const professionalFiltersJsx = dynamicLoading ? (
    <div style={{ padding: '30px 0', textAlign: 'center' }}>
      <div style={{ ...shimmerStyle, height: '16px', width: '180px', margin: '0 auto' }} />
    </div>
  ) : profCategories.length ? (
    <div>
      <div className="grid gap-x-2.5 gap-y-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(96px, 1fr))' }}>
        {profCategories.map(({ category }) => {
          const Icon = CATEGORY_ICONS[category] || DEFAULT_CATEGORY_ICON;
          const active = openProf === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setOpenProf(active ? null : category)}
              className="group flex flex-col items-center gap-2 text-center"
            >
              <span
                className="flex h-16 w-16 items-center justify-center rounded-full transition-colors"
                style={{ border: '3px solid #FF4FA3', background: active ? '#FF4FA3' : '#ffffff' }}
              >
                <Icon size={26} color="#0B1E6B" />
              </span>
              <span className="text-[12px] font-extrabold leading-tight text-[#0B1E6B]">{category}</span>
            </button>
          );
        })}
      </div>

      {openProf && (() => {
        const found = profCategories.find(c => c.category === openProf);
        if (!found) return null;
        return (
          <div className="mt-4 rounded-2xl bg-white px-4 py-3.5" style={{ border: '1px solid rgba(11, 30, 107, 0.15)' }}>
            <div className="mb-3 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">{openProf}</div>
            {renderProfFields(found.fieldKeys, found.fields)}
          </div>
        );
      })()}
    </div>
  ) : (
    <p style={{ fontSize: '13px', color: '#4A5588' }}>No professional attributes available.</p>
  );

  const moreFiltersContent = (
    <>
      <div className="mb-3 font-extrabold text-[#0B1E6B]">More filters</div>
      <div className="grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        {MORE_KEYS.map(key => {
          const sel = getSelected(key);
          const isOpen = openFilter === key;
          const label = DEFS[key]?.label || key;
          return (
            <Fragment key={key}>
              <button
                type="button"
                onClick={() => setOpenFilter(isOpen ? null : key)}
                className="flex w-full items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm font-bold"
                style={
                  isOpen
                    ? { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#0B1E6B', color: '#fff' }
                    : sel.length
                    ? { border: '2px solid #C71E7B', background: '#fff' }
                    : { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#fff' }
                }
              >
                <span>{sel.length ? `${label}: ${sel.length}` : label}</span>
                <span className="text-[11px]">▾</span>
              </button>
              {isOpen && DEFS[key] && (
                <div style={{ gridColumn: '1 / -1' }}>{renderOptionsPanel(key)}</div>
              )}
            </Fragment>
          );
        })}
      </div>

      <div className="mb-3 mt-6 font-extrabold text-[#0B1E6B]">Advanced / Professional Filters</div>
      {professionalFiltersJsx}

      {profCategories.length > 0 && (
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => { const next = { ...draftFilters }; delete next.professional; applyDraft(next); }}
            className="rounded-xl px-5 py-3 text-sm font-extrabold"
            style={{ background: '#fff', color: '#C71E7B', border: '1px solid rgba(11, 30, 107, 0.15)' }}
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => { applyFilters(); setShowMore(false); setOpenFilter(null); setOpenProf(null); setDrawerOpen(false); }}
            className="flex-1 rounded-xl px-5 py-3 text-sm font-extrabold text-white"
            style={{ background: '#0B1E6B' }}
          >
            Apply Filters
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="bg-white font-jakarta" style={{ minHeight: '100vh', color: '#0B1E6B' }}>

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-24 pt-12 sm:px-8 lg:px-20 lg:pt-16 lg:pb-28">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">{heroSubHeading}</div>
          <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {heroHeading}
          </h1>
          <p className="mt-4 max-w-[620px] text-base leading-relaxed text-white sm:text-lg">{heroDescription}</p>
        </div>

        {/* legacy video kept hidden for CMS/video cache behaviour */}
        {cmsLoaded && videoSrc && (
          <video ref={videoRef} key={cms?.videoUrl} autoPlay loop muted playsInline src={videoSrc} className="hidden" />
        )}
      </section>

      {/* CATEGORY STRIP (overlaps hero) — desktop only */}
      <section className="relative z-10 hidden md:block">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20" style={{ marginTop: '-64px' }}>
          <div className="rounded-[28px] bg-white p-5 shadow-[0_14px_40px_rgba(11,30,107,0.18)] sm:p-7" >
            <div className="grid gap-x-2.5 gap-y-5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}>
              {(filterData?.categories?.length
                ? filterData.categories
                : STATIC_CATEGORIES.map((n) => ({ id: n, name: n }))
              ).map((cat: any, idx: number) => {
                const Icon = CATEGORY_ICONS[cat.name] || DEFAULT_CATEGORY_ICON;
                const isActive = draftFilters.categoryName === cat.name || (idx === 0 && !draftFilters.categoryName);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => pickOption('category', cat.id)}
                    className="group flex flex-col items-center gap-2 text-center"
                  >
                    <span
                      className="flex h-[72px] w-[72px] items-center justify-center rounded-full transition-colors"
                      style={{ border: '3px solid #FF4FA3', background: isActive ? '#FF4FA3' : '#ffffff' }}
                    >
                      <Icon size={30} color="#0B1E6B" />
                    </span>
                    <span className="text-[13px] font-extrabold leading-tight text-[#0B1E6B]">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FILTER + GRID */}
      <section id="talents-section" className="pb-24 pt-9">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20">
          <div className="flex flex-col gap-3.5">

            {/* FILTER BAR */}
            <div className="flex flex-wrap items-center gap-2 py-1.5">
              <span className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full px-4 py-2.5 text-sm text-[#4A5588] sm:max-w-[280px]" style={{ border: "1px solid rgba(11, 30, 107, 0.15)" }}>
                <Search className="h-4 w-4 flex-none text-[#0B1E6B]" />
                <input
                  type="text"
                  placeholder="Search name or ID"
                  value={draftFilters.search || ''}
                  onChange={e => handleFilterChange('search', e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') applyFilters(); }}
                  className="w-full bg-transparent text-sm font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588]"
                />
              </span>

              {TOP_KEYS.map(key => {
                const sel = getSelected(key);
                const isOpen = openFilter === key;
                const label = DEFS[key]?.label || key;
                return (
                  <Fragment key={key}>
                    <button
                      type="button"
                      onClick={() => setOpenFilter(isOpen ? null : key)}
                      className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-[#0B1E6B] transition-colors"
                      style={
                        isOpen
                          ? { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#0B1E6B', color: '#ffffff' }
                          : sel.length
                          ? { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#FFEAF4' }
                          : { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#ffffff' }
                      }
                    >
                      {sel.length ? `${label}: ${sel.length}` : label}
                      <span className="text-[11px]">▾</span>
                    </button>
                    {isOpen && DEFS[key] && (
                      <div className="w-full basis-full md:hidden">{renderOptionsPanel(key)}</div>
                    )}
                  </Fragment>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  if (window.matchMedia('(max-width: 767px)').matches) {
                    setDrawerMounted(true);
                    setDrawerOpen(true);
                  } else {
                    setShowMore(v => !v);
                  }
                }}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-[#0B1E6B]"
                style={showMore ? { border: '2px solid #0B1E6B', background: '#0B1E6B', color: '#fff' } : { border: '1px solid rgba(11, 30, 107, 0.15)', background: '#fff' }}
              >
                More filters<span className="text-[11px]">▾</span>
              </button>

              <span className="ml-auto flex items-center gap-2 text-sm font-bold text-[#4A5588]">
                Sort:
                <select
                  value={draftFilters.sort}
                  onChange={e => {
                    const val = e.target.value;
                    const next = { ...draftFilters, sort: val };
                    setDraftFilters(next);
                    setPagination(prev => ({ ...prev, page: 1 }));
                    setAppliedFilters((prev: any) => ({ ...prev, sort: val }));
                  }}
                  className="cursor-pointer rounded-full text-sm font-bold text-[#4A5588] outline-none"
                  style={{border: "1px solid rgba(11, 30, 107, 0.15)",  padding: '6px 12px', background: '#fff' }}
                >
                  <option value="newest">Best match</option>
                  <option value="most_viewed">Most viewed</option>
                  <option value="a-z">Name (A-Z)</option>
                  <option value="z-a">Name (Z-A)</option>
                </select>
              </span>
            </div>

            {/* TOP-FILTER OPTIONS (desktop) */}
            {openFilter && TOP_KEYS.includes(openFilter) && DEFS[openFilter] && (
              <div className="hidden md:block">{renderOptionsPanel(openFilter)}</div>
            )}

            {/* MORE FILTERS PANEL (desktop) */}
            {showMore && (
              <div className="hidden rounded-3xl md:block" style={{ background: '#FFEAF4', padding: '18px 20px' }}>
                {moreFiltersContent}
              </div>
            )}

            {/* RESULT COUNT + CLEAR */}
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-base font-extrabold text-[#0B1E6B]">
                Showing {pagination.total === 0 ? 0 : (pagination.page - 1) * 12 + 1}–{Math.min(pagination.page * 12, pagination.total)} of {pagination.total.toLocaleString()} talents
              </span>
              {hasAnyFilter && (
                <button onClick={resetFilters} className="text-sm font-extrabold text-[#C71E7B] underline underline-offset-2">
                  Clear all
                </button>
              )}
            </div>

            {/* ACTIVE PILLS */}
            {hasAnyFilter && (
              <div className="flex flex-wrap gap-2">
                {activeKeys.map(key => (
                  <span key={key} className="inline-flex items-center gap-2 rounded-full py-2 pl-4 pr-2 text-sm font-extrabold text-[#0B1E6B]" style={{ background: '#FF4FA3' }}>
                    {selectedLabelFor(key)}
                    <button
                      type="button"
                      aria-label="Remove filter"
                      onClick={() => removeFilter(key)}
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1E6B] text-[15px] leading-none text-white"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {profActive.map((p: any) => (
                  <span key={p.key} className="inline-flex items-center gap-2 rounded-full py-2 pl-4 pr-2 text-sm font-extrabold text-[#0B1E6B]" style={{ background: '#FF4FA3' }}>
                    {profKeyLabel(p.key)}: {p.values.join(', ')}
                    <button
                      type="button"
                      aria-label="Remove filter"
                      onClick={() => {
                        const next = { ...draftFilters };
                        next.professional = (next.professional || []).filter((x: any) => x.key !== p.key);
                        applyDraft(next);
                      }}
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1E6B] text-[15px] leading-none text-white"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* GRID */}
          <div className="mt-7">
            {loading ? (
              <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
                {Array.from({ length: 8 }).map((_, i) => <TalentCardSkeleton key={i} />)}
              </div>
            ) : talents.length === 0 ? (
              <div className="mx-auto max-w-xl rounded-3xl py-20 text-center" style={{ border: '2px dashed rgba(11,30,107,0.3)' }}>
                <p className="font-grotesque text-xl font-extrabold text-[#0B1E6B]">No talents found</p>
                <p className="mt-2 text-sm text-[#4A5588]">Try adjusting or clearing your filters.</p>
                <button onClick={resetFilters} className="mt-5 rounded-full bg-[#0B1E6B] px-6 py-3 text-sm font-extrabold text-white">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
                {talents.map((talent, idx) => {
                  const isPremium = talent.plan === 'premium' || talent.plan === 'PREMIUM';
                  const borderColor = '#0B1E6B';
                  return (
                    <div
                      key={talent.id}
                      onMouseEnter={() => setHoveredCardId(talent.id)}
                      onMouseLeave={() => setHoveredCardId(null)}
                      className="tc group relative min-w-0 cursor-pointer"
                    >
                      <div
                        className="ph relative block overflow-hidden"
                        style={{ aspectRatio: '4 / 5', borderRadius: '26px', background: '#0B1E6B', boxSizing: 'border-box' }}
                        onClick={() => navigate(`/talent/${talent.username}`)}
                      >
                        <img
                          src={talent.image || 'https://via.placeholder.com/400x600?text=No+Photo'}
                          alt={talent.firstName}
                          className="absolute inset-0 block h-full w-full object-cover"
                          style={{ objectPosition: '50% 20%' }}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(11,30,107,0) 40%, rgba(11,30,107,0.97) 100%)' }} />

                        {/* ZedCard hover pill (hidden for company/recruiter) */}
                        {user?.role !== 'RECRUITER' && (
                          <span
                            onClick={(e) => { e.stopPropagation(); e.preventDefault(); downloadZCard(talent); }}
                            className="zc absolute right-3 top-3 z-30 flex items-center gap-2 rounded-full bg-[#FF4FA3] py-2 pl-2.5 pr-3.5 text-xs font-extrabold text-[#0B1E6B]"
                          >
                            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#0B1E6B]">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
                            </span>
                            ZedCard
                          </span>
                        )}

                        {/* Company/recruiter select checkbox (top-right) */}
                        {user?.role === 'RECRUITER' && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); e.preventDefault(); setSelectedTalentIds(prev => { const n = new Set(prev); if (n.has(talent.id)) n.delete(talent.id); else n.add(talent.id); return n; }); }}
                            aria-label="Select talent"
                            className="absolute right-3 top-3 z-40 flex h-7 w-7 items-center justify-center rounded-lg"
                            style={selectedTalentIds.has(talent.id)
                              ? { background: '#FF4FA3', border: '2px solid #0B1E6B', color: '#0B1E6B' }
                              : { background: '#ffffff', border: '2px solid #0B1E6B', color: 'transparent' }}
                          >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                        )}

                        {/* Bottom info */}
                        <div className="absolute inset-x-3.5 bottom-3.5 z-20 text-white">
                          <Link to={`/talent/${talent.username}`} onClick={(e) => e.stopPropagation()} className="block">
                            <span className="block font-grotesque text-[28px] font-extrabold leading-none text-white">{talent.firstName}</span>
                          </Link>
                          <span className="mt-2 block h-1 w-[34px] rounded-full bg-[#FF4FA3]" />
                          <span className="mt-2 block text-xs font-bold text-[#FFD1E8]">ID {shortId(talent.id)}</span>
                          <span className="mt-2 flex gap-2">
                            <span className="min-w-0 flex-1 rounded-xl bg-white/15 px-2.5 py-1.5">
                              <span className="block text-[9px] font-extrabold tracking-[1px] text-[#FFD1E8]">AGE</span>
                              <span className="mt-0.5 block truncate text-[13px] font-extrabold text-white">{talent.age ?? '—'}</span>
                            </span>
                            <span className="min-w-0 flex-1 rounded-xl bg-white/15 px-2.5 py-1.5">
                              <span className="block text-[9px] font-extrabold tracking-[1px] text-[#FFD1E8]">COUNTRY</span>
                              <span className="mt-0.5 block truncate text-[13px] font-extrabold text-white">{talent.country || '—'}</span>
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Premium sticker (top-left, diagonal) */}
                      {isPremium && (
                        <span
                          className="pointer-events-none absolute -left-1.5 top-3.5 z-40 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-extrabold text-[#0B1E6B]"
                          style={{ background: '#FF4FA3', border: '2px solid #0B1E6B', transform: 'rotate(-4deg)', boxShadow: '-4px 4px 0 #0B1E6B' }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                          Premium
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* SELECTION BAR (above pagination, per TalentsCo design) */}
            {user?.role === 'RECRUITER' && selectedTalentIds.size > 0 && (
              <div
                className="mt-10 flex flex-col gap-3 rounded-2xl bg-[#0B1E6B] px-4 py-4 text-white sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:rounded-full sm:px-[30px] sm:py-3.5"
              >
                <span className="font-extrabold">
                  {selectedTalentIds.size} talent{selectedTalentIds.size > 1 ? 's' : ''} selected
                </span>
                <span className="grid w-full grid-cols-1 gap-2 text-sm font-extrabold sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5">
                  <button
                    onClick={async () => {
                      const ids = Array.from(selectedTalentIds);
                      if (!ids.length) return;
                      setZCardLoading(true);
                      try {
                        const token = localStorage.getItem('accessToken');
                        const res = await fetch(`${import.meta.env.VITE_API_URL}/recruiter/z-card`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ talentIds: ids }) });
                        if (!res.ok) throw new Error(await res.text() || `HTTP ${res.status}`);
                        const blob = await res.blob();
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a'); a.href = url; a.download = `zcard-${ids.length}-talents.pdf`; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 10000);
                      } catch (err: any) { alert('Z Card failed: ' + (err?.message || 'Unknown error')); } finally { setZCardLoading(false); }
                    }}
                    className="rounded-full bg-[#FF4FA3] px-5 py-2.5 text-[#0B1E6B]"
                  >
                    {zCardLoading ? 'Generating...' : 'Create ZedCard'}
                  </button>
                  <button
                    onClick={() => {
                      setCastBagTalent({ ids: Array.from(selectedTalentIds), name: `${selectedTalentIds.size} talents` });
                      setSelectedBagIds([]); setCastBagMsg(''); setNewBagName(''); refreshCastBags();
                    }}
                    className="rounded-full px-5 py-2.5"
                    style={{ border: '2px solid #ffffff' }}
                  >
                    Add to cast bag
                  </button>
                  <button
                    onClick={() => {
                      const ids = Array.from(selectedTalentIds);
                      setInviteTalent({ id: 'bulk', ids, firstName: `${ids.length} talents`, lastName: '' });
                      setInviteMsg(''); setInviteJobs([]); setInviteJobsLoading(true);
                      getMyJobs().then(res => { const allJobs = res.data.data || []; const now = new Date(); setInviteJobs(allJobs.filter((j: any) => j.status === 'APPROVED' && (!j.lastDateToApply || new Date(j.lastDateToApply) >= now))); }).catch(() => {}).finally(() => setInviteJobsLoading(false));
                    }}
                    className="rounded-full px-5 py-2.5"
                    style={{ border: '2px solid #ffffff' }}
                  >
                    Invite to apply
                  </button>
                  <button
                    onClick={async () => {
                      const ids = Array.from(selectedTalentIds);
                      for (const id of ids) { try { await addFavourite(id); } catch {} }
                      setFavouriteIds(prev => [...new Set([...prev, ...ids])]);
                      showToast(`${ids.length} talent${ids.length > 1 ? 's' : ''} added to favorites`);
                    }}
                    className="rounded-full px-5 py-2.5"
                    style={{ border: '2px solid #ffffff' }}
                  >
                    Add to favorites
                  </button>
                  <button onClick={() => setSelectedTalentIds(new Set())} className="rounded-full px-4 py-2.5 sm:px-4">
                    Deselect
                  </button>
                </span>
              </div>
            )}

            {/* PAGINATION */}
            {pagination.totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                {pagination.page > 1 && (
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
                    className="flex h-11 items-center justify-center rounded-full px-5 font-extrabold"
                    style={{ border: '2px solid #0B1E6B', color: '#0B1E6B', background: '#fff' }}
                  >
                    Previous
                  </button>
                )}
                {pageNumbers.map(n => (
                  <button
                    key={n}
                    onClick={() => setPagination(p => ({ ...p, page: n }))}
                    className="flex h-11 min-w-[44px] items-center justify-center rounded-full font-extrabold"
                    style={n === pagination.page
                      ? { background: '#0B1E6B', color: '#fff' }
                      : { border: '2px solid #0B1E6B', color: '#0B1E6B', background: '#fff' }}
                  >
                    {n}
                  </button>
                ))}
                {pagination.page < pagination.totalPages && (
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: Math.min(pagination.totalPages, p.page + 1) }))}
                    className="flex h-11 items-center justify-center rounded-full px-5 font-extrabold"
                    style={{ border: '2px solid #0B1E6B', color: '#0B1E6B', background: '#fff' }}
                  >
                    Next
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* MORE FILTERS DRAWER (mobile only) */}
      {drawerMounted && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden" style={{ background: 'rgba(11,30,107,0.5)', opacity: drawerOpen ? 1 : 0, pointerEvents: drawerOpen ? 'auto' : 'none', transition: 'opacity 0.12s ease-in-out' }} onClick={() => setDrawerOpen(false)}>
          <div className="h-full w-full max-w-md bg-white shadow-2xl" style={{ overflowY: 'auto', overflowX: 'hidden', transform: drawerOpen ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.12s ease-in-out', willChange: 'transform' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ position: 'sticky', top: 0, zIndex: 10, background: '#0B1E6B', color: '#fff', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>More filters</h2>
              <button onClick={() => setDrawerOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
            </div>
            <div style={{ padding: '20px' }}>
              {moreFiltersContent}
            </div>
          </div>
        </div>
      )}

      {/* Z Card Loading Overlay */}
      {zCardLoading && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[#FF4FA3] border-t-transparent" />
          <p className="text-sm font-bold uppercase tracking-widest text-white">Generating Z Card...</p>
        </div>
      )}

      {/* Talent Detail Modal */}
      {detailTalent && (() => {
        const allMedia = detailTalent.media?.filter((m: any) => m.type === 'IMAGE' || !m.type) || [];
        const galleryImages = [detailTalent.image, ...allMedia.map((m: any) => m.url)].filter(Boolean);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E6B]/70 p-4 backdrop-blur-md">
            <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-y-auto rounded-3xl bg-white shadow-2xl md:h-[700px] md:flex-row md:overflow-hidden">
              <button onClick={() => setDetailTalent(null)} className="absolute right-4 top-4 z-10 rounded-full p-2 text-[#4A5588] shadow-sm" style={{ background: 'rgba(255,255,255,0.85)', border: '2px solid #0B1E6B' }}>
                <X className="h-5 w-5" />
              </button>

              <div className="flex w-full shrink-0 flex-col justify-between bg-[#FFEAF4] p-6 md:w-[45%]" style={{ borderRight: '2px solid #0B1E6B' }}>
                <div className="relative h-[380px] overflow-hidden rounded-2xl bg-white md:h-[450px]" style={{ border: '2px solid #0B1E6B' }}>
                  <img src={detailPhoto} alt={`${detailTalent.firstName} ${detailTalent.lastName}`} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  {(detailTalent.plan === 'premium' || detailTalent.plan === 'PREMIUM') && (
                    <span className="absolute left-4 top-4 rounded-full bg-[#FF4FA3] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#0B1E6B]">PREMIUM</span>
                  )}
                </div>
                <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1">
                  {galleryImages.slice(0, 4).map((imgUrl: string, i: number) => (
                    <button key={i} onClick={() => setDetailPhoto(imgUrl)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl transition-all ${detailPhoto === imgUrl ? 'scale-[1.03]' : ''}`} style={{ border: detailPhoto === imgUrl ? '2px solid #FF4FA3' : '2px solid transparent' }}>
                      <img src={imgUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex w-full flex-col justify-between p-6 md:w-[55%] md:overflow-y-auto md:p-8">
                <div className="space-y-5">
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-1">
                      {(detailTalent.categories || []).slice(0, showAllCats ? detailTalent.categories.length : 2).map((cat: string, idx: number) => (
                        <span key={idx} className="text-[10px] font-bold uppercase tracking-wider text-[#C71E7B]">{idx > 0 && ' • '} {cat}</span>
                      ))}
                      {(detailTalent.categories || []).length > 2 && !showAllCats && (
                        <button onClick={() => setShowAllCats(true)} className="ml-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0B1E6B] hover:underline">+{(detailTalent.categories || []).length - 2} more</button>
                      )}
                    </div>
                    <h1 className="font-grotesque text-3xl font-extrabold text-[#0B1E6B]">{detailTalent.firstName} {detailTalent.lastName}</h1>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4A5588]">
                      <MapPin className="h-4 w-4" />
                      <span>Based in {detailTalent.city}{detailTalent.country ? `, ${detailTalent.country}` : ''}</span>
                      <span>•</span>
                      <span className="font-bold text-[#C71E7B]">Verified</span>
                    </div>
                  </div>

                  {detailTalent.bio && (() => {
                    const isLong = detailTalent.bio.length > 150;
                    return (
                      <div>
                        <h3 className="text-xs uppercase tracking-widest text-[#4A5588]">Bio</h3>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-700">{isLong && !bioExpanded ? detailTalent.bio.slice(0, 150) + '...' : detailTalent.bio}</p>
                        {isLong && (
                          <button onClick={() => setBioExpanded(!bioExpanded)} className="mt-1 text-[10px] font-bold text-[#C71E7B]">{bioExpanded ? 'Show less' : 'Read more'}</button>
                        )}
                      </div>
                    );
                  })()}

                  <div className="space-y-4 rounded-2xl bg-[#FFEAF4] p-4" style={{ border: '2px solid #0B1E6B' }}>
                    <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-[#C71E7B]">Physical Specifications</h3>
                    <div className="grid grid-cols-3 gap-x-2 gap-y-4 text-center">
                      {([
                        ['Height', detailTalent.physical?.height ? `${detailTalent.physical.height} cm` : '—'],
                        ['Weight', detailTalent.physical?.weight ? `${detailTalent.physical.weight} kg` : '—'],
                        ['Chest', detailTalent.physical?.chest ? `${detailTalent.physical.chest} cm` : '—'],
                        ['Waist', detailTalent.physical?.waist ? `${detailTalent.physical.waist} cm` : '—'],
                        ['Shoe Size', detailTalent.physical?.shoeSize ? `${detailTalent.physical.shoeSize} EU` : '—'],
                        ['Hair Color', detailTalent.physical?.hairColor || '—'],
                      ]).map(([label, val]) => (
                        <div key={label as string}>
                          <p className="text-[9px] uppercase tracking-wider text-[#4A5588]">{label}</p>
                          <p className="mt-0.5 text-sm font-extrabold text-[#0B1E6B]">{val}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {detailTalent.skillDescription && (
                    <div>
                      <h3 className="text-xs uppercase tracking-widest text-[#4A5588]">Skills</h3>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-700">{detailTalent.skillDescription}</p>
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t-2 border-[#0B1E6B] pt-4">
                  <Link to={`/talent/${detailTalent.username}`} onClick={() => setDetailTalent(null)} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF4FA3] px-4 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1E6B]">
                    <Send className="h-3.5 w-3.5" />
                    <span>View Full Profile</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add to Cast Bag Popup */}
      {castBagTalent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E6B]/60 p-4 backdrop-blur-sm font-jakarta" onClick={e => { if (e.target === e.currentTarget) setCastBagTalent(null); }}>
          <div className="w-full max-w-md space-y-5 rounded-[28px] bg-white p-6 shadow-2xl" style={{ border: '2px solid #0B1E6B' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-grotesque text-xl font-extrabold text-[#0B1E6B]">Add to Cast Bag</h2>
              <button onClick={() => setCastBagTalent(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF4FA3] text-lg font-extrabold leading-none text-[#0B1E6B]">&times;</button>
            </div>
            <p className="text-sm font-medium text-[#4A5588]">Adding <span className="font-extrabold text-[#0B1E6B]">{castBagTalent.ids ? castBagTalent.name : `${castBagTalent.firstName} ${castBagTalent.lastName}`}</span></p>
            {castBagMsg && (
              <p className="rounded-xl bg-[#FFEAF4] px-3 py-2 text-xs font-bold text-[#C71E7B]" style={{ border: '2px solid #C71E7B' }}>{castBagMsg}</p>
            )}
            {castBagsLoading ? (
              <p className="py-4 text-center text-sm italic text-[#4A5588]">Loading cast bags...</p>
            ) : castBags.length === 0 ? (
              <p className="py-4 text-center text-sm italic text-[#4A5588]">No cast bags yet. Create one below.</p>
            ) : (
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {castBags.map(bag => (
                  <label key={bag.id} className="flex cursor-pointer items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-[#FFEAF4]" style={{ border: '2px solid rgba(11,30,107,0.15)' }}>
                    <input type="checkbox" checked={selectedBagIds.includes(bag.id)} onChange={() => setSelectedBagIds(prev => prev.includes(bag.id) ? prev.filter(x => x !== bag.id) : [...prev, bag.id])} className="h-4 w-4 accent-[#FF4FA3]" />
                    <div>
                      <p className="text-sm font-extrabold text-[#0B1E6B]">{bag.name}</p>
                      <p className="text-[11px] font-medium text-[#4A5588]">{bag.talentCount || 0} talent(s)</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
            <div className="border-t-2 border-[#0B1E6B] pt-4">
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-widest text-[#C71E7B]">Create New Cast Bag</p>
              <div className="flex gap-2">
                <input type="text" value={newBagName} onChange={(e) => setNewBagName(e.target.value)} placeholder="Enter cast bag name" className="flex-1 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1E6B] outline-none placeholder:text-[#4A5588]" style={{ border: '2px solid #0B1E6B' }} />
                <button onClick={async () => {
                  if (!newBagName.trim()) return;
                  setCreatingBag(true);
                  try { const res = await createCastBag(newBagName.trim()); setNewBagName(''); setCastBagMsg(`Cast bag "${res.data.data.name}" created`); refreshCastBags(); }
                  catch { setCastBagMsg('Failed to create cast bag'); }
                  finally { setCreatingBag(false); }
                }} disabled={creatingBag || !newBagName.trim()} className="rounded-full bg-[#0B1E6B] px-5 py-2.5 text-xs font-extrabold uppercase tracking-widest text-white disabled:opacity-40">
                  {creatingBag ? 'Creating...' : 'Create'}
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setCastBagTalent(null)} className="rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1E6B]" style={{ border: '2px solid #0B1E6B' }}>Cancel</button>
              <button onClick={async () => {
                if (!selectedBagIds.length) return;
                setCastBagLoading(true);
                try {
                  const talentIds = castBagTalent.ids || [castBagTalent.id];
                  await Promise.all(selectedBagIds.map(bagId => addTalentsToBag(bagId, talentIds)));
                  const count = talentIds.length;
                  setCastBagTalent(null);
                  showToast(`Added ${count} talent${count > 1 ? 's' : ''} to ${selectedBagIds.length} bag(s)`);
                } catch { setCastBagMsg('Failed to add'); showToast('Failed to add talents to cast bag'); }
                finally { setCastBagLoading(false); }
              }} disabled={!selectedBagIds.length || castBagLoading} className="rounded-full bg-[#FF4FA3] px-6 py-2.5 text-xs font-extrabold uppercase tracking-widest text-[#0B1E6B] disabled:opacity-40">
                {castBagLoading ? 'Adding...' : 'Add Talents'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite to Apply Popup */}
      {inviteTalent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E6B]/60 p-4 backdrop-blur-sm font-jakarta" onClick={e => { if (e.target === e.currentTarget) setInviteTalent(null); }}>
          <div className="w-full max-w-md space-y-5 rounded-[28px] bg-white p-6 shadow-2xl" style={{ border: '2px solid #0B1E6B' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-grotesque text-xl font-extrabold text-[#0B1E6B]">Invite to Apply</h2>
              <button onClick={() => setInviteTalent(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF4FA3] text-lg font-extrabold leading-none text-[#0B1E6B]">&times;</button>
            </div>
            <p className="text-sm font-medium text-[#4A5588]">Inviting <span className="font-extrabold text-[#0B1E6B]">{inviteTalent.ids ? inviteTalent.name : `${inviteTalent.firstName} ${inviteTalent.lastName}`}</span></p>
            {inviteMsg && (
              <p className="rounded-xl bg-[#FFEAF4] px-3 py-2 text-xs font-bold text-[#C71E7B]" style={{ border: '2px solid #C71E7B' }}>{inviteMsg}</p>
            )}
            {inviteJobsLoading ? (
              <p className="py-4 text-center text-sm italic text-[#4A5588]">Loading jobs...</p>
            ) : inviteJobs.length === 0 ? (
              <p className="py-4 text-center text-sm italic text-[#4A5588]">No active jobs available. Create a job first.</p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {inviteJobs.map((job: any) => (
                  <div key={job.id} className="flex items-center justify-between rounded-2xl p-3" style={{ border: '2px solid #0B1E6B' }}>
                    <div>
                      <p className="text-sm font-extrabold text-[#0B1E6B]">{job.title || 'Untitled'}</p>
                      <p className="text-[11px] font-medium text-[#4A5588]">{job.roles?.length || 0} role(s)</p>
                    </div>
                    <button onClick={async () => {
                      setInviteSendingJobs(prev => new Set(prev).add(job.id));
                      setInviteMsg('');
                      try {
                        const talentIds = inviteTalent.ids || [inviteTalent.id];
                        await Promise.all(talentIds.map((tid: string) => sendInvitation(job.id, tid)));
                        setInviteMsg(`Invitation sent for "${job.title}"`);
                      } catch (err: any) { setInviteMsg(err?.response?.data?.message || 'Failed to send invitation'); }
                      finally { setInviteSendingJobs(prev => { const next = new Set(prev); next.delete(job.id); return next; }); }
                    }} disabled={inviteSendingJobs.has(job.id)} className="rounded-full bg-[#FF4FA3] px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest text-[#0B1E6B] disabled:opacity-40">
                      {inviteSendingJobs.has(job.id) ? 'Sending...' : 'Invite'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl bg-[#0B1E6B] px-5 py-3 text-sm font-bold text-white shadow-2xl">
          <span className="h-2 w-2 shrink-0 rounded-full bg-green-400" />
          {toast}
        </div>
      )}
    </div>
  );
};

export default BrowseTalents;
