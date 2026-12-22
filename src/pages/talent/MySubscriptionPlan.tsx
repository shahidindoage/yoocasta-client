import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyProfile } from '../../api/profile.api';
import { getMyApplications } from '../../api/application.api';

const MySubscriptionPlan = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [appsThisMonth, setAppsThisMonth] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMyProfile(), getMyApplications()]).then(([profileRes, appsRes]) => {
      const data = profileRes.data.data;
      setProfile(data);
      const apps = appsRes.data.data || [];
      const now = new Date();
      const monthCount = apps.filter((a: any) => {
        const d = new Date(a.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length;
      setAppsThisMonth(monthCount);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading subscription</span>
        </div>
      </div>
    );
  }

  const plan = profile?.subscription?.plan;
  const media = profile?.talentProfile?.media || [];
  const planName = plan?.name || 'Basic';
  const isPremium = plan?.slug === 'premium' || plan?.maxJobsPerMonth >= 999;
  const expiresAt = profile?.subscription?.expiresAt;

  const currentImages = media.filter((m: any) => m.type === 'IMAGE').length;
  const currentVideos = media.filter((m: any) => m.type === 'ACTING_VIDEO' || m.type === 'VIDEO').length;
  const currentAudios = media.filter((m: any) => m.type === 'AUDIO').length;

  const limits = {
    maxPhotos: plan?.maxPhotos ?? 8,
    maxVideos: plan?.maxVideos ?? 3,
    maxAudios: plan?.maxAudios ?? 1,
    maxJobsPerMonth: plan?.maxJobsPerMonth ?? 1,
  };

  const formatDate = (d: string) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[120px] pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">My subscription</div>
          <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            My Subscription Plan
          </h1>
          <p className="mt-4 max-w-[620px] text-[17px] leading-[1.6] text-white">
            View your current plan details and usage limits.
          </p>
          <span className="mt-6 inline-block rounded-full bg-[#FF4FA3] px-4 py-[7px] text-[12px] font-extrabold uppercase tracking-[1px] text-[#0B1E6B]">
            {planName} plan
          </span>
        </div>
      </section>

      <section className="relative z-10">
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24" style={{ marginTop: '-64px' }}>
          {/* Plan Info Card (overlaps the hero) */}
          <div
            className="relative overflow-hidden rounded-[36px] border-2 border-[#0B1E6B] p-7 sm:p-10"
            style={{ background: isPremium ? '#0B1E6B' : '#ffffff', color: isPremium ? '#ffffff' : '#0B1E6B' }}
          >
            <div
              className="pointer-events-none absolute -bottom-[70px] -right-[50px] h-[160px] w-[160px] rounded-full sm:-bottom-[110px] sm:-right-[70px] sm:h-[280px] sm:w-[280px]"
              style={{ background: isPremium ? '#FF4FA3' : '#FFEAF4' }}
            />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="min-w-0">
                <div
                  className="text-[13px] font-extrabold uppercase tracking-[1.4px]"
                  style={{ color: isPremium ? '#FF4FA3' : '#C71E7B' }}
                >
                  Current Plan
                </div>
                <div className="mt-2.5 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] sm:text-[56px]">
                  {planName}
                </div>
                {expiresAt && (
                  <p
                    className="mt-3 text-[15px] font-semibold"
                    style={{ color: isPremium ? 'rgba(255,255,255,0.8)' : '#4A5588' }}
                  >
                    Expires on {formatDate(expiresAt)}
                  </p>
                )}
              </div>

              {isPremium ? (
                <span className="rounded-full bg-[#FF4FA3] px-[22px] py-3 text-sm font-extrabold uppercase tracking-[1px] text-[#0B1E6B]">
                  Active
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/subscription-plans')}
                  className="whitespace-nowrap rounded-full bg-[#FF4FA3] px-[26px] py-3.5 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                >
                  Upgrade Plan
                </button>
              )}
            </div>
          </div>

          {/* Usage Limits */}
          <div className="mt-9 rounded-[32px] border-2 border-[#0B1E6B] bg-white p-7 sm:p-[30px]">
            <h2 className="m-0 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Usage Limits</h2>
            <div className="mt-6 space-y-6">
              <UsageBar label="Images" current={currentImages} max={limits.maxPhotos} unit="images" />
              <UsageBar label="Acting Videos" current={currentVideos} max={limits.maxVideos} unit="videos" />
              <UsageBar label="Audio Files" current={currentAudios} max={limits.maxAudios} unit="files" />
              <UsageBar label="Monthly Job Applications" current={appsThisMonth} max={limits.maxJobsPerMonth} unit="applications" />
            </div>
          </div>

          {/* Upgrade Card for Basic */}
          {!isPremium && (
            <div className="relative mt-9 flex flex-wrap items-center justify-between gap-7 overflow-hidden rounded-[32px] bg-[#FF4FA3] px-6 py-12 sm:px-10 lg:rounded-[40px] lg:px-16 lg:py-14">
              <div className="pointer-events-none absolute -bottom-[70px] -right-[50px] h-[160px] w-[160px] rounded-full bg-[#0B1E6B] sm:-bottom-[110px] sm:-right-[70px] sm:h-[320px] sm:w-[320px]" />
              <div className="relative max-w-[560px]">
                <h2 className="m-0 font-grotesque text-[36px] font-extrabold leading-none tracking-[-2px] text-[#0B1E6B] sm:text-[48px]">
                  Unlock Premium
                </h2>
                <p className="mt-3 text-[15px] font-medium leading-[1.6] text-[#0B1E6B]/80">
                  Get unlimited job applications, more media storage, priority search placement, and more.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/subscription-plans')}
                className="relative whitespace-nowrap rounded-full bg-white px-[30px] py-4 text-[15px] font-extrabold text-[#0B1E6B] transition hover:bg-[#FFEAF4]"
              >
                Upgrade to Premium
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const UsageBar = ({ label, current, max, unit }: { label: string; current: number; max: number; unit: string }) => {
  const unlimited = max === 999;
  const displayMax = unlimited ? '∞' : max;
  const pct = unlimited ? 0 : Math.min((current / max) * 100, 100);
  const isOver = !unlimited && current >= max;

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-[15px] font-extrabold text-[#0B1E6B]">{label}</span>
        <span className="text-sm font-extrabold" style={{ color: isOver ? '#C71E7B' : '#4A5588' }}>
          {current} / {displayMax} {unit}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[#FFEAF4]">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${pct}%`, background: isOver ? '#C71E7B' : '#FF4FA3' }}
        />
      </div>
      {isOver && (
        <p className="mt-1.5 text-[13px] font-bold text-[#C71E7B]">Limit reached</p>
      )}
    </div>
  );
};

export default MySubscriptionPlan;
