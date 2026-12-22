import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getMyProfile } from '../../api/profile.api';

const detailTile = 'rounded-2xl bg-[#FFEAF4] px-4 py-3.5';
const tileLabel = 'text-[12px] font-bold text-[#4A5588]';
const tileValue = 'mt-[3px] text-[16px] font-extrabold text-[#0B1E6B] [overflow-wrap:anywhere]';
const sectionHeading = 'm-0 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]';

const ViewProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProfile()
      .then(res => setProfile(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading profile</span>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <div className="font-grotesque text-[28px] font-extrabold leading-tight text-[#0B1E6B]">Profile not found</div>
        </div>
      </div>
    );
  }

  const tp = profile.talentProfile;
  const fullName = [profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(' ');

  const personalTiles = [
    { label: 'Gender', value: tp?.gender },
    { label: 'Date of Birth', value: tp?.dob ? new Date(tp.dob).toLocaleDateString() : '' },
    { label: 'Age', value: tp?.age },
    { label: 'Nationality', value: profile.nationality?.name },
    { label: 'Ethnicity', value: tp?.ethnicity?.name },
    { label: 'City', value: tp?.city?.name },
    { label: 'Languages', value: tp?.languages?.map((l: any) => l.language.name).join(', ') },
    { label: 'Dialects', value: tp?.dialects?.map((d: any) => d.dialect.name).join(', ') },
  ];

  const physicalTiles = [
    { label: 'Height', value: tp?.height ? `${tp.height} cm` : '' },
    { label: 'Weight', value: tp?.weight ? `${tp.weight} kg` : '' },
    { label: 'Shoe Size', value: tp?.shoeSize },
    { label: 'Hair Color', value: tp?.hairColor },
    { label: 'Hair Type', value: tp?.hairType },
    { label: 'Hair Length', value: tp?.hairLength },
    { label: 'Eye Color', value: tp?.eyeColor },
    { label: 'Chest', value: tp?.chest ? `${tp.chest} cm` : '' },
    { label: 'Waist', value: tp?.waist ? `${tp.waist} cm` : '' },
    { label: 'Body Type', value: tp?.bodyStructure },
  ];

  const contacts = [
    { label: 'Email', value: profile.email },
    ...(profile.phone ? [{ label: 'Phone', value: profile.phone }] : []),
    ...(profile.whatsappNo ? [{ label: 'WhatsApp', value: profile.whatsappNo }] : []),
  ];

  const missingFields = [
    ...(!tp?.gender ? ['Gender'] : []),
    ...(!tp?.dob ? ['Date of Birth'] : []),
    ...(!tp?.height ? ['Height'] : []),
    ...(!tp?.bioDescription ? ['Bio'] : []),
    ...(!tp?.categories || tp.categories.length === 0 ? ['Categories'] : []),
    ...(!profile.image ? ['Profile Photo'] : []),
  ];

  const socialLinks = [
    ...(tp?.facebook ? [{ label: 'Facebook', href: tp.facebook }] : []),
    ...(tp?.twitter ? [{ label: 'Twitter', href: tp.twitter }] : []),
    ...(tp?.linkedin ? [{ label: 'LinkedIn', href: tp.linkedin }] : []),
  ];

  const portfolioImages = tp?.media?.slice(0, 6).filter((m: any) => m.type === 'IMAGE') || [];

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">My profile</div>
          <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {fullName}
          </h1>
          <p className="mt-4 max-w-[620px] text-[17px] leading-[1.6] text-white">
            View your profile details.{' '}
            {profile.username && <span className="font-bold text-[#FFD1E8]">@{profile.username}</span>}
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => navigate('/dashboard/talent/profile-setup')}
              className="rounded-full bg-[#FF4FA3] px-[30px] py-4 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
            >
              Edit Profile
            </button>
            <button
              type="button"
              onClick={() => navigate(`/talent/${profile.username}`)}
              className="rounded-full border-2 border-white/40 px-[30px] py-4 text-[15px] font-extrabold text-white transition hover:bg-white/10"
            >
              View Public Profile
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {/* Missing fields warning */}
          {!profile.profileCompleted && (
            <div className="rounded-[28px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-7 py-6">
              <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Profile incomplete</div>
              <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">
                Add the missing details below so recruiters can find you.
              </p>
              {missingFields.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {missingFields.map((field) => (
                    <span
                      key={field}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#0B1E6B]"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#FF4FA3]" />
                      {field}
                    </span>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => navigate('/dashboard/talent/profile-setup')}
                className="mt-5 rounded-full bg-[#FF4FA3] px-[26px] py-3.5 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
              >
                Complete Profile →
              </button>
            </div>
          )}

          {/* Photo + contact, and details */}
          <div className={`${!profile.profileCompleted ? 'mt-9 ' : ''}flex flex-wrap items-stretch gap-7`}>
            {/* Photo card */}
            <div className="flex min-w-[280px] flex-[0_1_380px] flex-col gap-4 rounded-[32px] border-2 border-[#0B1E6B] bg-white p-[18px] shadow-[0_14px_40px_rgba(11,30,107,0.12)]">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[24px] border-[5px] border-[#FF4FA3] bg-[#0B1E6B]">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt="Profile"
                    className="absolute inset-0 block h-full w-full object-cover"
                    style={{ objectPosition: '50% 20%' }}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center font-grotesque text-[110px] font-extrabold text-white/70">
                    {profile.firstName?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <div className="rounded-[20px] bg-[#FFEAF4] px-[18px] py-4">
                <div className="text-[11px] font-extrabold uppercase tracking-[1px] text-[#C71E7B]">Contact details</div>
                <div className="mt-1">
                  {contacts.map((c) => (
                    <div key={c.label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-[#0B1E6B]/15 py-2.5 last:border-b-0 last:pb-0">
                      <span className="shrink-0 text-[12px] font-bold text-[#4A5588]">{c.label}</span>
                      <span className="text-[14px] font-extrabold text-[#0B1E6B] [overflow-wrap:anywhere]">{c.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Details card */}
            <div className="min-w-0 flex-[1_1_600px] rounded-[32px] border-2 border-[#0B1E6B] bg-white px-[30px] py-7">
              <h2 className={sectionHeading}>Basic Info</h2>
              <div className="mt-4 grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                {personalTiles.map((tile) => (
                  <div key={tile.label} className={detailTile}>
                    <div className={tileLabel}>{tile.label}</div>
                    <div className={tileValue}>{tile.value || '—'}</div>
                  </div>
                ))}
                <div className={`${detailTile} col-span-full`}>
                  <div className={tileLabel}>Location</div>
                  <div className={tileValue}>
                    {tp?.city?.country?.name || '—'} | {tp?.address || '—'}
                  </div>
                </div>
              </div>

              <div className="mt-[26px] border-t-2 border-[#0B1E6B]/15 pt-[26px]">
                <h2 className={sectionHeading}>Physical Details</h2>
                <div className="mt-4 grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))' }}>
                  {physicalTiles.map((tile) => (
                    <div key={tile.label} className={detailTile}>
                      <div className={tileLabel}>{tile.label}</div>
                      <div className={tileValue}>{tile.value || '—'}</div>
                    </div>
                  ))}
                  <div className={`${detailTile} col-span-full`}>
                    <div className={tileLabel}>Tattoos</div>
                    <div className={tileValue}>{tp?.tattoo || '—'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Categories & Skills */}
          <div className="mt-9 rounded-[32px] bg-[#FFEAF4] px-[30px] py-[30px] sm:px-[34px]">
            <h2 className={sectionHeading}>Categories &amp; Skills</h2>
            {tp?.categories?.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {tp.categories.map((c: any, i: number) => (
                  <span
                    key={c.category.id}
                    className={`rounded-full border-2 px-[18px] py-[9px] text-[14px] font-bold ${
                      i === 0 ? 'border-[#FF4FA3] bg-[#FF4FA3] text-[#0B1E6B]' : 'border-[#0B1E6B] bg-white text-[#0B1E6B]'
                    }`}
                  >
                    {c.category.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-[15px] italic text-[#4A5588]">No categories yet.</p>
            )}

            {tp?.attributes?.length > 0 && (
              <div className="mt-6 rounded-[20px] bg-white px-[22px] py-5">
                <div className="text-[11px] font-extrabold uppercase tracking-[1px] text-[#C71E7B]">Attributes</div>
                <div className="mt-2">
                  {tp.attributes.map((attr: any) => (
                    <div key={attr.id} className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-[#0B1E6B]/15 py-2.5 last:border-b-0 last:pb-0">
                      <span className="text-[12px] font-bold capitalize text-[#4A5588]">{attr.key.replace(/_/g, ' ')}</span>
                      <span className="text-[14px] font-extrabold text-[#0B1E6B]">{attr.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bio */}
          <div className="mt-9 rounded-[32px] border-2 border-[#0B1E6B] bg-white p-[30px]">
            <h2 className={sectionHeading}>Bio</h2>
            <div className="mt-5 grid grid-cols-1 gap-[18px] md:grid-cols-2">
              <div className="rounded-[20px] bg-[#FFEAF4] px-5 py-[18px]">
                <div className="text-[11px] font-extrabold uppercase tracking-[1px] text-[#C71E7B]">About Me</div>
                <p className="mt-2 min-h-[100px] whitespace-pre-line text-[15px] font-medium leading-[1.7] text-[#0B1E6B]">
                  {tp?.bioDescription || '—'}
                </p>
              </div>
              <div className="rounded-[20px] bg-[#FFEAF4] px-5 py-[18px]">
                <div className="text-[11px] font-extrabold uppercase tracking-[1px] text-[#C71E7B]">Skills</div>
                <p className="mt-2 min-h-[100px] whitespace-pre-line text-[15px] font-medium leading-[1.7] text-[#0B1E6B]">
                  {tp?.skillDescription || '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Social Links */}
          {socialLinks.length > 0 && (
            <div className="mt-9">
              <h2 className={sectionHeading}>Social Links</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                  >
                    {link.label}
                    <ArrowUpRight className="h-4 w-4 text-[#C71E7B]" strokeWidth={2.4} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Portfolio */}
          {tp?.media?.length > 0 && (
            <div className="mt-9 rounded-[32px] border-2 border-[#0B1E6B] bg-white p-[30px]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0 font-grotesque text-[26px] font-extrabold leading-tight text-[#0B1E6B]">Portfolio</h2>
                <span className="rounded-full bg-[#FFEAF4] px-4 py-[7px] text-[12px] font-extrabold text-[#C71E7B]">
                  {portfolioImages.length} {portfolioImages.length === 1 ? 'photo' : 'photos'}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-[18px] sm:grid-cols-3 lg:grid-cols-6">
                {portfolioImages.map((m: any) => (
                  <div
                    key={m.id}
                    className="group relative aspect-square overflow-hidden rounded-[22px] bg-[#FFEAF4] transition-[transform,box-shadow] duration-200 hover:-translate-y-1.5 hover:shadow-[0_16px_30px_rgba(11,30,107,0.3)]"
                  >
                    <img
                      src={m.url}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ViewProfile;
