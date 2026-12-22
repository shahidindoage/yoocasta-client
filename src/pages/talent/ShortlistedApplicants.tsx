import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getShortlistedForRole } from '../../api/application.api';
import { ArrowLeft, Lock, MapPin, Ruler } from 'lucide-react';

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

const star = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

export default function ShortlistedApplicants() {
  const { roleId } = useParams<{ roleId: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!roleId) return;
    getShortlistedForRole(roleId)
      .then(res => setData(res.data.data))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, [roleId]);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading shortlisted applicants</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FF4FA3]">
            <Lock className="h-6 w-6 text-[#0B1E6B]" strokeWidth={2.2} />
          </span>
          <p className="mt-4 text-[15px] font-bold leading-[1.6] text-[#0B1E6B]">{error}</p>
          <Link
            to="/dashboard/talent/applications"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
            Back to Applications
          </Link>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { job, role, totalShortlisted, applicants } = data;

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-12">
          <Link
            to="/dashboard/talent/applications"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
            Back to Applications
          </Link>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-10">
            <div className="min-w-0 flex-1 basis-[420px]">
              <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Shortlisted applicants</div>
              <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
                {job?.title || 'Job'}
              </h1>
              <p className="mt-4 text-[17px] leading-[1.6] text-white">
                {role?.title} · {job?.companyName}
              </p>
              {job?.category?.name && (
                <span className="mt-5 inline-block rounded-full bg-[#FF4FA3] px-4 py-[7px] text-[12px] font-extrabold uppercase tracking-[1px] text-[#0B1E6B]">
                  {job.category.name}
                </span>
              )}
            </div>

            <img
              src={job?.image || getCategoryImage(job?.category?.name)}
              alt={job?.title || 'Job'}
              className="hidden aspect-square w-[170px] flex-none rounded-[28px] border-[6px] border-white bg-[#0B1E6B] object-cover sm:block lg:w-[200px]"
              style={{ objectPosition: '50% 20%' }}
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {/* Shortlisted Count */}
          <div className="flex flex-wrap items-center gap-4 rounded-[28px] border-2 border-[#0B1E6B] bg-white px-6 py-5">
            <span className="flex h-12 w-12 flex-none items-center justify-center rounded-[14px] bg-[#FF4FA3]">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </span>
            <div>
              <p className="m-0 font-grotesque text-[22px] font-extrabold leading-tight text-[#0B1E6B]">
                {totalShortlisted} Talent{totalShortlisted !== 1 ? 's' : ''} Shortlisted
              </p>
              <p className="m-0 mt-0.5 text-sm font-semibold text-[#4A5588]">For the role of {role?.title}</p>
            </div>
          </div>

          {/* Talent Cards Grid */}
          {applicants.length === 0 ? (
            <div className="mt-9 rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
              <p className="mx-auto m-0 max-w-[480px] font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">
                No talents have been shortlisted for this role yet
              </p>
            </div>
          ) : (
            <div
              className="mt-9 grid gap-[30px]"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(310px, 100%), 1fr))' }}
            >
              {applicants.map((talent: any) => {
                const isPremium = talent.plan === 'premium';
                const borderColor = isPremium ? '#FF4FA3' : '#0B1E6B';
                return (
                  <div key={talent.id} className="tc group relative min-w-0 cursor-pointer">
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

                      {/* Height chip */}
                      {talent.physical?.height && (
                        <span className="absolute right-3 top-3 z-30 flex items-center gap-1.5 rounded-full bg-[#0B1E6B] px-3 py-1.5 text-[11px] font-extrabold text-white">
                          <Ruler className="h-3.5 w-3.5 text-[#FF4FA3]" />
                          {talent.physical.height} CM
                        </span>
                      )}

                      {/* Bottom info */}
                      <div className="absolute inset-x-3.5 bottom-3.5 z-20 text-white">
                        <Link to={`/talent/${talent.username}`} className="block">
                          <span className="block font-grotesque text-[28px] font-extrabold leading-none text-white">
                            {talent.firstName} {talent.lastName}
                          </span>
                        </Link>
                        <span className="mt-2 block h-1 w-[34px] rounded-full bg-[#FF4FA3]" />
                        <span className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-[#FFD1E8]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF4FA3]" />
                          {talent.city}{talent.country ? `, ${talent.country}` : ''}
                        </span>
                        {talent.categories?.length > 0 && (
                          <span className="mt-2.5 flex flex-wrap gap-1.5">
                            {talent.categories.slice(0, 2).map((cat: string, idx: number) => (
                              <span
                                key={idx}
                                className={`rounded-full px-3 py-[5px] text-[12px] font-extrabold ${idx === 0 ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'bg-white/20 text-white'}`}
                              >
                                {cat}
                              </span>
                            ))}
                          </span>
                        )}

                        {/* Physical stats (hover reveal, always shown on touch) */}
                        <span className="zc mt-2.5 grid grid-cols-3 gap-2">
                          <span className="min-w-0 rounded-xl bg-white/15 px-2.5 py-1.5">
                            <span className="block text-[9px] font-extrabold uppercase tracking-[1px] text-[#FFD1E8]">Shoe Size</span>
                            <span className="mt-0.5 block truncate text-[13px] font-extrabold text-white">{talent.physical?.shoeSize || 'N/A'} EU</span>
                          </span>
                          <span className="min-w-0 rounded-xl bg-white/15 px-2.5 py-1.5">
                            <span className="block text-[9px] font-extrabold uppercase tracking-[1px] text-[#FFD1E8]">Hair Color</span>
                            <span className="mt-0.5 block truncate text-[13px] font-extrabold text-white">{talent.physical?.hairColor || '—'}</span>
                          </span>
                          <span className="min-w-0 rounded-xl bg-white/15 px-2.5 py-1.5">
                            <span className="block text-[9px] font-extrabold uppercase tracking-[1px] text-[#FFD1E8]">Waistline</span>
                            <span className="mt-0.5 block truncate text-[13px] font-extrabold text-white">{talent.physical?.waist ? `${talent.physical.waist} CM` : 'N/A'}</span>
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Premium sticker */}
                    {isPremium && (
                      <span
                        className="pointer-events-none absolute -left-1.5 top-3.5 z-40 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-extrabold text-[#0B1E6B]"
                        style={{ background: '#FF4FA3', border: '2px solid #0B1E6B', transform: 'rotate(-4deg)', boxShadow: '-4px 4px 0 #0B1E6B' }}
                      >
                        {star}
                        Premium
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
