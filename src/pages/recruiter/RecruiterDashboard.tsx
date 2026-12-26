import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Briefcase, Package, Heart, PlusCircle, Send, Lock, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getRecruiterProfile } from '../../api/recruiter.api';

const cardClass =
  'yc-lift group flex h-full flex-col border-t-1 border-[#0B1E6B]/15 bg-white p-7 text-left';
const iconBoxClass =
  'flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#FF4FA3]';
const cardTitleClass =
  'mt-[18px] font-grotesque text-[22px] font-extrabold leading-tight text-[#0B1E6B]';
const cardDescClass = 'mt-2 text-[15px] leading-[1.6] text-[#4A5588]';
const cardActionClass =
  'mt-5 block text-sm font-extrabold text-[#C71E7B] transition-transform duration-200 group-hover:translate-x-1';

const RecruiterDashboard = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
    getRecruiterProfile()
      .then(res => {
        const data = res.data.data;
        setProfile(data);
        
        // Sync Admin Verification status from DB to Zustand
        if (data.user?.isVerified !== user?.isVerified) {
          updateUser({ isVerified: data.user.isVerified });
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

  // Use Contact Person's first name if available, otherwise fallback to Company Name
  const displayName = profile?.contactPerson?.split(' ')[0] || profile?.companyName?.split(' ')[0] || 'User';

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[90px] -left-[70px] h-[160px] w-[160px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-10 px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="min-w-0 flex-1 basis-[420px]">
            <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Recruiter dashboard</div>
            <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
              Welcome back, <span className="text-[#FF4FA3]">{displayName}</span>
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {profile?.companyName && (
                <span className="text-[15px] font-bold text-[#FFD1E8]">{profile.companyName}</span>
              )}
              <span className="rounded-full bg-[#FF4FA3] px-4 py-[7px] text-[12px] font-extrabold uppercase tracking-[1px] text-[#0B1E6B]">
                {profile?.companyType || 'Recruiter'}
              </span>
            </div>
          </div>

          {profile?.logo ? (
            <img
              src={profile.logo}
              alt="Company Logo"
              className="aspect-square w-[150px] flex-none rounded-[28px] border-[6px] border-white bg-[#0B1E6B] object-cover sm:w-[190px]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex aspect-square w-[150px] flex-none items-center justify-center rounded-[28px] border-[6px] border-white bg-[#FF4FA3] font-grotesque text-[72px] font-extrabold text-[#0B1E6B] sm:w-[190px]">
              {profile?.companyName?.[0] || 'C'}
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {/* Status banners */}
          {(!user?.isEmailVerified || !user?.profileCompleted || (user?.isEmailVerified && user?.profileCompleted && !user?.isVerified)) && (
            <div className="space-y-5">
              {/* Email NOT Verified Banner */}
              {!user?.isEmailVerified && (
                <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] border-2 border-[#0B1E6B] bg-white px-7 py-6">
                  <div className="min-w-0 flex-1 basis-[320px]">
                    <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Email not verified</div>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">
                      Please verify your email address to access all features.
                    </p>
                  </div>
                  <Link
                    to="/verify-email-otp"
                    className="rounded-full bg-[#0B1E6B] px-[26px] py-3.5 text-[15px] font-extrabold text-white transition hover:opacity-90"
                  >
                    Verify Email
                  </Link>
                </div>
              )}

              {/* Profile NOT Completed Banner */}
              {!user?.profileCompleted && (
                <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] border-2 border-[#FF4FA3] bg-[#FFEAF4] px-7 py-6">
                  <div className="min-w-0 flex-1 basis-[320px]">
                    <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Profile not complete</div>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">
                      Complete your company profile to start posting jobs and connecting with talents.
                    </p>
                  </div>
                  <Link
                    to="/dashboard/recruiter/profile-setup"
                    className="rounded-full bg-[#FF4FA3] px-[26px] py-3.5 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                  >
                    Complete Profile
                  </Link>
                </div>
              )}

              {/* Profile NOT Verified by Admin Banner */}
              {user?.isEmailVerified && user?.profileCompleted && !user?.isVerified && (
                <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] border-2 border-[#0B1E6B] bg-white px-7 py-6">
                  <div className="min-w-0 flex-1 basis-[320px]">
                    <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Account under review</div>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#4A5588]">
                      Your account is being reviewed by the admin team. Some features, like posting jobs, will be available once approved.
                    </p>
                  </div>
                  <div className="rounded-full border-2 border-[#0B1E6B] bg-[#FFEAF4] px-[26px] py-3.5 text-[15px] font-extrabold text-[#0B1E6B]">
                    Under Review
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick actions */}
          <div className="mt-14">
            <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Quick actions</div>
            <h2 className="mt-2.5 font-grotesque text-[32px] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B] sm:text-[40px]">
              What would you like to do?
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
            {[
              { to: "/dashboard/recruiter/profile-setup", icon: Building2, title: "Company Profile", desc: "Manage your company information and branding.", action: "Edit Profile →" },
              { to: "/dashboard/recruiter/jobs", icon: Briefcase, title: "Manage Jobs", desc: "View and manage your job postings.", action: "View Jobs →" },
              { to: "/dashboard/recruiter/cast-bags", icon: Package, title: "Cast Bag", desc: "Create and share talent collections.", action: "Manage Bags →" },
              { to: "/dashboard/recruiter/favourites", icon: Heart, title: "Favourite List", desc: "Access your saved talent profiles.", action: "View Favourites →" },
              { to: "/dashboard/recruiter/post-job", icon: PlusCircle, title: "Post a New Job", desc: "Create a new casting call or job posting.", action: "Post Now →" },
              { to: "/dashboard/recruiter/sent-invitations", icon: Send, title: "Sent Invitations", desc: "Track invitations sent to talents.", action: "View Invitations →" },
            ].map((item) => (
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
              onClick={() => { useAuthStore.getState().clearAuth(); navigate('/login'); }}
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

export default RecruiterDashboard;
