import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { getPlans } from '../api/plans.api';
import { getMyProfile } from '../api/profile.api';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

interface Plan {
  id: string;
  name: string;
  slug: string;
  price: number;
  maxPhotos: number;
  maxVideos: number;
  maxAudios: number;
  maxJobsPerMonth: number;
}

interface CmsContent {
  metaTitle?: string;
  metaDescription?: string;
  pageHeading?: string;
  subHeading?: string;
}

const DEFAULT_HEADING = 'Apply to unlimited jobs.';
const DEFAULT_SUB_HEADING = 'Pick the plan that fits where you are in your career.';

function FeatureRow({ label, dark }: { label: string; dark?: boolean }) {
  return (
    <div
      className="flex items-center gap-3 py-3 text-[15px]"
      style={{ borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.2)' : 'rgba(11,30,107,0.13)'}` }}
    >
      <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#FF4FA3]">
        <Check className="h-3.5 w-3.5 text-[#0B1E6B]" strokeWidth={2.5} />
      </span>
      {label}
    </div>
  );
}

export default function SubscriptionPlans() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [userPlanSlug, setUserPlanSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [cms, setCms] = useState<CmsContent>({});

  useEffect(() => {
    api.get('/cms/subscription-plans')
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          const d = res.data.data;
          setCms(d);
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
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    Promise.all([
      getPlans(),
      isAuthenticated ? getMyProfile().catch(() => null) : Promise.resolve(null),
    ]).then(([plansRes, profileRes]) => {
      setPlans(plansRes.data.data || []);
      const slug = profileRes?.data?.data?.subscription?.plan?.slug || null;
      setUserPlanSlug(slug);
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white font-jakarta">
        <div className="animate-pulse text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0B1E6B]/40">
          Loading plans...
        </div>
      </div>
    );
  }

  const basic = plans.find((p) => p.slug === 'basic');
  const premium = plans.find((p) => p.slug === 'premium');

  const basicFeatures = [
    `${basic?.maxPhotos ?? 8} photos upload`,
    `${basic?.maxVideos ?? 3} videos upload`,
    `${basic?.maxAudios ?? 1} audio upload`,
    `${(basic?.maxJobsPerMonth ?? 1) >= 999 ? 'Unlimited' : basic?.maxJobsPerMonth ?? 1} job per month`,
    'Position in talent database: last',
    'Profile views',
    'Job notifications',
    'Payment release from production',
    'Casting updates',
  ];

  const premiumFeatures = [
    `${premium?.maxPhotos ?? 30} photos upload`,
    `${premium?.maxVideos ?? 30} videos upload`,
    `${premium?.maxAudios ?? 30} audios upload`,
    'Unlimited job apply',
    'Position in talent database: middle',
    'Profile views',
    'Job notifications',
    'Payment release from production',
    'Casting updates',
  ];

  const isTalent = isAuthenticated && user?.role === 'TALENT';
  const effectivePlanSlug = userPlanSlug || (isTalent ? 'basic' : null);

  return (
    <div className="bg-white font-jakarta">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-20 pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Membership plans</div>
          <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {cms.pageHeading || DEFAULT_HEADING}
          </h1>
          <p className="mt-4 max-w-[620px] text-[18px] leading-[1.6] text-white">
            {cms.subHeading || DEFAULT_SUB_HEADING}
          </p>
        </div>
      </section>

      {/* Plans */}
      <section>
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-center gap-8 px-[clamp(20px,5.5vw,80px)] pb-10 pt-[72px]">
          {/* Basic */}
          <div className="relative flex max-w-[560px] flex-1 basis-[420px] flex-col rounded-[36px] border-2 border-[#0B1E6B] bg-white p-7 text-[#0B1E6B] sm:p-10">
            <div className="text-[14px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Basic</div>
            <div className="mt-2.5 font-grotesque text-[56px] font-extrabold leading-none sm:text-[72px]">Free</div>
            <div className="mt-[22px]">
              {basicFeatures.map((f) => (
                <FeatureRow key={f} label={f} />
              ))}
            </div>

            {isTalent && effectivePlanSlug === 'basic' ? (
              <div className="mt-[26px] block rounded-full bg-[#0B1E6B]/10 p-4 text-center font-extrabold text-[#0B1E6B]/50">
                Activated
              </div>
            ) : isTalent && effectivePlanSlug === 'premium' ? null : (
              <button
                type="button"
                onClick={() => navigate('/signup/talent')}
                className="mt-[26px] block w-full rounded-full bg-[#0B1E6B] p-4 text-center font-extrabold text-white transition hover:opacity-90"
              >
                Start free
              </button>
            )}
          </div>

          {/* Premium */}
          <div className="relative flex max-w-[560px] flex-1 basis-[420px] flex-col rounded-[36px] border-2 border-[#0B1E6B] bg-[#0B1E6B] p-7 text-white sm:p-10">
            <span className="absolute -top-4 right-7 rounded-full bg-[#FF4FA3] px-[18px] py-2 text-[12px] font-extrabold text-[#0B1E6B]">
              Most popular
            </span>
            <div className="text-[14px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Premium</div>
            <div className="mt-2.5 font-grotesque text-[48px] font-extrabold leading-none sm:text-[72px]">
              AED {premium?.price ?? 20}
              <span className="text-[22px]">/month</span>
            </div>
            <div className="mt-[22px]">
              {premiumFeatures.map((f) => (
                <FeatureRow key={f} label={f} dark />
              ))}
            </div>

            {isTalent && effectivePlanSlug === 'premium' ? (
              <div className="mt-[26px] block rounded-full border border-white/20 bg-white/20 p-4 text-center font-extrabold text-white">
                Activated
              </div>
            ) : (
              <button
                type="button"
                onClick={() => (isAuthenticated ? alert('Payment integration coming soon.') : navigate('/login'))}
                className="mt-[26px] block w-full rounded-full bg-[#FF4FA3] p-4 text-center font-extrabold text-[#0B1E6B] transition hover:brightness-95"
              >
                {isAuthenticated ? 'Upgrade' : 'Buy Premium'}
              </button>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24">
          <div className="rounded-[24px] bg-[#FFEAF4] px-[30px] py-6 text-[14px] leading-[1.7] text-[#4A5588]">
            Payment release from production is subject to the production's terms. The cardholder must keep a copy of
            transaction records and merchant policies. Users are responsible for keeping their account confidential.
          </div>
          <div className="mt-8 text-center">
            <Link
              to="/browse-jobs"
              className="inline-block rounded-full border-2 border-[#0B1E6B] px-8 py-[15px] font-extrabold text-[#0B1E6B] transition hover:bg-[#FFEAF4]"
            >
              View castings &amp; jobs →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
