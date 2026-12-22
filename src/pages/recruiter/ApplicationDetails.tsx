import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Clapperboard, Link2, Play } from 'lucide-react';
import { getApplicationById } from '../../api/application.api';

const findMedia = (mediaList: any[] | undefined, id: string) =>
  mediaList?.find((m: any) => m.id === id);

const mediaRowClass =
  'flex items-center gap-2.5 rounded-xl bg-[#FFEAF4] px-4 py-3 text-sm';

const MediaField = ({ label, mediaId, mediaList }: { label: string; mediaId: string; mediaList: any[] | undefined }) => {
  const m = findMedia(mediaList, mediaId);
  return (
    <div>
      <span className="mb-2 block text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">{label}</span>
      {m?.url?.match(/\.(mp4|webm|ogg|mov)$/i) ? (
        <video src={m.url} controls className="max-h-48 w-full rounded-2xl border-2 border-[#0B1E6B]" />
      ) : m?.url ? (
        <div className={mediaRowClass}>
          <Clapperboard className="h-4 w-4 shrink-0 text-[#C71E7B]" strokeWidth={2.4} />
          <span className="truncate font-bold text-[#0B1E6B]">{m.title || 'Media'}</span>
          <a href={m.url} target="_blank" rel="noopener noreferrer" className="ml-auto shrink-0 text-xs font-extrabold text-[#C71E7B] transition-opacity hover:opacity-70">View →</a>
        </div>
      ) : m?.videoLink ? (
        <div className={mediaRowClass}>
          <Link2 className="h-4 w-4 shrink-0 text-[#C71E7B]" strokeWidth={2.4} />
          <span className="truncate font-bold text-[#0B1E6B]">{m.title || 'Video Link'}</span>
          <a href={m.videoLink} target="_blank" rel="noopener noreferrer" className="ml-auto shrink-0 text-xs font-extrabold text-[#C71E7B] transition-opacity hover:opacity-70">Open →</a>
        </div>
      ) : (
        <div className={mediaRowClass}>
          <span className="font-bold text-[#4A5588] italic">Media ID: {mediaId.slice(0, 8)}...</span>
        </div>
      )}
    </div>
  );
};

const statusPillStyles: Record<string, string> = {
  APPLIED: 'border-[#FF4FA3] bg-[#FFEAF4] text-[#C71E7B]',
  UNDER_REVIEW: 'border-white bg-white text-[#0B1E6B]',
  SHORTLISTED: 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]',
  SELECTED: 'border-[#FF4FA3] bg-[#0B1E6B] text-white',
  REJECTED: 'border-[#5B6285] bg-[#E7E8EF] text-[#5B6285]',
};

const sectionLabel = 'mb-3 block text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]';

const DetailTile = ({ label, value, capitalize = false }: { label: string; value: any; capitalize?: boolean }) => (
  <div className="rounded-2xl bg-[#FFEAF4] px-4 py-3.5">
    <span className="block text-[12px] font-bold text-[#4A5588]">{label}</span>
    <span className={`mt-0.5 block text-[16px] font-extrabold text-[#0B1E6B] ${capitalize ? 'capitalize' : ''}`}>{value}</span>
  </div>
);

const ApplicationDetails = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!applicationId) return;
    setLoading(true);
    getApplicationById(applicationId)
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [applicationId]);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading application</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <p className="m-0 text-[15px] font-bold leading-[1.6] text-[#0B1E6B]">Application not found.</p>
        </div>
      </div>
    );
  }

  const { role, user, status, formData, createdAt } = data;
  const talent = user?.talentProfile;
  const job = role?.job;

  const physicalSpecs: { label: string; value: any; capitalize?: boolean }[] = talent ? [
    ...(talent.age ? [{ label: 'Age', value: talent.age }] : []),
    ...(talent.gender ? [{ label: 'Gender', value: talent.gender, capitalize: true }] : []),
    ...(talent.height ? [{ label: 'Height', value: talent.height }] : []),
    ...(talent.weight ? [{ label: 'Weight', value: talent.weight }] : []),
    ...(talent.chest ? [{ label: 'Chest', value: talent.chest }] : []),
    ...(talent.waist ? [{ label: 'Waist', value: talent.waist }] : []),
    ...(talent.shoeSize ? [{ label: 'Shoe Size', value: talent.shoeSize }] : []),
    ...(talent.hairColor ? [{ label: 'Hair', value: talent.hairColor, capitalize: true }] : []),
    ...(talent.eyeColor ? [{ label: 'Eyes', value: talent.eyeColor, capitalize: true }] : []),
    ...(talent.bodyStructure ? [{ label: 'Build', value: talent.bodyStructure, capitalize: true }] : []),
  ] : [];

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[90px] -left-[70px] h-[160px] w-[160px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0 flex-1 basis-[420px]">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-white/40 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Applications
              </button>
              <div className="mt-7 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Application details</div>
              <h1 className="mt-3 flex flex-wrap items-center gap-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white [overflow-wrap:anywhere] sm:text-[56px]">
                {user.firstName} {user.lastName}
                {user.isVerified && <BadgeCheck className="h-9 w-9 shrink-0 text-[#FF4FA3]" strokeWidth={2.2} />}
              </h1>
              {user.username && (
                <Link to={`/talent/${user.username}`} className="mt-3 inline-block text-[15px] font-extrabold text-[#FFD1E8] transition-opacity hover:opacity-80">
                  @{user.username}
                </Link>
              )}
            </div>
            <span
              className={`rounded-full border-2 px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.5px] ${statusPillStyles[status] || statusPillStyles.REJECTED}`}
            >
              {status?.replace(/_/g, ' ')}
            </span>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {/* Main Content Grid */}
          <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-3">

            {/* Left: Talent Profile Card */}
            <div className="space-y-6 lg:col-span-1">

              {/* Talent Card */}
              <div className="overflow-hidden rounded-[28px] border-2 border-[#0B1E6B] bg-white">
                <div className="relative h-56 bg-[#0B1E6B]">
                  <img
                    src={user.image || 'https://via.placeholder.com/400x500?text=No+Photo'}
                    alt={user.firstName}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: '50% 20%' }}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 p-5"
                    style={{ background: 'linear-gradient(180deg, rgba(11,30,107,0) 0%, rgba(11,30,107,0.97) 100%)' }}
                  >
                    <h2 className="m-0 flex flex-wrap items-center gap-2 font-grotesque text-[24px] font-extrabold leading-tight text-white">
                      {user.firstName} {user.lastName}
                      {user.isVerified && <BadgeCheck className="h-5 w-5 shrink-0 text-[#FF4FA3]" strokeWidth={2.4} />}
                    </h2>
                    {user.username && (
                      <Link to={`/talent/${user.username}`} className="mt-1 inline-block text-sm font-extrabold text-[#FFD1E8] transition-opacity hover:opacity-80">
                        @{user.username}
                      </Link>
                    )}
                  </div>
                </div>
                <div className="space-y-5 p-6">
                  {/* Plan */}
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#4A5588]">Subscription</span>
                    {user.subscription?.plan?.slug === 'premium' ? (
                      <span
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold leading-none text-[#0B1E6B]"
                        style={{ background: '#FF4FA3', border: '2px solid #0B1E6B', boxShadow: '-3px 3px 0 #0B1E6B' }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="#0B1E6B" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                        Premium
                      </span>
                    ) : (
                      <span className="rounded-full border-2 border-[#5B6285] bg-[#E7E8EF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#5B6285]">Basic</span>
                    )}
                  </div>

                  {/* Contact */}
                  {(user.email || user.phone || user.whatsappNo) && (
                    <div className="space-y-3 border-t border-[#0B1E6B]/10 pt-5">
                      <span className={sectionLabel}>Contact</span>
                      <div className="space-y-2 text-sm">
                        {user.email && <div className="flex justify-between gap-4"><span className="shrink-0 font-bold text-[#4A5588]">Email</span><span className="break-all text-right font-extrabold text-[#0B1E6B]">{user.email}</span></div>}
                        {user.phone && <div className="flex justify-between gap-4"><span className="shrink-0 font-bold text-[#4A5588]">Phone</span><span className="text-right font-extrabold text-[#0B1E6B]">{user.phone}</span></div>}
                        {user.whatsappNo && <div className="flex justify-between gap-4"><span className="shrink-0 font-bold text-[#4A5588]">WhatsApp</span><span className="text-right font-extrabold text-[#0B1E6B]">{user.whatsappNo}</span></div>}
                      </div>
                    </div>
                  )}

                  {/* Categories */}
                  {talent?.categories?.length > 0 && (
                    <div className="border-t border-[#0B1E6B]/10 pt-5">
                      <span className={sectionLabel}>Categories</span>
                      <div className="flex flex-wrap gap-1.5">
                        {talent.categories.map((tc: any) => (
                          <span key={tc.id} className="rounded-full border border-[#FFD1E8] bg-[#FFEAF4] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#C71E7B]">
                            {tc.category.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {talent?.languages?.length > 0 && (
                    <div className="border-t border-[#0B1E6B]/10 pt-5">
                      <span className={sectionLabel}>Languages</span>
                      <div className="flex flex-wrap gap-1.5">
                        {talent.languages.map((l: any) => (
                          <span key={l.id} className="rounded-full bg-[#0B1E6B] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-white">
                            {l.language.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Physical Specs */}
              {talent && (
                <div className="rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6">
                  <span className={sectionLabel}>Physical Specifications</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {physicalSpecs.map((s) => (
                      <DetailTile key={s.label} label={s.label} value={s.value} capitalize={s.capitalize} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Application Details */}
            <div className="space-y-6 lg:col-span-2">

              {/* Job & Role Info */}
              <div className="rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-7">
                <span className={sectionLabel}>Applied For</span>
                <h3 className="m-0 font-grotesque text-[28px] font-extrabold leading-tight text-[#0B1E6B] [overflow-wrap:anywhere]">{job?.title || 'Untitled Job'}</h3>
                {job?.company?.companyName && (
                  <p className="m-0 mt-1 text-sm font-extrabold text-[#C71E7B]">{job.company.companyName}</p>
                )}

                <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#0B1E6B]/10 pt-5 sm:grid-cols-2">
                  <DetailTile label="Role" value={role?.title || 'N/A'} />
                  <DetailTile label="Applied On" value={new Date(createdAt).toLocaleDateString()} />
                  {job?.category && (
                    <DetailTile label="Category" value={job.category.name} />
                  )}
                  {job?.castingCity && (
                    <DetailTile
                      label="Casting Location"
                      value={`${job.castingCity.name}${job.castingCity.country ? `, ${job.castingCity.country.name}` : ''}`}
                    />
                  )}
                </div>
              </div>

              {/* Career History */}
              {talent?.careerHistory?.length > 0 && (
                <div className="rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-7">
                  <span className={sectionLabel}>Career History</span>
                  <div className="space-y-4">
                    {talent.careerHistory.map((ch: any) => (
                      <div key={ch.id} className="border-l-2 border-[#FF4FA3] pl-4">
                        <p className="m-0 text-[15px] font-extrabold text-[#0B1E6B]">{ch.title}</p>
                        {ch.description && <p className="m-0 mt-0.5 text-sm leading-[1.6] text-[#4A5588]">{ch.description}</p>}
                        {ch.startDate && (
                          <p className="m-0 mt-1 text-xs font-extrabold text-[#C71E7B]">
                            {new Date(ch.startDate).getFullYear()}{ch.endDate ? ` - ${new Date(ch.endDate).getFullYear()}` : ' - Present'}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Courses */}
              {talent?.courses?.length > 0 && (
                <div className="rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-7">
                  <span className={sectionLabel}>Courses & Training</span>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {talent.courses.map((c: any) => (
                      <div key={c.id} className="rounded-2xl bg-[#FFEAF4] px-4 py-3.5">
                        <p className="m-0 text-sm font-extrabold text-[#0B1E6B]">{c.title}</p>
                        {c.institution && <p className="m-0 mt-0.5 text-xs font-bold text-[#4A5588]">{c.institution}</p>}
                        {c.year && <p className="m-0 mt-0.5 text-xs font-extrabold text-[#C71E7B]">{c.year}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Media / Portfolio */}
              {talent?.media?.length > 0 && (
                <div className="rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-7">
                  <span className={sectionLabel}>Portfolio Media</span>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {talent.media.filter((m: any) => m.type === 'IMAGE').slice(0, 6).map((m: any) => (
                      <div key={m.id} className="aspect-square overflow-hidden rounded-2xl border-2 border-[#0B1E6B]/10 bg-[#FFEAF4]">
                        <img src={m.url} alt={m.caption || ''} className="h-full w-full object-cover" />
                      </div>
                    ))}
                    {talent.media.filter((m: any) => m.type === 'VIDEO_LINK').slice(0, 3).map((m: any) => (
                      <div key={m.id} className="flex aspect-video items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[#0B1E6B] px-3 text-center text-xs font-extrabold text-white">
                        <Play className="h-4 w-4 shrink-0 fill-[#FF4FA3] text-[#FF4FA3]" />
                        {m.title || 'Video Link'}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Form Data / Application Answers */}
              {formData && Object.keys(formData).length > 0 && (
                <div className="space-y-5 rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-7">
                  <span className={sectionLabel}>Application Form Data</span>

                  {/* Contact Info */}
                  {formData.phoneNumber && (
                    <div className="flex items-center gap-3 text-sm">
                      <span className="shrink-0 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#4A5588]">Phone</span>
                      <span className="font-extrabold text-[#0B1E6B]">{formData.phoneNumber}</span>
                    </div>
                  )}
                  {formData.whatsappNumber && (
                    <div className="flex items-center gap-3 text-sm">
                      <span className="shrink-0 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#4A5588]">WhatsApp</span>
                      <span className="font-extrabold text-[#0B1E6B]">{formData.whatsappNumber}</span>
                    </div>
                  )}

                  {/* Selected Images */}
                  {formData.selectedImageIds?.length > 0 && (
                    <div>
                      <span className={sectionLabel}>Selected Images</span>
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                        {formData.selectedImageIds.map((id: string) => {
                          const m = talent?.media?.find((x: any) => x.id === id);
                          return (
                            <div key={id} className="aspect-square overflow-hidden rounded-xl border-2 border-[#0B1E6B]/10 bg-[#FFEAF4]">
                              {m?.url ? (
                                <img src={m.url} alt={m.title || ''} className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] font-extrabold uppercase text-[#4A5588]">No img</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Selected Video Links */}
                  {formData.selectedVideoLinkIds?.length > 0 && (
                    <div>
                      <span className={sectionLabel}>Selected Video Links</span>
                      <div className="space-y-1.5">
                        {formData.selectedVideoLinkIds.map((id: string) => {
                          const m = talent?.media?.find((x: any) => x.id === id);
                          return (
                            <div key={id} className={mediaRowClass}>
                              <Play className="h-4 w-4 shrink-0 fill-[#FF4FA3] text-[#FF4FA3]" />
                              <span className="truncate font-bold text-[#0B1E6B]">{m?.title || 'Untitled Video Link'}</span>
                              {m?.videoLink && (
                                <a href={m.videoLink} target="_blank" rel="noopener noreferrer" className="ml-auto shrink-0 text-xs font-extrabold text-[#C71E7B] transition-opacity hover:opacity-70">Open →</a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Acting Video */}
                  {formData.actingVideoMediaId && (
                    <MediaField
                      label="Acting Video"
                      mediaId={formData.actingVideoMediaId}
                      mediaList={talent?.media}
                    />
                  )}

                  {/* Casting Video */}
                  {formData.castingVideoMediaId && (
                    <MediaField
                      label="Casting Video"
                      mediaId={formData.castingVideoMediaId}
                      mediaList={talent?.media}
                    />
                  )}

                  {/* Audio */}
                  {formData.audioMediaId && (
                    <MediaField
                      label="Audio"
                      mediaId={formData.audioMediaId}
                      mediaList={talent?.media}
                    />
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Link
                  to={`/talent/${user.username}`}
                  className="rounded-full border-2 border-[#0B1E6B] bg-white px-7 py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                >
                  View Full Profile
                </Link>
              </div>

            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ApplicationDetails;
