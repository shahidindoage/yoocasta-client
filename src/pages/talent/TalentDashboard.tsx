import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Briefcase, FileText, Mail, Target, CreditCard, Lock, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getMyProfile } from '../../api/profile.api';

const QUICK_ACTIONS = [
  { to: '/dashboard/talent/profile', icon: User, title: 'My Profile', desc: 'View and edit your personal information.', action: 'Edit Profile →' },
  { to: '/browse-jobs', icon: Briefcase, title: 'Browse Jobs', desc: 'Find and apply to job postings.', action: 'Browse Jobs →' },
  { to: '/dashboard/talent/applications', icon: FileText, title: 'Applications', desc: 'Track your job applications and status.', action: 'View Applications →' },
  { to: '/dashboard/talent/my-invitations', icon: Mail, title: 'My Invitations', desc: "View jobs you've been invited to.", action: 'View Invitations →' },
  { to: '/dashboard/talent/matching-jobs', icon: Target, title: 'Matching Jobs', desc: 'Jobs matched to your profile.', action: 'View Matches →' },
  { to: '/dashboard/talent/subscription', icon: CreditCard, title: 'My Subscription', desc: 'View your plan details and usage limits.', action: 'View Plan →' },
];

const cardClass =
  'yc-lift group flex h-full flex-col  border-t-1 border-[#0B1E6B]/15 bg-white p-7 text-left';
const iconBoxClass =
  'flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#FF4FA3]';
const cardTitleClass =
  'mt-[18px] font-grotesque text-[22px] font-extrabold leading-tight text-[#0B1E6B]';
const cardDescClass = 'mt-2 text-[15px] leading-[1.6] text-[#4A5588]';
const cardActionClass =
  'mt-5 block text-sm font-extrabold text-[#C71E7B] transition-transform duration-200 group-hover:translate-x-1';

const TalentDashboard = () => {
  const navigate = useNavigate();
  const { user, updateUser, clearAuth } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProfile()
      .then(res => {
        const data = res.data.data;
        setProfile(data);
        if (data.profileCompleted !== user?.profileCompleted) {
          updateUser({ profileCompleted: data.profileCompleted });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading dashboard</span>
        </div>
      </div>
    );
  }

  const currentPlan = profile?.subscription?.plan?.name || 'Basic';
  const isPremium = currentPlan === 'Premium';

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-10 px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="min-w-0 flex-1 basis-[420px]">
            <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Talent dashboard</div>
            <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
              Welcome back, <span className="text-[#FF4FA3]">{user?.firstName}</span>
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {user?.username && (
                <span className="text-[15px] font-bold text-[#FFD1E8]">@{user.username}</span>
              )}
              <span className="rounded-full bg-[#FF4FA3] px-4 py-[7px] text-[12px] font-extrabold uppercase tracking-[1px] text-[#0B1E6B]">
                {currentPlan} plan
              </span>
            </div>
          </div>

          {profile?.image ? (
            <img
              src={profile.image}
              alt="Profile"
              className="aspect-square w-[150px] flex-none rounded-[28px] border-[6px] border-white bg-[#0B1E6B] object-cover sm:w-[190px]"
              style={{ objectPosition: '50% 20%' }}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex aspect-square w-[150px] flex-none items-center justify-center rounded-[28px] border-[6px] border-white bg-[#FF4FA3] font-grotesque text-[72px] font-extrabold text-[#0B1E6B] sm:w-[190px]">
              {user?.firstName?.charAt(0).toUpperCase() || 'T'}
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {/* Status banners */}
          {(!user?.profileCompleted || !user?.isEmailVerified) && (
            <div className="space-y-5">
              {!user?.profileCompleted && (
                <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-7 py-6">
                  <div className="min-w-0 flex-1 basis-[320px]">
                    <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Profile incomplete</div>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">
                      Complete your profile to appear in search results and be visible to recruiters.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/talent/profile-setup')}
                    className="rounded-full bg-[#FF4FA3] px-[26px] py-3.5 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                  >
                    Complete Profile
                  </button>
                </div>
              )}

              {!user?.isEmailVerified && (
                <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] border-2 border-[#0B1E6B] bg-white px-7 py-6">
                  <div className="min-w-0 flex-1 basis-[320px]">
                    <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Email not verified</div>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">
                      Verify your email to receive notifications and updates.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/verify-email-otp')}
                    className="rounded-full bg-[#0B1E6B] px-[26px] py-3.5 text-[15px] font-extrabold text-white transition hover:opacity-90"
                  >
                    Verify Email
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Subscription banner */}
          <div
            className="relative mt-8 overflow-hidden rounded-[32px] border-2 border-[#0B1E6B] p-7 sm:p-9"
            style={{ background: isPremium ? '#0B1E6B' : '#ffffff', color: isPremium ? '#ffffff' : '#0B1E6B' }}
          >
            <div
              className="pointer-events-none absolute -bottom-[70px] -right-[50px] h-[160px] w-[160px] rounded-full sm:-bottom-[110px] sm:-right-[70px] sm:h-[280px] sm:w-[280px]"
              style={{ background: isPremium ? '#FF4FA3' : '#FFEAF4' }}
            />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="min-w-0 flex-1 basis-[360px]">
                <div
                  className="text-[13px] font-extrabold uppercase tracking-[1.4px]"
                  style={{ color: isPremium ? '#FF4FA3' : '#C71E7B' }}
                >
                  Subscription
                </div>
                <div className="mt-2 font-grotesque text-[32px] font-extrabold leading-none tracking-[-1.5px] sm:text-[40px]">
                  Plan: {currentPlan}
                </div>
                <p
                  className="mt-3 max-w-[560px] text-[15px] leading-[1.6]"
                  style={{ color: isPremium ? 'rgba(255,255,255,0.8)' : '#4A5588' }}
                >
                  {isPremium
                    ? 'Unlimited job applications and priority search placement.'
                    : 'Limited to 1 application per month with standard visibility.'}
                </p>
              </div>

              {isPremium ? (
                <span className="rounded-full border border-white/20 bg-white/20 px-[26px] py-3.5 text-[15px] font-extrabold text-white">
                  Active plan
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/subscription-plans')}
                  className="rounded-full bg-[#FF4FA3] px-[26px] py-3.5 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                >
                  Upgrade Plan
                </button>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="mt-14">
            <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Quick actions</div>
            <h2 className="mt-2.5 font-grotesque text-[32px] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B] sm:text-[40px]">
              What would you like to do?
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((item) => (
              <Link key={item.to} to={item.to} className={cardClass} style={{ boxShadow: 'rgba(11, 30, 107, 0.09) 0px 10px 34px' }}>
                <span className={iconBoxClass}>
                  <item.icon className="h-6 w-6 text-[#0B1E6B]" strokeWidth={2.2} />
                </span>
                <h3 className={cardTitleClass}>{item.title}</h3>
                <p className={cardDescClass}>{item.desc}</p>
                <span className={cardActionClass}>{item.action}</span>
              </Link>
            ))}

            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className={`${cardClass} cursor-pointer`}
              style={{ boxShadow: 'rgba(11, 30, 107, 0.09) 0px 10px 34px' }}
            >
              <span className={iconBoxClass}>
                <Lock className="h-6 w-6 text-[#0B1E6B]" strokeWidth={2.2} />
              </span>
              <span className={cardTitleClass}>Reset Password</span>
              <span className={cardDescClass}>Change your account password.</span>
              <span className={cardActionClass}>Reset →</span>
            </button>

            <button
              type="button"
              onClick={() => { clearAuth(); navigate('/login'); }}
              className={`${cardClass} cursor-pointer`}
              style={{ boxShadow: 'rgba(11, 30, 107, 0.09) 0px 10px 34px' }}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#FFEAF4]">
                <LogOut className="h-6 w-6 text-[#C71E7B]" strokeWidth={2.2} />
              </span>
              <span className={cardTitleClass}>Logout</span>
              <span className={cardDescClass}>Sign out of your account.</span>
              <span className={cardActionClass}>Logout →</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TalentDashboard;
