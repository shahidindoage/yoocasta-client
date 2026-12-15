import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Heart, X } from 'lucide-react';
import { getPublicJobInvitation, sendInvitation } from '../../api/invitations.api';
import { getCastBags, addTalentsToBag, createCastBag } from '../../api/castBag.api';
import { getFavouriteIds, addFavourite, removeFavourite } from '../../api/favourites.api';
import { getMyJobs } from '../../api/job.api';
import { useAuthStore } from '../../store/authStore';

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

const stripHtml = (html: string) => {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

const inputClass =
  'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const modalOverlay = 'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,18,74,0.8)] p-5';
const modalCard =
  'max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 shadow-2xl sm:p-[30px]';
const modalEyebrow = 'text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]';
const modalTitle = 'mt-1 font-grotesque text-[26px] font-extrabold leading-[1.15] text-[#0B1E6B]';
const closeBtn =
  'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]';
const msgBox = 'rounded-2xl border-2 border-[#0B1E6B] bg-white px-4 py-3 text-sm font-bold text-[#0B1E6B]';
const pinkPill =
  'cursor-pointer rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-40';
const navyPill =
  'cursor-pointer rounded-full bg-[#0B1E6B] px-6 py-3 text-sm font-extrabold text-white transition hover:opacity-90 disabled:pointer-events-none disabled:opacity-40';

const shortId = (id?: string) => (id ? `YC${id.replace(/-/g, '').slice(0, 8).toUpperCase()}` : 'YC00000000');

export default function PublicJobInvitation() {
  const { jobId } = useParams<{ jobId: string }>();
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const isRecruiter = user?.role === 'RECRUITER';

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [castBagTalent, setCastBagTalent] = useState<any>(null);
  const [castBags, setCastBags] = useState<any[]>([]);
  const [selectedBagIds, setSelectedBagIds] = useState<string[]>([]);
  const [castBagsLoading, setCastBagsLoading] = useState(false);
  const [castBagLoading, setCastBagLoading] = useState(false);
  const [castBagMsg, setCastBagMsg] = useState('');
  const [newBagName, setNewBagName] = useState('');
  const [creatingBag, setCreatingBag] = useState(false);

  const [inviteTalent, setInviteTalent] = useState<any>(null);
  const [inviteJobs, setInviteJobs] = useState<any[]>([]);
  const [inviteJobsLoading, setInviteJobsLoading] = useState(false);
  const [inviteSendingJobs, setInviteSendingJobs] = useState<Set<string>>(new Set());
  const [inviteMsg, setInviteMsg] = useState('');

  const [zCardLoading, setZCardLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const refreshCastBags = () => {
    setCastBagsLoading(true);
    getCastBags().then(res => setCastBags(res.data.data || [])).catch(() => {}).finally(() => setCastBagsLoading(false));
  };

  useEffect(() => {
    if (!jobId) return;
    getPublicJobInvitation(jobId)
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [jobId]);

  useEffect(() => {
    if (isRecruiter) {
      getFavouriteIds().then(res => setFavouriteIds(res.data.data || [])).catch(() => {});
    }
  }, [isRecruiter]);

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

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const openInvitePopup = (t: any) => {
    setInviteTalent(t);
    setInviteMsg('');
    setInviteJobs([]);
    setInviteJobsLoading(true);
    getMyJobs().then(res => {
      const allJobs = res.data.data || [];
      const now = new Date();
      setInviteJobs(allJobs.filter((j: any) =>
        j.status === 'APPROVED' &&
        (!j.lastDateToApply || new Date(j.lastDateToApply) >= now)
      ));
    }).catch(() => {}).finally(() => setInviteJobsLoading(false));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading invitation</span>
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <p className="m-0 text-[15px] font-bold leading-[1.6] text-[#0B1E6B]">Job not found</p>
        </div>
      </div>
    );
  }

  const { job, talents } = data;
  const bgImage = job.image || CATEGORY_IMAGES[job.category || ''] || DEFAULT_CATEGORY_IMAGE;

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero Header */}
      <section className="relative flex min-h-[420px] items-end overflow-hidden bg-[#0B1E6B]">
        <img src={bgImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(6,18,74,0.95) 0%, rgba(11,30,107,0.55) 50%, rgba(11,30,107,0.25) 100%)' }}
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-14 pt-24">
          <div className="flex flex-wrap items-start justify-between gap-10">
            {/* Left: Title, Company, Description */}
            <div className="min-w-0 flex-1 basis-[420px]">
              <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Job invitation</div>
              <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white [overflow-wrap:anywhere] sm:text-[56px]">
                {job.title || 'Job Opportunity'}
              </h1>
              {job.companyName && (
                <p className="mt-3 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">{job.companyName}</p>
              )}
              <p className="mt-3 max-w-[640px] text-[15px] leading-[1.7] text-white/80">
                {stripHtml(job.description || 'No description provided.')}
              </p>
            </div>

            {/* Right: Roles Count + Roles */}
            <div className="flex-none rounded-[28px] border-2 border-white/25 bg-[rgba(6,18,74,0.55)] px-7 py-6 backdrop-blur-md">
              <p className="m-0 text-center font-grotesque text-[44px] font-extrabold leading-none text-white">{job.roleCount}</p>
              <p className="m-0 mt-2 text-center text-[12px] font-extrabold uppercase tracking-[1.4px] text-[#FFD1E8]">Roles</p>
              {job.roles?.length > 0 && (
                <div className="mt-4 flex min-w-[180px] flex-col gap-2">
                  {job.roles.map((role: any) => (
                    <div key={role.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/10 px-4 py-2.5">
                      <span className="text-sm font-bold text-white">{role.title}</span>
                      <span className="rounded-full bg-[#FF4FA3] px-2.5 py-0.5 text-xs font-extrabold text-[#0B1E6B]">{role.noOfCast || '?'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Talents Section */}
      <section>
        <div className={`mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pt-12 ${isRecruiter && selectedIds.size > 0 ? 'pb-40' : 'pb-24'}`}>
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Invited talents</div>
          <h2 className="mt-2.5 font-grotesque text-[32px] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B] sm:text-[40px]">
            Invited Talents ({talents.length})
          </h2>

          {talents.length === 0 ? (
            <div className="mt-8 rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
              <p className="m-0 text-[15px] font-bold leading-[1.6] text-[#4A5588]">No talents have been invited yet.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-[30px]" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(310px, 100%), 1fr))' }}>
              {talents.map((talent: any) => {
                const isChecked = selectedIds.has(talent.id);
                const isPremium = talent.plan === 'premium' || talent.plan === 'PREMIUM';
                const borderColor = isPremium ? '#FF4FA3' : '#0B1E6B';
                const isFavourite = favouriteIds.includes(talent.id);
                return (
                  <div
                    key={talent.id}
                    onMouseEnter={() => setHoveredCardId(talent.id)}
                    onMouseLeave={() => setHoveredCardId(null)}
                    className="tc group relative min-w-0 cursor-pointer"
                  >
                    <div
                      className="ph relative block overflow-hidden"
                      style={{ aspectRatio: '4 / 5', borderRadius: '26px', background: '#0B1E6B', border: `5px solid ${borderColor}`, boxSizing: 'border-box' }}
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

                      {/* Recruiter hover actions — Add to Cast Bag + Invite to Apply */}
                      {isRecruiter && (
                        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[rgba(6,18,74,0.55)] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              setCastBagTalent(talent);
                              setSelectedBagIds([]);
                              setCastBagMsg('');
                              setNewBagName('');
                              refreshCastBags();
                            }}
                            className="cursor-pointer rounded-full bg-[#FF4FA3] px-7 py-3.5 text-sm font-extrabold text-[#0B1E6B] shadow-[0_10px_24px_rgba(11,30,107,0.35)] transition hover:brightness-95"
                          >
                            Add to Cast Bag
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              openInvitePopup(talent);
                            }}
                            className="cursor-pointer rounded-full bg-[#0B1E6B] px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(11,30,107,0.35)] transition hover:opacity-90"
                          >
                            Invite to Apply
                          </button>
                        </div>
                      )}

                      {/* Select checkbox (Browse Talents pattern) */}
                      {isRecruiter && (
                        <button
                          type="button"
                          aria-label={isChecked ? `Deselect ${talent.firstName}` : `Select ${talent.firstName}`}
                          aria-pressed={isChecked}
                          onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleSelect(talent.id); }}
                          className="absolute left-3 top-3 z-40 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors"
                          style={isChecked
                            ? { background: '#FF4FA3', border: '2px solid #0B1E6B', color: '#0B1E6B' }
                            : { background: '#ffffff', border: '2px solid #0B1E6B', color: 'transparent' }}
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                      )}

                      {/* Invited badge + hover actions (Z Card + Heart) */}
                      {isRecruiter && (
                        <div className="absolute right-3 top-3 z-40">
                          <div
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.5px] text-[#0B1E6B] transition-opacity duration-300 group-hover:opacity-0 [@media(hover:none)]:opacity-0"
                            style={{ background: '#FF4FA3', border: '2px solid #0B1E6B', boxShadow: '-3px 3px 0 #0B1E6B' }}
                          >
                            <Clock className="h-3 w-3 text-[#0B1E6B]" strokeWidth={2.6} />
                            Invited
                          </div>
                          <div className="zc absolute right-0 top-0 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                e.preventDefault();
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
                              }}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#0B1E6B] shadow-[0_10px_24px_rgba(11,30,107,0.3)] transition hover:bg-[#FFEAF4]"
                              title="Download Z Card"
                            >
                              <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v4a1 1 0 001 1h4" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 14h6" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 11v6" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleFavourite(talent.id); }}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_10px_24px_rgba(11,30,107,0.3)] transition hover:bg-[#FFEAF4]"
                              title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
                            >
                              <Heart className={`h-[18px] w-[18px] ${isFavourite ? 'fill-[#C71E7B] text-[#C71E7B]' : 'text-[#0B1E6B]'}`} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Bottom info */}
                      <div className="absolute inset-x-3.5 bottom-3.5 z-20 text-white">
                        <Link to={`/talent/${talent.username}`} onClick={(e) => e.stopPropagation()} className="block">
                          <span className="block font-grotesque text-[28px] font-extrabold leading-none text-white">{talent.firstName}</span>
                        </Link>
                        <span className="mt-2 block h-1 w-[34px] rounded-full bg-[#FF4FA3]" />
                        <span className="mt-2 flex items-center gap-2">
                          <span className="text-xs font-bold text-[#FFD1E8]">ID {shortId(talent.id)}</span>
                          {isPremium && (
                            <span
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-[3px] text-[10px] font-extrabold leading-none text-[#0B1E6B]"
                              style={{ background: '#FF4FA3', border: '2px solid #0B1E6B', boxShadow: '-3px 3px 0 #0B1E6B' }}
                            >
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                              Premium
                            </span>
                          )}
                        </span>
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
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Z Card Loading Overlay */}
      {zCardLoading && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[rgba(6,18,74,0.8)] p-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <p className="mt-5 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FFD1E8]">Generating Z Card...</p>
        </div>
      )}

      {/* Selection Tray */}
      {isRecruiter && selectedIds.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-[#FF4FA3] bg-[#0B1E6B]/95 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-4">
            <span className="text-sm font-bold text-[#FFD1E8]">
              {selectedIds.size} talent{selectedIds.size > 1 ? 's' : ''} selected
            </span>
            <div className="hidden h-6 w-px bg-white/15 sm:block" />
            <button
              type="button"
              onClick={() => {
                const ids = Array.from(selectedIds);
                setCastBagTalent({ ids, name: `${ids.length} talents` });
                setSelectedBagIds([]);
                setCastBagMsg('');
                setNewBagName('');
                refreshCastBags();
              }}
              className="cursor-pointer rounded-full bg-[#FF4FA3] px-5 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
            >
              Add to Cast Bags
            </button>
            <button
              type="button"
              onClick={() => {
                const ids = Array.from(selectedIds);
                setInviteTalent({ id: 'bulk', ids, firstName: `${ids.length} talents`, lastName: '' });
                setInviteMsg('');
                setInviteJobs([]);
                setInviteJobsLoading(true);
                getMyJobs().then(res => {
                  const allJobs = res.data.data || [];
                  const now = new Date();
                  setInviteJobs(allJobs.filter((j: any) =>
                    j.status === 'APPROVED' &&
                    (!j.lastDateToApply || new Date(j.lastDateToApply) >= now)
                  ));
                }).catch(() => {}).finally(() => setInviteJobsLoading(false));
              }}
              className="cursor-pointer rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition hover:bg-[#FFEAF4]"
            >
              Invite to Apply
            </button>
            <button
              type="button"
              onClick={async () => {
                const ids = Array.from(selectedIds);
                for (const id of ids) {
                  try { await addFavourite(id); } catch {}
                }
                setFavouriteIds(prev => [...new Set([...prev, ...ids])]);
              }}
              className="cursor-pointer rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition hover:bg-[#FFEAF4]"
            >
              Add to Favorites
            </button>
            <button
              type="button"
              onClick={async () => {
                const ids = Array.from(selectedIds);
                if (ids.length === 0) return;
                setZCardLoading(true);
                try {
                  const token = localStorage.getItem('accessToken');
                  const res = await fetch(`${import.meta.env.VITE_API_URL}/recruiter/z-card`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ talentIds: ids }),
                  });
                  if (!res.ok) {
                    const errText = await res.text();
                    throw new Error(errText || `HTTP ${res.status}`);
                  }
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `zcard-${ids.length}-talents.pdf`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  setTimeout(() => URL.revokeObjectURL(url), 10000);
                } catch (err: any) {
                  alert('Z Card failed: ' + (err?.message || 'Unknown error'));
                } finally {
                  setZCardLoading(false);
                }
              }}
              className="cursor-pointer rounded-full bg-[#FF4FA3] px-5 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:pointer-events-none disabled:opacity-60"
            >
              {zCardLoading ? 'Generating...' : 'Create Z Card'}
            </button>
            <div className="hidden h-6 w-px bg-white/15 sm:block" />
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="cursor-pointer rounded-full border-2 border-white/40 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-white/10"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Add to Cast Bag Popup */}
      {castBagTalent && (
        <div className={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setCastBagTalent(null); }}>
          <div role="dialog" aria-modal="true" aria-label="Add to Cast Bag" className={modalCard} onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className={modalEyebrow}>Cast bag</div>
                <h2 className={modalTitle}>Add to Cast Bag</h2>
              </div>
              <button type="button" onClick={() => setCastBagTalent(null)} aria-label="Close" className={closeBtn}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#4A5588]">Adding <span className="font-bold text-[#0B1E6B]">{castBagTalent.ids ? castBagTalent.name : `${castBagTalent.firstName} ${castBagTalent.lastName}`}</span></p>

            {castBagMsg && <p className={`${msgBox} mt-4`}>{castBagMsg}</p>}

            {castBagsLoading ? (
              <p className="py-4 text-center text-sm font-semibold text-[#4A5588]">Loading cast bags...</p>
            ) : castBags.length === 0 ? (
              <p className="py-4 text-center text-sm font-semibold text-[#4A5588]">No cast bags yet. Create one below.</p>
            ) : (
              <div className="mt-4 max-h-48 space-y-1 overflow-y-auto">
                {castBags.map(bag => (
                  <label key={bag.id} className="flex cursor-pointer items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-[#FFEAF4]">
                    <input
                      type="checkbox"
                      checked={selectedBagIds.includes(bag.id)}
                      onChange={() => setSelectedBagIds(prev => prev.includes(bag.id) ? prev.filter(x => x !== bag.id) : [...prev, bag.id])}
                      className="h-4 w-4 accent-[#FF4FA3]"
                    />
                    <div>
                      <p className="m-0 text-[15px] font-extrabold text-[#0B1E6B]">{bag.name}</p>
                      <p className="m-0 text-xs font-bold text-[#4A5588]">{bag.talentCount || 0} talent(s)</p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="mt-5 border-t border-[#0B1E6B]/10 pt-5">
              <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">Create New Cast Bag</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBagName}
                  onChange={(e) => setNewBagName(e.target.value)}
                  placeholder="Enter cast bag name"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newBagName.trim()) return;
                    setCreatingBag(true);
                    try {
                      const res = await createCastBag(newBagName.trim());
                      setNewBagName('');
                      setCastBagMsg(`Cast bag "${res.data.data.name}" created`);
                      refreshCastBags();
                    } catch {
                      setCastBagMsg('Failed to create cast bag');
                    } finally {
                      setCreatingBag(false);
                    }
                  }}
                  disabled={creatingBag || !newBagName.trim()}
                  className={`${navyPill} shrink-0 px-5 py-3`}
                >
                  {creatingBag ? 'Creating...' : 'Create'}
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setCastBagTalent(null)} className="cursor-pointer px-3 py-2 text-sm font-extrabold text-[#4A5588] transition-colors hover:text-[#0B1E6B]">Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  if (!selectedBagIds.length) return;
                  setCastBagLoading(true);
                  try {
                    const talentIds = castBagTalent.ids || [castBagTalent.id];
                    await Promise.all(selectedBagIds.map(bagId => addTalentsToBag(bagId, talentIds)));
                    const count = talentIds.length;
                    setCastBagTalent(null);
                    showToast(`Added ${count} talent${count > 1 ? 's' : ''} to ${selectedBagIds.length} bag(s)`);
                  } catch {
                    setCastBagMsg('Failed to add');
                    showToast('Failed to add talents to cast bag');
                  }
                  finally { setCastBagLoading(false); }
                }}
                disabled={!selectedBagIds.length || castBagLoading}
                className={pinkPill}
              >
                {castBagLoading ? 'Adding...' : 'Add Talents'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite to Apply Popup */}
      {inviteTalent && (
        <div className={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setInviteTalent(null); }}>
          <div role="dialog" aria-modal="true" aria-label="Invite to Apply" className={modalCard} onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className={modalEyebrow}>Invitation</div>
                <h2 className={modalTitle}>Invite to Apply</h2>
              </div>
              <button type="button" onClick={() => setInviteTalent(null)} aria-label="Close" className={closeBtn}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#4A5588]">Inviting <span className="font-bold text-[#0B1E6B]">{inviteTalent.ids ? inviteTalent.name : `${inviteTalent.firstName} ${inviteTalent.lastName}`}</span></p>

            {inviteMsg && <p className={`${msgBox} mt-4`}>{inviteMsg}</p>}

            {inviteJobsLoading ? (
              <p className="py-4 text-center text-sm font-semibold text-[#4A5588]">Loading jobs...</p>
            ) : inviteJobs.length === 0 ? (
              <p className="py-4 text-center text-sm font-semibold text-[#4A5588]">No active jobs available. Create a job first.</p>
            ) : (
              <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                {inviteJobs.map((job: any) => (
                  <div key={job.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#0B1E6B]/10 p-3.5 transition-colors hover:bg-[#FFEAF4]">
                    <div className="min-w-0">
                      <p className="m-0 truncate text-[15px] font-extrabold text-[#0B1E6B]">{job.title || 'Untitled'}</p>
                      <p className="m-0 text-xs font-bold text-[#4A5588]">{job.roles?.length || 0} role(s)</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setInviteSendingJobs(prev => new Set(prev).add(job.id));
                        setInviteMsg('');
                        try {
                          const talentIds = inviteTalent.ids || [inviteTalent.id];
                          await Promise.all(talentIds.map((tid: string) => sendInvitation(job.id, tid)));
                          setInviteMsg(`Invitation sent for "${job.title}"`);
                        } catch (err: any) {
                          setInviteMsg(err?.response?.data?.message || 'Failed to send invitation');
                        } finally {
                          setInviteSendingJobs(prev => { const next = new Set(prev); next.delete(job.id); return next; });
                        }
                      }}
                      disabled={inviteSendingJobs.has(job.id)}
                      className={`${pinkPill} shrink-0 px-5 py-2.5 text-xs`}
                    >
                      {inviteSendingJobs.has(job.id) ? 'Sending...' : 'Invite'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2.5 rounded-full border-2 border-[#FF4FA3] bg-[#0B1E6B] px-5 py-3.5 text-sm font-extrabold text-white shadow-2xl">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF4FA3]" />
          {toast}
        </div>
      )}
    </div>
  );
}
