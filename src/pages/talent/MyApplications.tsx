import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyApplications } from '../../api/application.api';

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

const STATUS_CHIP: Record<string, string> = {
  APPLIED: 'bg-[#FFEAF4] text-[#C71E7B]',
  UNDER_REVIEW: 'bg-white text-[#0B1E6B] shadow-[inset_0_0_0_2px_#0B1E6B]',
  SHORTLISTED: 'bg-[#FF4FA3] text-[#0B1E6B]',
  SELECTED: 'bg-[#FF4FA3] text-[#0B1E6B]',
  REJECTED: 'bg-[#E7E8EF] text-[#5B6285]',
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'expired', label: 'Expired' },
];

const smallSelectClass =
  'cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white py-2 pl-4 pr-3 text-sm font-bold text-[#0B1E6B] outline-none transition-colors focus:border-[#C71E7B]';

export default function MyApplications() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    getMyApplications()
      .then(res => setApplications(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = applications.filter(app => {
    if (sort === 'expired') {
      const lastDate = app.role?.job?.lastDateToApply;
      return lastDate && new Date(lastDate) < new Date();
    }
    if (sort === 'newest' || sort === 'oldest') return true;
    return app.status === sort;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (loading) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading applications</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">My applications</div>
          <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            My Applications
          </h1>
          <p className="mt-4 max-w-[620px] text-[17px] leading-[1.6] text-white">
            You have applied for{' '}
            <span className="font-extrabold text-[#FF4FA3]">{applications.length}</span>{' '}
            role{applications.length !== 1 ? 's' : ''}
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-11">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3.5">
            <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight text-[#0B1E6B] sm:text-[28px]">
              Showing {sorted.length} of {applications.length} applications
            </h2>
            <label className="flex items-center gap-2 text-sm font-bold text-[#0B1E6B]">
              Sort
              <select value={sort} onChange={e => setSort(e.target.value)} className={smallSelectClass}>
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Applications List */}
          {sorted.length === 0 ? (
            <div className="mt-9 rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
              <div className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No applications found</div>
              <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#4A5588]">
                {applications.length === 0
                  ? "You haven't applied for any roles yet."
                  : 'Try a different sort to see your other applications.'}
              </p>
              <Link
                to="/browse-jobs"
                className="mt-5 inline-block rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
              >
                Browse Jobs
              </Link>
            </div>
          ) : (
            <div className="mt-9 flex flex-col gap-[18px]">
              {sorted.map(app => {
                const job = app.role?.job;
                const role = app.role;
                const company = job?.company;
                const isExpired = job?.lastDateToApply && new Date(job.lastDateToApply) < new Date();

                return (
                  <div
                    key={app.id}
                    className="yc-lift rounded-[28px] border-2 border-[#0B1E6B] bg-white p-5 sm:p-6"
                    style={{ opacity: isExpired ? 0.72 : 1 }}
                  >
                    {/* Top Row: Image + Info + Status */}
                    <div className="flex items-start gap-4">
                      {/* Category Image */}
                      <div
                        className={`h-16 w-16 shrink-0 overflow-hidden rounded-[18px] border-2 border-[#0B1E6B] sm:h-20 sm:w-20 ${isExpired ? 'grayscale' : ''}`}
                        style={{
                          backgroundImage: `url(${job?.image || getCategoryImage(job?.category?.name)})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />

                      {/* Job Info (takes remaining space) */}
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/jobs/${job?.id}`}
                          className="block truncate font-grotesque text-[20px] font-extrabold leading-tight text-[#0B1E6B] transition-colors hover:text-[#C71E7B] sm:text-[22px]"
                        >
                          {job?.title || 'Untitled Job'}
                        </Link>
                        <p className="mt-1 text-sm font-bold text-[#4A5588]">{role?.title || 'Untitled Role'}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-[13px] font-semibold text-[#4A5588]">{company?.companyName || 'Company'}</span>
                          {job?.category?.name && (
                            <span className="rounded-full bg-[#FFEAF4] px-3 py-1 text-[11px] font-extrabold text-[#C71E7B]">
                              {job.category.name}
                            </span>
                          )}
                          {isExpired && (
                            <span className="rounded-full bg-[#E7E8EF] px-3 py-1 text-[11px] font-extrabold text-[#5B6285]">
                              Expired
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Status Chip */}
                      <span
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.5px] ${STATUS_CHIP[app.status] || 'bg-[#E7E8EF] text-[#5B6285]'}`}
                      >
                        {app.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {/* Bottom Row: Date + View Shortlisted */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#0B1E6B]/15 pt-4">
                      <p className="m-0 text-sm font-semibold text-[#4A5588]">
                        Applied {new Date(app.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                      <Link
                        to={`/dashboard/talent/applications/shortlisted/${role?.id}`}
                        className="rounded-full bg-[#FF4FA3] px-5 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                      >
                        View Shortlisted
                      </Link>
                    </div>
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
