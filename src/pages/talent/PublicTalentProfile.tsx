import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, Facebook, Linkedin, Mail, Maximize, MessageCircle, Phone, Play, Plus, Twitter, X } from 'lucide-react';
import { getPublicProfile } from '../../api/talent.api';
import AudioPlayer from '../../components/AudioPlayer';
import { getPlans } from '../../api/plans.api';
import { useAuthStore } from '../../store/authStore';

interface Plan {
  id: string;
  name: string;
  maxPhotos: number;
  maxVideos: number;
  maxAudios: number;
}

interface MediaItem {
  id: string;
  type: string;
  url: string | null;
  videoLink: string | null;
  title: string | null;
  caption: string | null;
}

interface AttributeItem {
  id: string;
  categoryId: string;
  key: string;
  value: string;
}

interface PublicProfile {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  image: string | null;
  nationality: { name: string } | null;
  subscription: { status: string; plan: Plan | null } | null;
  email: string | null;
  phone: string | null;
  talentProfile: {
    bioDescription: string | null;
    description: string | null;
    skillDescription: string | null;
    gender: string | null;
    dob: string | null;
    age: number | null;
    height: string | null;
    weight: string | null;
    chest: string | null;
    waist: string | null;
    shoeSize: string | null;
    hairColor: string | null;
    hairType: string | null;
    hairLength: string | null;
    eyeColor: string | null;
    bodyStructure: string | null;
    tattoo: string | null;
    tattooComment: string | null;
    whatsappNo: string | null;
    contactNumber: string | null;
    contactEmail: string | null;
    facebook: string | null;
    twitter: string | null;
    linkedin: string | null;
    views: number;
    city: { name: string; country: { name: string } | null } | null;
    ethnicity: { name: string } | null;
    categories: { categoryId: string; category: { id: string; name: string } }[];
    languages: { language: { name: string } }[];
    dialects: { dialect: { name: string } }[];
    attributes: AttributeItem[];
    media: MediaItem[];
    careerHistory: { id: string; title: string; description: string | null; startDate: string | null; endDate: string | null }[];
    courses: { id: string; title: string; institution: string | null; year: number | null }[];
  } | null;
}

type VideoKind = 'youtube' | 'vimeo' | 'file' | 'image' | 'other';

interface VideoItem {
  id: string;
  kind: VideoKind;
  src: string;
  title: string | null;
  thumb: string | null; // preview image; file videos preview themselves
  duration: number | null; // seconds, when known
}

const UNLIMITED = 999;
const TOP_CATEGORY_CHIPS = 3;

const getYoutubeId = (url: string | null | undefined): string | null => {
  const m = (url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
};

const getVimeoId = (url: string | null | undefined): string | null => {
  const m = (url || '').match(/vimeo\.com\/(\d+)/);
  return m ? m[1] : null;
};

const isDirectVideoUrl = (url: string | null | undefined): boolean =>
  /\.(mp4|webm|ogg|m4v|mov|ogv)(\?.*)?$/i.test((url || '').trim());

// A few legacy rows hold an image (or a non-web format) under a video type.
const isImageUrl = (url: string | null | undefined): boolean =>
  /\.(jpe?g|jfif|png|webp|gif|avif|bmp)(\?.*)?$/i.test((url || '').trim());

const titleCase = (raw: string | null | undefined) =>
  (raw || '').trim().replace(/\b\w/g, (c) => c.toUpperCase());

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const toNumber = (raw: string | null | undefined): number | null => {
  const n = parseFloat(raw ?? '');
  return Number.isFinite(n) ? n : null;
};

// Measurements are stored as plain numbers; the profile form labels them Height (cm), Weight (kg), Shoe Size (EU).
const withUnit = (raw: string | null | undefined, unit: string): string | null => {
  const value = (raw ?? '').trim();
  if (!value) return null;
  return /^\d+(\.\d+)?$/.test(value) ? `${value} ${unit}` : value;
};

const calcAge = (dob: string | null | undefined): number | null => {
  if (!dob) return null;
  const born = new Date(dob);
  if (isNaN(born.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  const monthDiff = today.getMonth() - born.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < born.getDate())) age--;
  return age >= 0 && age < 150 ? age : null;
};

// Same format as the talent pool cards (BrowseTalents shortId).
const shortId = (id: string) => `YC${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;

// Only tag-style text ("Runway walking, Posing, Commercial acting") becomes chips; sentences stay a paragraph.
const splitSkills = (raw: string): string[] | null => {
  const parts = raw.replace(/\.\s*$/, '').split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean);
  const looksLikeList = parts.length >= 2 && parts.every((p) => p.length <= 30 && !/[.!?]/.test(p));
  return looksLikeList ? parts : null;
};

const ATTRIBUTE_LABELS: Record<string, string> = {
  singing_language: 'Singing Language',
  style_of_songs: 'Style of Songs',
  singer_individual_or_band: 'Individual or Band',
  style_of_dance: 'Style of Dance',
  dancer_individual_or_band: 'Individual or Band',
  camera_worked_on: 'Cameras Worked On',
  photography_types: 'Photography Types',
  director_types_of_project: 'Types of Projects',
  director_assistant_level: 'Role Level',
  cinematographer_cameras: 'Cameras Worked On',
  cinematographer_project_types: 'Types of Projects',
  makeup_project_types: 'Types of Projects',
  makeup_or_hairstylist: 'Specialization',
  voiceover_project_types: 'Types of Projects',
  voiceover_role_type: 'Role Type',
};

// Used only when an attribute's categoryId is not among the talent's current categories.
const ATTRIBUTE_CATEGORY_FALLBACK: Record<string, string> = {
  singing_language: 'Singers',
  style_of_songs: 'Singers',
  singer_individual_or_band: 'Singers',
  style_of_dance: 'Dancers',
  dancer_individual_or_band: 'Dancers',
  camera_worked_on: 'Photographers',
  photography_types: 'Photographers',
  director_types_of_project: 'Directors',
  director_assistant_level: 'Directors',
  cinematographer_cameras: 'Cinematographers / Videographers',
  cinematographer_project_types: 'Cinematographers / Videographers',
  makeup_project_types: 'Makeup & Hairstylists',
  makeup_or_hairstylist: 'Makeup & Hairstylists',
  voiceover_project_types: 'MC/RJ/VJ/Voice Over',
  voiceover_role_type: 'MC/RJ/VJ/Voice Over',
};

const ATTRIBUTE_VALUE_LABELS: Record<string, Record<string, string>> = {
  makeup_or_hairstylist: {
    makeup: 'Makeup',
    hairstlyist: 'Hairstylist', // source typo, normalized here
    hairstylist: 'Hairstylist',
    both: 'Both',
  },
  voiceover_role_type: {
    mc: 'MC',
    rj: 'RJ',
    vj: 'VJ',
    voiceover: 'Voiceover',
    tv_presenter: 'TV Presenter',
  },
};

// Fields where: 0 = not present/not answered, 1 = Individual, >1 = Band/Troupe
const INDIVIDUAL_OR_GROUP_FIELDS: Record<string, { individual: string; group: string }> = {
  singer_individual_or_band: { individual: 'Individual', group: 'Band' },
  dancer_individual_or_band: { individual: 'Individual', group: 'Troupe' },
};

const formatAttributeValue = (key: string, rawValue: string): string | null => {
  const raw = (rawValue || '').trim();
  if (!raw) return null;

  const groupConfig = INDIVIDUAL_OR_GROUP_FIELDS[key];
  if (groupConfig && /^\d+$/.test(raw)) {
    const num = parseInt(raw, 10);
    if (num === 0) return null; // "0 mean not show (not present)"
    return num === 1 ? groupConfig.individual : groupConfig.group;
  }

  const labelMap = ATTRIBUTE_VALUE_LABELS[key];
  const formatted = raw
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
    .map((token) => labelMap?.[token.toLowerCase()] || titleCase(token));

  return formatted.length ? formatted.join(', ') : null;
};

const toVideoItem = (m: MediaItem): VideoItem | null => {
  const src = (m.videoLink || m.url || '').trim();
  if (!src) return null;
  const kind: VideoKind = getYoutubeId(src)
    ? 'youtube'
    : getVimeoId(src)
      ? 'vimeo'
      : isDirectVideoUrl(src) || !/^https?:\/\//i.test(src)
        ? 'file'
        : isImageUrl(src)
          ? 'image'
          : 'other';
  return { id: m.id, kind, src, title: (m.title || m.caption || '').trim() || null, thumb: null, duration: null };
};

const VIDEO_TYPE_LABEL: Record<VideoKind, string> = {
  youtube: 'YouTube',
  vimeo: 'Vimeo',
  file: 'Uploaded',
  image: 'Image file',
  other: 'Link',
};

const telHref = (raw: string) => `tel:${raw.replace(/[^\d+]/g, '')}`;

// Plans rarely change: fetch once per page load and reuse across profile views.
let plansCache: Plan[] | null = null;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;


function VideoSurface({ item, onDuration }: { item: VideoItem; onDuration?: (id: string, seconds: number) => void }) {
  if (item.kind === 'youtube') {
    return (
      <img
        src={`https://i.ytimg.com/vi/${getYoutubeId(item.src)}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className="absolute inset-0 block h-full w-full object-cover"
      />
    );
  }
  if (item.kind === 'vimeo' && item.thumb) {
    return <img src={item.thumb} alt="" loading="lazy" className="absolute inset-0 block h-full w-full object-cover" />;
  }
  if (item.kind === 'file') {
    return (
      <video
        src={item.src}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        onLoadedMetadata={(e) => {
          const seconds = e.currentTarget.duration;
          if (Number.isFinite(seconds) && seconds > 0) onDuration?.(item.id, seconds);
        }}
      />
    );
  }
  if (item.kind === 'image') {
    return <img src={item.src} alt="" loading="lazy" className="absolute inset-0 block h-full w-full object-cover" />;
  }
  // Icon and label sit clear of the play button, which is centred on the tile.
  return (
    <span className="absolute inset-0 bg-[#0B1E6B] text-white">
      <ExternalLink className="absolute left-1/2 top-[calc(50%-56px)] h-7 w-7 -translate-x-1/2" />
      <span className="absolute inset-x-3 top-[calc(50%+44px)] truncate text-center text-[13px] font-bold text-[#FFD1E8]">Preview not available</span>
    </span>
  );
}

// Inline casting player: plays in place (no popup); fullscreen via the button at bottom-right.
function InlineCastingPlayer({ item, onDuration }: { item: VideoItem; onDuration?: (id: string, seconds: number) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const goFullscreen = () => {
    const el = item.kind === 'file' ? videoRef.current : wrapRef.current;
    el?.requestFullscreen?.().catch(() => {});
  };

  const fullscreenBtn = (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); goFullscreen(); }}
      aria-label="Full screen"
      title="Full screen"
      className="absolute bottom-14 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B] shadow-[0_8px_20px_rgba(11,30,107,0.35)] transition hover:brightness-95"
    >
      <Maximize className="h-4 w-4" strokeWidth={2.4} />
    </button>
  );

  if (item.kind === 'file') {
    return (
      <div ref={wrapRef} className="absolute inset-0">
        <video
          ref={videoRef}
          src={item.src}
          poster={item.thumb || undefined}
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
          onClick={(e) => { e.stopPropagation(); togglePlay(); }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            const seconds = e.currentTarget.duration;
            if (Number.isFinite(seconds) && seconds > 0) {
              setDuration(seconds);
              onDuration?.(item.id, seconds);
            }
          }}
        />
        {!playing && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); togglePlay(); }}
            aria-label="Play casting video"
            className="absolute left-1/2 top-[44%] z-20 flex h-[54px] w-[54px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B] shadow-[0_10px_24px_rgba(11,30,107,0.35)] transition hover:brightness-95"
          >
            <Play className="ml-1 h-6 w-6" fill="currentColor" />
          </button>
        )}
        {duration > 0 && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-[rgba(11,30,107,0.85)] to-transparent" />
        )}
        {duration > 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 z-20 flex items-center gap-1.5 text-[12px] font-bold text-white">
            <Play className="h-3 w-3" fill="currentColor" />
            {playing || current > 0 ? formatTime(current) : formatTime(duration)}
          </span>
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); goFullscreen(); }}
          aria-label="Full screen"
          title="Full screen"
          className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B] shadow-[0_8px_20px_rgba(11,30,107,0.35)] transition hover:brightness-95"
        >
          <Maximize className="h-4 w-4" strokeWidth={2.4} />
        </button>
      </div>
    );
  }
  if (item.kind === 'youtube') {
    const id = getYoutubeId(item.src);
    if (!id) return <VideoSurface item={item} onDuration={onDuration} />;
    return (
      <div ref={wrapRef} className="absolute inset-0">
        <iframe
          src={`https://www.youtube.com/embed/${id}`}
          title={item.title || 'Casting video'}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
        {fullscreenBtn}
      </div>
    );
  }
  if (item.kind === 'vimeo') {
    const id = getVimeoId(item.src);
    if (!id) return <VideoSurface item={item} onDuration={onDuration} />;
    return (
      <div ref={wrapRef} className="absolute inset-0">
        <iframe
          src={`https://player.vimeo.com/video/${id}`}
          title={item.title || 'Casting video'}
          className="absolute inset-0 h-full w-full"
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
          allowFullScreen
        />
        {fullscreenBtn}
      </div>
    );
  }
  return <VideoSurface item={item} onDuration={onDuration} />;
}

const PlayBadge = ({ size, top = '50%' }: { size: number; top?: string }) => (
  <span
    className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B]"
    style={{ width: size, height: size, left: '50%', top }}
  >
    <Play style={{ width: size * 0.44, height: size * 0.44, marginLeft: size * 0.08 }} fill="currentColor" />
  </span>
);

const navPill = (active: boolean) =>
  `rounded-xl  px-[18px] py-[9px] text-[13px] font-bold transition-colors ${
    active
      ? ' bg-[#FF4FA3] text-[#0B1E6B]'
      : ' bg-[#eef0fa] text-[#0B1E6B]'
  }`;

const detailTile = 'rounded-2xl bg-[#FFEAF4] px-4 py-3.5';
const tileLabel = 'text-[12px] font-bold text-[#4A5588]';
const tileValue = 'mt-[3px] text-[16px] font-extrabold text-[#0B1E6B] [overflow-wrap:anywhere]';
const sectionHeading = 'm-0 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]';
const overlayButton =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B] transition hover:brightness-95 min-[561px]:h-[50px] min-[561px]:w-[50px]';

const PublicTalentProfile = () => {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuthStore();

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [castIndex, setCastIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [video, setVideo] = useState<{ item: VideoItem; title: string; typeLabel: string } | null>(null);
  const [vimeoMeta, setVimeoMeta] = useState<Record<string, { thumb: string | null; duration: number | null }>>({});
  const [fileDurations, setFileDurations] = useState<Record<string, number>>({});
  const [topPlan, setTopPlan] = useState<Plan | null>(null);
  const [activeSection, setActiveSection] = useState('');

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Guarded by username so React StrictMode's double effect run does not count two profile views.
  const fetchedFor = useRef<string | null>(null);

  // The section link the visitor last clicked. It keeps the highlight while the page glides to
  // its section and for as long as that section is the one being read, so the links in between
  // do not flash on the way and a section shown beside another can still be highlighted.
  const navLockRef = useRef<string | null>(null);
  const navQuietTimer = useRef(0);
  const navJump = useRef<(id: string) => void>(() => {});

  useEffect(() => {
    if (fetchedFor.current === username) return;
    fetchedFor.current = username;

    setProfile(null);
    setError('');
    setLoading(true);
    setCastIndex(0);
    setLightbox(null);
    setVideo(null);
    setVimeoMeta({});
    setFileDurations({});
    setActiveSection('');

    if (!username) {
      setError('Profile not found');
      setLoading(false);
      return;
    }

    getPublicProfile(username)
      .then((res) => {
        if (res.data?.data) setProfile(res.data.data);
        else setError('Profile not found');
      })
      .catch(() => setError('Profile not found'))
      .finally(() => setLoading(false));
  }, [username]);

  // Tab title follows the talent; put the previous title back when leaving the page.
  useEffect(() => {
    if (!profile) return;
    const previousTitle = document.title;
    const displayName = [profile.firstName, profile.lastName].filter((n) => n && n.trim()).join(' ').trim() || profile.username;
    document.title = `${displayName} — Yoocasta`;
    return () => {
      document.title = previousTitle;
    };
  }, [profile]);

  const tp = profile?.talentProfile ?? null;
  const media = tp?.media ?? [];

  const photos = media.filter((m) => m.type === 'IMAGE' && m.url);
  const audios = media.filter((m) => m.type === 'AUDIO' && m.url);
  const castingVideos = useMemo(
    () => media.filter((m) => m.type === 'CASTING_VIDEO').map(toVideoItem).filter((v): v is VideoItem => v !== null),
    [profile] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const videos = useMemo(
    () => media.filter((m) => ['ACTING_VIDEO', 'VIDEO_LINK', 'VIDEO'].includes(m.type)).map(toVideoItem).filter((v): v is VideoItem => v !== null),
    [profile] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Vimeo has no thumbnail URL we can build ourselves, so ask its public API once per video.
  useEffect(() => {
    let active = true;
    videos
      .filter((v) => v.kind === 'vimeo' && !vimeoMeta[v.id])
      .forEach(async (v) => {
        let meta: { thumb: string | null; duration: number | null } = { thumb: null, duration: null };
        try {
          const res = await fetch(`https://vimeo.com/api/v2/video/${getVimeoId(v.src)}.json`);
          if (res.ok) {
            const [data] = await res.json();
            meta = { thumb: data?.thumbnail_large || null, duration: toNumber(String(data?.duration ?? '')) };
          }
        } catch {
          // Keep the placeholder tile when Vimeo cannot be reached.
        }
        if (active) setVimeoMeta((prev) => ({ ...prev, [v.id]: meta }));
      });
    return () => {
      active = false;
    };
  }, [videos]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    const apply = (plans: Plan[]) => {
      const top = plans.reduce<Plan | null>((best, p) => (!best || p.maxPhotos > best.maxPhotos ? p : best), null);
      if (active) setTopPlan(top);
    };
    if (plansCache) apply(plansCache);
    else {
      getPlans()
        .then((res) => {
          plansCache = Array.isArray(res.data?.data) ? res.data.data : [];
          apply(plansCache);
        })
        .catch(() => {}); // Without plans we simply show every photo.
    }
    return () => {
      active = false;
    };
  }, []);

  const overlayOpen = lightbox !== null || video !== null;

  // Lock page scroll and move focus into the overlay while it is open. Keyed on open/closed
  // only, so paging through photos does not re-capture "hidden" as the overflow to restore.
  useEffect(() => {
    if (!overlayOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [overlayOpen]);

  useEffect(() => {
    if (!overlayOpen) return;
    document.querySelectorAll('audio').forEach((a) => a.pause());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
        setVideo(null);
      } else if (lightbox !== null && e.key === 'ArrowRight') {
        setLightbox((lightbox + 1) % photos.length);
      } else if (lightbox !== null && e.key === 'ArrowLeft') {
        setLightbox((lightbox - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlayOpen, lightbox, photos.length]);

  // Sections the jump links point at; only the ones this profile actually has.
  const career = tp?.careerHistory ?? [];
  const courses = tp?.courses ?? [];
  const bio = (tp?.bioDescription || tp?.description || '').trim();
  const socials = [
    { label: 'Facebook', value: tp?.facebook, Icon: Facebook },
    { label: 'X', value: tp?.twitter, Icon: Twitter },
    { label: 'LinkedIn', value: tp?.linkedin, Icon: Linkedin },
  ].filter(s => s.value && s.value.trim());
  const socialHref = (v: string) => (/^https?:\/\//i.test(v.trim()) ? v.trim() : `https://${v.trim()}`);
  const skills = (tp?.skillDescription || '').trim();
  const skillTags = skills ? splitSkills(skills) : null;
  const categories = tp?.categories ?? [];

  const attributeGroups = (() => {
    const nameById = new Map(categories.map((c) => [c.categoryId, c.category.name]));
    const orderOf = (name: string) => {
      const i = categories.findIndex((c) => c.category.name === name);
      return i === -1 ? categories.length : i;
    };
    const rowsByCategory = new Map<string, { label: string; value: string }[]>();
    for (const attr of tp?.attributes ?? []) {
      const value = formatAttributeValue(attr.key, attr.value);
      if (!value) continue;
      const category = nameById.get(attr.categoryId) || ATTRIBUTE_CATEGORY_FALLBACK[attr.key] || 'Other';
      if (!rowsByCategory.has(category)) rowsByCategory.set(category, []);
      rowsByCategory.get(category)!.push({ label: ATTRIBUTE_LABELS[attr.key] || titleCase(attr.key.replace(/_/g, ' ')), value });
    }
    return [...rowsByCategory.entries()]
      .map(([category, rows]) => ({ category, rows }))
      .sort((a, b) => orderOf(a.category) - orderOf(b.category));
  })();

  const sections = [
    { id: 'photos', label: 'Photos', show: photos.length > 0 },
    { id: 'videos', label: 'Videos', show: videos.length > 0 },
    { id: 'audios', label: 'Audios', show: audios.length > 0 },
    { id: 'special-skills', label: 'Special skills', show: !!skills },
    { id: 'experience', label: 'Experience', show: career.length > 0 },
    { id: 'course', label: 'Course', show: courses.length > 0 },
    { id: 'professional-details', label: 'Professional details', show: attributeGroups.length > 0 },
  ].filter((s) => s.show);
  const sectionsKey = sections.map((s) => s.id).join('|');

  // Highlight the jump link of the section that is being read. Positions are measured on every
  // scroll, so the highlight always reflects where the sections really are.
  useEffect(() => {
    if (!profile) return;
    const ids = sectionsKey.split('|').filter(Boolean);
    let frame = 0;
    let gliding = false; // the page is still moving to a link that was just clicked
    const settle = () => {
      window.clearTimeout(navQuietTimer.current);
      navQuietTimer.current = 0;
      gliding = false;
      schedule();
    };
    const update = () => {
      frame = 0;
      if (gliding) return;
      const items = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => !!el)
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return { el, id: el.id, top: rect.top, bottom: rect.bottom };
        });
      if (items.length === 0) return;
      // A section counts as current once its top sits just under the sticky header, which is
      // also where a clicked link puts it.
      const line = (parseFloat(getComputedStyle(items[0].el).scrollMarginTop) || 0) + 48;
      // Sections shown side by side start on the same line. Each such line is one row, read
      // left to right: the row's current section is the first one that still reaches past the line.
      const rows: { top: number; ids: string[] }[] = [];
      items.forEach(({ id, top }) => {
        const last = rows[rows.length - 1];
        if (last && top - last.top <= 8) last.ids.push(id);
        else rows.push({ top, ids: [id] });
      });
      let row = rows[0];
      for (const r of rows) if (r.top <= line) row = r;
      // At the end of the page the last row can be on screen without ever reaching the top.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) row = rows[rows.length - 1];
      const reachesLine = (id: string) => (items.find((item) => item.id === id)?.bottom ?? 0) > line;
      let current = row.ids.find(reachesLine) ?? row.ids[row.ids.length - 1];
      const lock = navLockRef.current;
      const locked = lock ? items.find((item) => item.id === lock) : undefined;
      // Scrolling back a little after a jump shows the end of the previous section above it:
      // the link is kept until its section has moved well down the screen.
      const peeked = !!locked && locked.top > line && locked.top <= line + window.innerHeight * 0.2;
      const inView = !!lock && row.ids.includes(lock) && (atEnd || reachesLine(lock));
      if (lock && (peeked || inView)) current = lock;
      else navLockRef.current = null;
      setActiveSection(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    navJump.current = (id: string) => {
      navLockRef.current = id;
      gliding = true;
      window.clearTimeout(navQuietTimer.current);
      navQuietTimer.current = window.setTimeout(settle, 250);
    };
    const onScroll = () => {
      if (gliding) {
        window.clearTimeout(navQuietTimer.current);
        navQuietTimer.current = window.setTimeout(settle, 250);
      }
      schedule();
    };
    const onResize = () => schedule();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => schedule());
    schedule();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer?.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(navQuietTimer.current);
      navJump.current = () => {};
    };
  }, [profile, sectionsKey]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-white px-5 py-20 font-jakarta text-[#0B1E6B]" role="status">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#FFD1E8] border-t-[#FF4FA3]" />
        <span className="text-[14px] font-bold text-[#4A5588]">Loading profile…</span>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white px-5 py-20 font-jakarta text-[#0B1E6B]">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <div className="font-grotesque text-[28px] font-extrabold leading-tight">Profile not found</div>
          <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">
            {error || 'This profile is unavailable.'} The link may be wrong, or the profile may have been removed.
          </p>
          <Link
            to="/browse-talents"
            className="mt-6 inline-block rounded-full bg-[#FF4FA3] px-6 py-3 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
          >
            Back to Talent Pool
          </Link>
        </div>
      </div>
    );
  }

  const name = [profile.firstName, profile.lastName].filter((n) => n && n.trim()).join(' ').trim() || profile.username;
  const plan = profile.subscription?.status === 'ACTIVE' ? profile.subscription.plan : null;
  const location = [tp?.city?.name, tp?.city?.country?.name].filter(Boolean).join(', ');
  const categoryNames = categories.map((c) => c.category.name);
  const hiddenCategoryCount = categoryNames.length - TOP_CATEGORY_CHIPS;

  const age = calcAge(tp?.dob) ?? tp?.age ?? null;
  const personalTiles = [
    { label: 'Age', value: age !== null ? `${age} years` : null },
    { label: 'Gender', value: titleCase(tp?.gender) || null },
    { label: 'Ethnicity', value: tp?.ethnicity?.name || null },
    { label: 'Nationality', value: profile.nationality?.name || null },
    { label: 'Speaks', value: (tp?.languages ?? []).map((l) => l.language.name).join(', ') || null },
    { label: 'Dialects', value: (tp?.dialects ?? []).map((d) => d.dialect.name).join(', ') || null },
  ];

  const tattoo = (tp?.tattoo || '').trim();
  const physicalTiles = [
    { label: 'Height', value: withUnit(tp?.height, 'cm') },
    { label: 'Weight', value: withUnit(tp?.weight, 'kg') },
    { label: 'Eye color', value: titleCase(tp?.eyeColor) || null },
    { label: 'Hair type', value: titleCase(tp?.hairType) || null },
    { label: 'Hair color', value: titleCase(tp?.hairColor) || null },
    { label: 'Hair length', value: titleCase(tp?.hairLength) || null },
    { label: 'Body structure', value: titleCase(tp?.bodyStructure) || null },
    { label: 'Chest', value: withUnit(tp?.chest, 'cm') },
    { label: 'Waist', value: withUnit(tp?.waist, 'cm') },
    { label: 'Shoe size', value: withUnit(tp?.shoeSize, 'EU') },
    { label: 'Tattoos', value: tattoo ? (/^y(es)?$/i.test(tattoo) ? 'Yes' : /^n(o)?$/i.test(tattoo) ? 'No' : titleCase(tattoo)) : null },
  ];
  const tattooComment = (tp?.tattooComment || '').trim();

  // Contact details are only sent by the API to internal ("Our Company") recruiters.
  const whatsapp = (tp?.whatsappNo || '').trim();
  const contacts = [
    { label: 'Email', value: profile.email, href: profile.email ? `mailto:${profile.email}` : null, external: false },
    { label: 'Phone', value: profile.phone, href: profile.phone ? telHref(profile.phone) : null, external: false },
    { label: 'WhatsApp', value: whatsapp || null, href: whatsapp.replace(/\D/g, '').length >= 8 ? `https://wa.me/${whatsapp.replace(/\D/g, '')}` : null, external: true },
    { label: 'Contact number', value: tp?.contactNumber || null, href: tp?.contactNumber ? telHref(tp.contactNumber) : null, external: false },
    { label: 'Contact email', value: tp?.contactEmail || null, href: tp?.contactEmail ? `mailto:${tp.contactEmail}` : null, external: false },
  ].filter((c) => c.value && c.value.trim());
  const isGuest = !user;
  const isAdmin = user?.role === 'ADMIN';

  const withThumbs = (list: VideoItem[]): VideoItem[] =>
    list.map((v) => ({
      ...v,
      thumb: v.kind === 'vimeo' ? vimeoMeta[v.id]?.thumb ?? null : null,
      duration: v.kind === 'vimeo' ? vimeoMeta[v.id]?.duration ?? null : v.kind === 'file' ? fileDurations[v.id] ?? null : null,
    }));
  const videoViews = withThumbs(videos);
  const castingViews = withThumbs(castingVideos);

  const recordFileDuration = (id: string, seconds: number) =>
    setFileDurations((prev) => (prev[id] === seconds ? prev : { ...prev, [id]: seconds }));

  const openVideo = (item: VideoItem, title: string, typeLabel: string) => setVideo({ item, title, typeLabel });
  const stop = (e: MouseEvent) => e.stopPropagation();

  // The gallery shows up to the largest plan's photo limit; anything beyond opens through View all.
  const displayCap = topPlan && topPlan.maxPhotos < UNLIMITED ? topPlan.maxPhotos : Infinity;
  const visiblePhotos = Number.isFinite(displayCap) ? photos.slice(0, displayCap) : photos;

  const planPill = (count: number, limit: number | undefined, noun: string) => {
    const capped = limit && limit < UNLIMITED && count <= limit ? ` of ${limit}` : '';
    return `${plan ? `${plan.name} plan · ` : ''}${count}${capped} ${noun}`;
  };

  const upsell =
    plan && topPlan && (plan.maxPhotos ?? 0) < topPlan.maxPhotos
      ? `${topPlan.name} shows up to ${topPlan.maxPhotos}, with a View all button.`
      : null;

  const safeCastIndex = Math.min(castIndex, Math.max(castingViews.length - 1, 0));
  const selectedCast = castingViews[safeCastIndex];
  // Casting videos often share one generic caption ("Casting Video"); fall back to numbered self-tapes.
  const castTitles = castingViews.map((v) => v.title?.trim() || '');
  const castLabel = (i: number) => {
    const t = castTitles[i];
    const unique = t && t.toLowerCase() !== 'casting video' && castTitles.filter((x) => x.toLowerCase() === t.toLowerCase()).length === 1;
    if (unique) return t;
    return castingViews.length > 1 ? `Self-tape ${i + 1}` : 'Self-tape';
  };
  const videoTitle = (i: number) => videoViews[i].title || `Video ${i + 1}`;
  const audioTitle = (i: number) => (audios[i].title || audios[i].caption || '').trim() || `Audio ${i + 1}`;

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-1 border-[#0B1E6B]/15 bg-[#FFEAF4]">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] py-4 text-[14px] font-bold">
          <Link to="/" className="text-[#4A5588] transition-colors hover:text-[#0B1E6B]">Home</Link>
          <span className="text-[#4A5588]"> / </span>
          <Link to="/browse-talents" className="text-[#4A5588] transition-colors hover:text-[#0B1E6B]">Talent Pool</Link>
          <span className="text-[#4A5588]"> / </span>
          <span className="text-[#C71E7B]">{name}</span>
        </nav>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-9">
          <div className="flex flex-wrap items-stretch gap-7">
            {/* Photo card */}
            <div className="flex min-w-[280px] flex-[0_1_380px] flex-col gap-4 rounded-[32px] bg-white p-[18px] shadow-[0_14px_40px_rgba(11,30,107,0.12)]">
              <div className="relative flex min-h-[440px] flex-auto flex-col justify-end overflow-hidden rounded-[24px]  bg-[#0B1E6B]">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={name}
                    className="absolute inset-0 block h-full w-full object-cover"
                    style={{ objectPosition: '50% 25%' }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center font-grotesque text-[110px] font-extrabold text-white/70">
                    {name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(11,30,107,0) 45%, rgba(11,30,107,0.96) 100%)' }} />

                {plan && (
                  <span className="absolute right-3 top-3 rounded-full bg-[#FF4FA3] px-3.5 py-[7px] text-[12px] font-extrabold uppercase tracking-[1px] text-[#0B1E6B]">
                    {plan.name}
                  </span>
                )}

                <div className="relative p-[18px] text-white">
                  <h1 className="m-0 font-grotesque text-[34px] font-extrabold leading-none tracking-[-1.5px] [overflow-wrap:anywhere] sm:text-[42px] lg:text-[48px]">
                    {name}
                  </h1>
                  <span className="mt-2 block h-1 w-9 rounded-sm bg-[#FF4FA3]" />
                  <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[13px] font-bold text-[#FFD1E8]">
                    <span>ID {shortId(profile.id)}</span>
                    {location && <span>{location}</span>}
                    <span>{tp?.views ?? 0} views</span>
                  </div>
                  {categoryNames.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {categoryNames.slice(0, TOP_CATEGORY_CHIPS).map((category, i) => (
                        <span
                          key={category}
                          className={`rounded-full px-3 py-[5px] text-[12px] font-extrabold ${i === 0 ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'bg-white/20 text-white'}`}
                        >
                          {category}
                        </span>
                      ))}
                      {hiddenCategoryCount > 0 && (
                        <span className="rounded-full bg-white/20 px-3 py-[5px] text-[12px] font-extrabold text-white">+{hiddenCategoryCount}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {contacts.length === 0 && isGuest && (
                <Link
                  to="/signup/recruiter"
                  className="block rounded-full bg-[#0B1E6B] px-4 py-3.5 text-center text-[14px] font-extrabold text-white transition hover:brightness-110"
                >
                  Create company profile to contact member
                </Link>
              )}
            </div>

            {/* Details card */}
            <div className="min-w-0 flex-[1_1_600px] border-t-1 border-[#0B1E6B]/15 bg-white px-[30px] py-7">
              <div className={selectedCast ? 'grid items-start gap-7 min-[761px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : ''}>
                {selectedCast && (
                  <div className="min-w-0">
                    <h2 className={`${sectionHeading} text-[22px]`}>Casting video</h2>
                    {castingViews.length > 1 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {castingViews.map((v, i) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setCastIndex(i)}
                            aria-pressed={i === safeCastIndex}
                            className={`rounded-full border-2 px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                              i === safeCastIndex
                                ? 'border-[#FF4FA3] bg-[#FF4FA3] text-[#0B1E6B]'
                                : 'border-[#0B1E6B] bg-white text-[#0B1E6B] hover:border-[#FF4FA3]'
                            }`}
                          >
                            {castLabel(i)}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="mx-auto mt-3.5 block w-full max-w-[360px] text-left text-[#0B1E6B] min-[761px]:mx-0 min-[761px]:max-w-none">
                      <span className="relative block aspect-square overflow-hidden rounded-[22px] border-4 border-[#0B1E6B] bg-[#0B1E6B] shadow-[0_16px_30px_rgba(11,30,107,0)]">
                        <InlineCastingPlayer key={selectedCast.id} item={selectedCast} onDuration={recordFileDuration} />
                        <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex items-center gap-1.5 rounded-full bg-[#FF4FA3] px-2.5 py-[5px] text-[10px] font-extrabold uppercase tracking-[0.6px] text-[#0B1E6B]">
                          <span className="inline-block h-[7px] w-[7px] rounded-full bg-[#0B1E6B]" />
                          Casting video
                        </span>
                      </span>
                      <span className="mt-2 block text-[13px] font-extrabold">{castLabel(safeCastIndex)}</span>
                    </div>
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className={sectionHeading}>Personal details</h2>
                  <div className="mt-4 grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                    {personalTiles.map((tile) => (
                      <div key={tile.label} className={detailTile}>
                        <div className={tileLabel}>{tile.label}</div>
                        <div className={tileValue}>{tile.value || '—'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-[26px] border-t-1 border-[#0B1E6B]/15 pt-[26px]">
                <h2 className={sectionHeading}>Physical details</h2>
                <div className="mt-4 grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))' }}>
                  {physicalTiles.map((tile) => (
                    <div key={tile.label} className={detailTile}>
                      <div className={tileLabel}>{tile.label}</div>
                      <div className={tileValue}>{tile.value || '—'}</div>
                    </div>
                  ))}
                  {tattooComment && (
                    <div className={`${detailTile} col-span-full`}>
                      <div className={tileLabel}>Tattoo details</div>
                      <div className={tileValue}>{tattooComment}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {(categoryNames.length > 0 || bio) && (
            <div className="mt-9 rounded-[32px] bg-[#FFEAF4] px-[34px] py-[30px]">
              {categoryNames.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {categoryNames.map((category, i) => (
                    <span
                      key={category}
                      className={`rounded-xl px-[18px] py-[9px] text-[14px] font-bold ${
                        i === 0 ? ' bg-[#FF4FA3]' : ' bg-[#eef0fa]'
                      }`}
                    >
                      {category}
                    </span>
                  ))}
                </div>
              )}
              {bio && (
                <>
                  <h2 className="m-0 mt-4 font-grotesque text-[24px] font-extrabold leading-tight">About</h2>
                  <p className="m-0 mt-2.5 max-w-[900px] whitespace-pre-line text-[16px] leading-[1.7]">{bio}</p>
                </>
              )}
              {contacts.length > 0 && (
                <div className="mt-6">
                  <div className="text-[12px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Contact details</div>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {contacts.map((c) => {
                      const Icon = c.label.includes('WhatsApp') ? MessageCircle : /mail/i.test(c.label) ? Mail : Phone;
                      const tile = (
                        <>
                          <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                          <span className="text-sm font-extrabold text-[#0B1E6B]">{c.value}</span>
                        </>
                      );
                      return c.href ? (
                        <a
                          key={c.label}
                          href={c.href}
                          target={c.external ? '_blank' : undefined}
                          rel={c.external ? 'noreferrer' : undefined}
                          aria-label={`${c.label}: ${c.value}`}
                          title={`${c.label}: ${c.value}`}
                          className="flex items-center gap-3 rounded-[12px] bg-[#DCE6F5] px-4 py-3 text-[#0B1E6B] transition-colors hover:bg-[#FF4FA3]"
                        >
                          {tile}
                        </a>
                      ) : (
                        <span
                          key={c.label}
                          aria-label={`${c.label}: ${c.value}`}
                          title={`${c.label}: ${c.value}`}
                          className="flex items-center gap-3 rounded-[12px] bg-[#DCE6F5] px-4 py-3 text-[#0B1E6B] transition-colors hover:bg-[#FF4FA3]"
                        >
                          {tile}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
              {socials.length > 0 && (
                <div className="mt-6 border-t border-[#0B1E6B]/15 pt-5">
                  <div className="text-[12px] font-extrabold uppercase tracking-[1.4px] text-[#4A5588]">Social</div>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {socials.map(({ label, value, Icon }) => {
                      const cls = 'flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#DCE6F5] text-[#0B1E6B] transition-colors';
                      return isAdmin ? (
                        <a
                          key={label}
                          href={socialHref(value as string)}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={label}
                          title={label}
                          className={`${cls} hover:bg-[#FF4FA3]`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={2.2} />
                        </a>
                      ) : (
                        <span
                          key={label}
                          role="img"
                          aria-label={label}
                          title={label}
                          className={`${cls} select-none`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={2.2} />
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {sections.length > 0 && (
            <nav aria-label="Profile sections" className="mt-7 flex flex-wrap gap-2">
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navJump.current(s.id);
                    setActiveSection(s.id);
                    document.getElementById(s.id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
                  }}
                  className={navPill((activeSection || sections[0].id) === s.id)}
                >
                  {s.label}
                </a>
              ))}
            </nav>
          )}

          {(photos.length > 0 || videoViews.length > 0 || audios.length > 0) && (
            <div className="mt-[22px] flex flex-col gap-6">
              {photos.length > 0 && (
                <section id="photos" aria-label="Photos" className="scroll-mt-28 border-t-1 border-[#0B1E6B]/15 bg-white p-[30px]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight">Photos</h2>
                    <div className="flex flex-wrap items-center gap-2">
                      {photos.length > visiblePhotos.length && (
                        <button
                          type="button"
                          onClick={() => setLightbox(0)}
                          className="rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-[5px] text-[12px] font-extrabold text-[#0B1E6B] transition-colors hover:border-[#FF4FA3]"
                        >
                          View all {photos.length}
                        </button>
                      )}
                      <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-[12px] font-extrabold text-[#C71E7B]">
                        {planPill(photos.length, plan?.maxPhotos, photos.length === 1 ? 'photo' : 'photos')}
                      </span>
                    </div>
                  </div>
                  <div className="mt-5 columns-1 gap-[10px] min-[561px]:columns-2 min-[901px]:columns-3">
                    {visiblePhotos.map((photo, i) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightbox(i)}
                        aria-label={`Open photo ${i + 1} of ${photos.length}`}
                        className="group relative mb-[10px] block w-full cursor-pointer overflow-hidden rounded-[22px] border-0 bg-[#FFEAF4] p-0 transition-[transform,box-shadow] duration-200 [break-inside:avoid] hover:-translate-y-1.5 hover:shadow-[0_16px_30px_rgba(11,30,107,0.3)]"
                      >
                        <img src={photo.url!} alt={`${name}, photo ${i + 1}`} loading="lazy" className="block h-auto w-full" />
                        <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                          <Plus className="h-5 w-5" strokeWidth={2.5} />
                        </span>
                      </button>
                    ))}
                  </div>
                  {(plan || upsell) && (
                    <p className="m-0 mt-1.5 text-[13px] text-[#4A5588]">
                      {plan ? `${plan.name} members can upload up to ${plan.maxPhotos} photos.` : ''}
                      {upsell && (
                        <>
                          {' '}
                          <Link to="/subscription-plans" className="font-extrabold text-[#C71E7B] hover:underline">
                            {upsell}
                          </Link>
                        </>
                      )}
                    </p>
                  )}
                </section>
              )}

              {videoViews.length > 0 && (
                <section id="videos" aria-label="Videos" className="scroll-mt-28 border-t-1 border-[#0B1E6B]/15 bg-white p-[30px]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight">Videos</h2>
                    <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-[12px] font-extrabold text-[#C71E7B]">
                      {planPill(videoViews.length, plan?.maxVideos, videoViews.length === 1 ? 'video' : 'videos')}
                    </span>
                  </div>
                  <div className="mt-5 grid gap-[22px]" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))' }}>
                    {videoViews.map((v, i) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => openVideo(v, videoTitle(i), VIDEO_TYPE_LABEL[v.kind])}
                        aria-label={`Play ${videoTitle(i)} (${VIDEO_TYPE_LABEL[v.kind]})`}
                        className="group block w-full text-left text-[#0B1E6B] transition-transform duration-200 hover:-translate-y-1.5"
                      >
                        <span className="relative block aspect-video overflow-hidden rounded-[22px] border-4 border-[#0B1E6B] bg-[#0B1E6B] shadow-[0_16px_30px_rgba(11,30,107,0)] transition-shadow duration-200 group-hover:shadow-[0_16px_30px_rgba(11,30,107,0.3)]">
                          <VideoSurface item={v} onDuration={recordFileDuration} />
                          <PlayBadge size={60} />
                          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[11px] font-extrabold tracking-[0.5px] text-[#0B1E6B]">
                            {VIDEO_TYPE_LABEL[v.kind]}
                          </span>
                        </span>
                        <span className="mt-2.5 flex justify-between gap-3 text-[15px] font-extrabold">
                          <span className="min-w-0 truncate">{videoTitle(i)}</span>
                          {v.duration !== null && <span className="shrink-0 font-bold text-[#4A5588]">{formatTime(v.duration)}</span>}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {audios.length > 0 && (
                <section id="audios" aria-label="Audios" className="scroll-mt-28 border-t-1 border-[#0B1E6B]/15 bg-white p-[30px]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight">Audios</h2>
                    <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-[12px] font-extrabold text-[#C71E7B]">
                      {planPill(audios.length, plan?.maxAudios, audios.length === 1 ? 'audio' : 'audios')}
                    </span>
                  </div>
                  <div className="mt-5 flex flex-col gap-3">
                    {audios.map((a, i) => (
                      <AudioPlayer key={a.id} src={a.url!} title={audioTitle(i)} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {(skills || career.length > 0 || courses.length > 0 || attributeGroups.length > 0) && (
            <div className="mt-6 grid items-start gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))' }}>
              {skills && (
                <section id="special-skills" className="scroll-mt-28 rounded-[28px] bg-[#FFEAF4] p-7">
                  <h2 className="m-0 font-grotesque text-[22px] font-extrabold leading-tight">Special skills</h2>
                  {skillTags ? (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {skillTags.map((tag) => (
                        <span key={tag} className="rounded-full bg-white px-4 py-2 text-[14px] font-bold">{tag}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="m-0 mt-3.5 whitespace-pre-line text-[15px] leading-[1.7]">{skills}</p>
                  )}
                </section>
              )}

              {career.length > 0 && (
                <section id="experience" className="scroll-mt-28 rounded-[28px] bg-[#FFEAF4] p-7">
                  <h2 className="m-0 font-grotesque text-[22px] font-extrabold leading-tight">Experience</h2>
                  <div className="mt-0.5">
                    {career.map((job) => {
                      const from = job.startDate ? new Date(job.startDate).getFullYear() : null;
                      const to = job.endDate ? new Date(job.endDate).getFullYear() : null;
                      const years = from && to ? (from === to ? `${from}` : `${from} — ${to}`) : from ? `${from} — Present` : null;
                      return (
                        <div key={job.id} className="flex justify-between gap-3 border-b border-[#0B1E6B]/15 py-3">
                          <div className="min-w-0">
                            <b className="block font-extrabold">{job.title}</b>
                            {job.description && <p className="m-0 mt-1 text-[14px] leading-[1.6] text-[#4A5588]">{job.description}</p>}
                          </div>
                          {years && <span className="shrink-0 text-[14px] font-bold text-[#4A5588]">{years}</span>}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {courses.length > 0 && (
                <section id="course" className="scroll-mt-28 rounded-[28px] bg-[#FFEAF4] p-7">
                  <h2 className="m-0 font-grotesque text-[22px] font-extrabold leading-tight">Course</h2>
                  <div className="mt-0.5">
                    {courses.map((course) => (
                      <div key={course.id} className="flex justify-between gap-3 border-b border-[#0B1E6B]/15 py-3">
                        <div className="min-w-0">
                          <b className="block font-extrabold">{course.title}</b>
                          {course.institution && <span className="mt-0.5 block text-[14px] text-[#4A5588]">{course.institution}</span>}
                        </div>
                        {course.year ? <span className="shrink-0 text-[14px] font-bold text-[#4A5588]">{course.year}</span> : null}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {attributeGroups.length > 0 && (
                <section id="professional-details" className="scroll-mt-28 rounded-[28px] bg-[#FFEAF4] p-7">
                  <h2 className="m-0 font-grotesque text-[22px] font-extrabold leading-tight">Professional details</h2>
                  {attributeGroups.map((group) => (
                    <div key={group.category} className="mt-3.5 first-of-type:mt-2">
                      <div className="text-[11px] font-extrabold uppercase tracking-[1px] text-[#C71E7B]">{group.category}</div>
                      {group.rows.map((row, i) => (
                        <div key={`${row.label}-${i}`} className="flex justify-between gap-3 border-b border-[#0B1E6B]/15 py-3">
                          <b className="min-w-0 font-extrabold">{row.label}</b>
                          <span className="min-w-0 text-right text-[14px] font-bold text-[#4A5588]">{row.value}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </section>
              )}
            </div>
          )}
        </div>
      </section>

      {lightbox !== null && photos[lightbox] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-[rgba(6,18,74,0.94)] p-6"
        >
          <div className="flex w-full max-w-[1000px] items-center justify-between gap-4 text-white" onClick={stop}>
            <span className="text-[16px] font-extrabold">{lightbox + 1} / {photos.length}</span>
            <button ref={closeBtnRef} type="button" onClick={() => setLightbox(null)} aria-label="Close" className={overlayButton}>
              <X className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex w-full max-w-[1000px] items-center justify-center gap-[18px]" onClick={stop}>
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setLightbox((lightbox - 1 + photos.length) % photos.length)}
                aria-label="Previous photo"
                className={overlayButton}
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
              </button>
            )}
            <img
              src={photos[lightbox].url!}
              alt={`${name}, photo ${lightbox + 1} of ${photos.length}`}
              className="block max-h-[64vh] min-w-0 max-w-[calc(100%-104px)] rounded-[20px] object-contain min-[561px]:max-w-[calc(100%-140px)]"
            />
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setLightbox((lightbox + 1) % photos.length)}
                aria-label="Next photo"
                className={overlayButton}
              >
                <ChevronRight className="h-6 w-6" strokeWidth={2.5} />
              </button>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex max-w-full flex-wrap justify-center gap-2.5" onClick={stop}>
              {photos.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightbox(i)}
                  aria-label={`Photo ${i + 1}`}
                  aria-current={i === lightbox}
                  className={`h-14 w-14 overflow-hidden rounded-xl border-[3px] bg-[#0B1E6B] p-0 transition-opacity ${i === lightbox ? 'border-[#FF4FA3] opacity-100' : 'border-transparent opacity-60 hover:opacity-90'}`}
                >
                  <img src={photo.url!} alt="" loading="lazy" className="block h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {video && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${video.title} · ${video.typeLabel}`}
          onClick={() => setVideo(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-[rgba(6,18,74,0.94)] p-6"
        >
          <div className="flex w-full max-w-[900px] items-center justify-between gap-4 text-white" onClick={stop}>
            <span className="text-[18px] font-extrabold">{video.title} · {video.typeLabel}</span>
            <button ref={closeBtnRef} type="button" onClick={() => setVideo(null)} aria-label="Close" className={overlayButton}>
              <X className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </div>

          <div className="relative aspect-video w-full max-w-[900px] overflow-hidden rounded-[22px] bg-[#0B1E6B]" onClick={stop}>
            {video.item.kind === 'youtube' && (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${getYoutubeId(video.item.src)}?autoplay=1&rel=0`}
                title={video.item.title || 'YouTube video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            )}
            {video.item.kind === 'vimeo' && (
              <iframe
                src={`https://player.vimeo.com/video/${getVimeoId(video.item.src)}?autoplay=1`}
                title={video.item.title || 'Vimeo video'}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            )}
            {video.item.kind === 'file' && (
              <video src={video.item.src} controls autoPlay playsInline className="absolute inset-0 h-full w-full bg-black" />
            )}
            {video.item.kind === 'image' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
                <img src={video.item.src} alt="" className="max-h-[70%] max-w-full rounded-xl object-contain" />
                <p className="m-0 text-[14px] font-bold">This file is an image, not a playable video.</p>
              </div>
            )}
            {video.item.kind === 'other' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white">
                <p className="m-0 text-[15px] font-bold">This video cannot be played in the browser.</p>
                <a
                  href={video.item.src}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-5 py-3 text-[14px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                >
                  <ExternalLink className="h-4 w-4" /> Open in new tab
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicTalentProfile;
