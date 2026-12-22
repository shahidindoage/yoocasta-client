import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import RecruiterGuard from '../../auth/RecruiterGuard';
import { getCastBagFeedbacks } from '../../api/castBag.api';
import { Star, ArrowLeft, MessageSquareText, Search } from 'lucide-react';

const decisionChipStyles: Record<string, string> = {
  Preferred: 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]',
  Reserve: 'border-[#0B1E6B] bg-[#0B1E6B] text-white',
  Pass: 'border-[#5B6285] bg-[#E7E8EF] text-[#5B6285]',
};

const statCardStyles: Record<string, string> = {
  Preferred: 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]',
  Reserve: 'border-[#0B1E6B] bg-[#0B1E6B] text-white',
  Pass: 'border-[#5B6285] bg-[#E7E8EF] text-[#5B6285]',
};

const selectClass =
  'cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-2.5 text-sm font-bold text-[#0B1E6B] outline-none transition-colors focus:border-[#FF4FA3]';

export default function CastBagFeedbacks() {
  const { bagId } = useParams<{ bagId: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ratingFilter, setRatingFilter] = useState(0);
  const [guestFilter, setGuestFilter] = useState('');

  useEffect(() => {
    if (!bagId) return;
    getCastBagFeedbacks(bagId)
      .then(res => setData(res.data.data))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load feedbacks'))
      .finally(() => setLoading(false));
  }, [bagId]);

  const countBy = (decision: string) =>
    data?.feedbacks?.filter((f: any) => f.decision === decision).length || 0;

  const guests = Array.from(new Set((data?.feedbacks || []).map((f: any) => f.reviewerEmail).filter(Boolean))) as string[];

  const filteredFeedbacks = (data?.feedbacks || []).filter((f: any) =>
    (ratingFilter === 0 || f.rating === ratingFilter) &&
    (guestFilter === '' || f.reviewerEmail === guestFilter)
  );

  return (
    <RecruiterGuard>
      <div className="bg-white font-jakarta text-[#0B1E6B]">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
          <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
          <div className="pointer-events-none absolute -bottom-[90px] -left-[70px] h-[160px] w-[160px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
          <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-start justify-between gap-8 px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
            <div className="min-w-0 flex-1 basis-[420px]">
              <Link
                to="/dashboard/recruiter/cast-bags"
                className="inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Cast Bags
              </Link>
              <div className="mt-6 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Cast bag feedback</div>
              <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white [overflow-wrap:anywhere] sm:text-[56px] lg:text-[72px]">
                {data?.bagName || 'Feedbacks'}
              </h1>
              <p className="mt-4 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">All feedback received for this cast bag</p>
            </div>
            <div className="pt-2 text-right">
              <p className="m-0 font-grotesque text-[56px] font-extrabold leading-none text-[#FF4FA3] sm:text-[72px]">{data?.total ?? 0}</p>
              <p className="m-0 mt-2 text-[12px] font-extrabold uppercase tracking-[1.4px] text-[#FFD1E8]">Feedbacks</p>
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
            <div className="space-y-8">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                  <span className="mt-5 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading feedbacks</span>
                </div>
              ) : error ? (
                <div className="rounded-[28px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-7 py-10 text-center">
                  <p className="m-0 text-[15px] font-bold text-[#C71E7B]">{error}</p>
                </div>
              ) : data?.feedbacks?.length === 0 ? (
                <div className="rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4FA3]">
                    <MessageSquareText className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.2} />
                  </span>
                  <p className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No feedbacks yet for this cast bag</p>
                  <p className="m-0 mx-auto mt-2 max-w-[520px] text-[15px] leading-[1.6] text-[#4A5588]">
                    Feedback appears here once invited guests submit it via the shared cast bag link.
                  </p>
                </div>
              ) : (
                <>
                  {/* Filters */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[28px] border-2 border-[#0B1E6B] bg-white p-5">
                    <div className="flex items-center gap-2.5">
                      <label htmlFor="rating-filter" className="text-[13px] font-extrabold text-[#0B1E6B]">Rating</label>
                      <select
                        id="rating-filter"
                        value={ratingFilter}
                        onChange={e => setRatingFilter(parseInt(e.target.value))}
                        className={selectClass}
                      >
                        <option value={0}>All Ratings</option>
                        {[1, 2, 3, 4, 5].map(n => (
                          <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <label htmlFor="guest-filter" className="text-[13px] font-extrabold text-[#0B1E6B]">Guest</label>
                      <select
                        id="guest-filter"
                        value={guestFilter}
                        onChange={e => setGuestFilter(e.target.value)}
                        className={selectClass}
                      >
                        <option value="">All Guests</option>
                        {guests.map(email => (
                          <option key={email} value={email}>{email}</option>
                        ))}
                      </select>
                    </div>

                    <div className="ml-auto text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">
                      Showing {filteredFeedbacks.length} of {data.feedbacks.length}
                    </div>
                  </div>

                  {/* Decision stats */}
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: 'Preferred', value: countBy('Preferred') },
                      { label: 'Reserve', value: countBy('Reserve') },
                      { label: 'Pass', value: countBy('Pass') },
                    ].map(s => (
                      <div key={s.label} className={`${statCardStyles[s.label]} rounded-[24px] border-2 p-5 text-center`}>
                        <p className="m-0 font-grotesque text-[32px] font-extrabold leading-none sm:text-[40px]">{s.value}</p>
                        <p className="m-0 mt-2 text-[12px] font-extrabold uppercase tracking-[1.2px]">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {filteredFeedbacks.length === 0 ? (
                    <div className="rounded-[28px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-7 py-12 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4FA3]">
                        <Search className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.2} />
                      </span>
                      <p className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No feedbacks match the selected filters</p>
                      <button
                        type="button"
                        onClick={() => { setRatingFilter(0); setGuestFilter(''); }}
                        className="mt-6 cursor-pointer rounded-full bg-[#FF4FA3] px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                      >
                        Clear Filters
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredFeedbacks.map((f: any) => (
                        <div key={f.id} className="yc-lift rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex min-w-0 items-center gap-3.5">
                              <img
                                src={f.talent.image || 'https://via.placeholder.com/100x100?text=No+Photo'}
                                alt={f.talent.firstName}
                                className="h-14 w-14 shrink-0 rounded-[16px] border-2 border-[#0B1E6B] bg-[#FFEAF4] object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <div className="min-w-0">
                                <Link to={`/talent/${f.talent.username}`} className="font-grotesque text-[20px] font-extrabold leading-tight text-[#0B1E6B] transition-colors hover:text-[#C71E7B]">
                                  {f.talent.firstName} {f.talent.lastName || ''}
                                </Link>
                                <p className="m-0 mt-0.5 text-[13px] font-bold text-[#4A5588]">
                                  {new Date(f.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </p>
                                <p className="m-0 mt-0.5 text-xs font-bold text-[#C71E7B]">from {f.reviewerEmail}</p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              {f.rating ? (
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map(n => (
                                    <Star key={n} className={`h-4 w-4 ${n <= f.rating ? 'fill-[#FF4FA3] text-[#FF4FA3]' : 'text-[#0B1E6B]/20'}`} />
                                  ))}
                                </div>
                              ) : null}
                              {f.decision ? (
                                <span className={`rounded-full border-2 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.5px] ${decisionChipStyles[f.decision] || decisionChipStyles.Pass}`}>
                                  {f.decision}
                                </span>
                              ) : null}
                            </div>
                          </div>

                          {f.comment ? (
                            <p className="m-0 mt-4 rounded-2xl bg-[#FFEAF4] px-4 py-3.5 text-[15px] leading-[1.6] text-[#0B1E6B]">
                              "{f.comment}"
                            </p>
                          ) : null}

                          {f.link?.token ? (
                            <p className="m-0 mt-3 text-xs font-bold text-[#4A5588]">
                              Shared link: /cast-bag/{f.link.token}
                              {f.link?.expiresAt ? ` · expires ${new Date(f.link.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </RecruiterGuard>
  );
}
