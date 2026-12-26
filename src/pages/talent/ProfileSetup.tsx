import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProfileOptions, updateBasicInfo, updatePhysicalAttributes, updateCategoriesSkills, updateBioDescription, uploadProfilePhoto, getMyProfile } from '../../api/profile.api';
import { useAuthStore } from '../../store/authStore';
import Step1BasicInfo from './profile-steps/Step1BasicInfo';
import Step2Physical from './profile-steps/Step2Physical';
import Step3Categories from './profile-steps/Step3Categories';
import Step4Bio from './profile-steps/Step4Bio';
import Step5Photo from './profile-steps/Step5Photo';

export interface FormOptions {
  nationalities: any[];
  countries: any[];
  cities: any[];
  categories: any[];
  languages: any[];
  dialects: any[];
  ethnicities: any[];
}

const ProfileSetup = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState(1);
  const [options, setOptions] = useState<FormOptions | null>(null);
  const [existingProfile, setExistingProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isFirstTime = !user?.profileCompleted;

  useEffect(() => {
    Promise.all([getProfileOptions(), getMyProfile()])
      .then(([optRes, profileRes]) => {
        setOptions(optRes.data.data);
        setExistingProfile(profileRes.data.data);
      })
      .catch((err) => {
        setError('Failed to load profile data.');
      });
  }, []);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const reloadProfile = async () => {
    const profileRes = await getMyProfile();
    setExistingProfile(profileRes.data.data);
  };

  const handleStep1 = async (data: any) => {
    try {
      setLoading(true); setError('');
      await updateBasicInfo(data);
      await reloadProfile();
      showSuccess('Saved successfully.');
      if (isFirstTime) setActiveTab(2);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setLoading(false); }
  };

  const handleStep2 = async (data: any) => {
    try {
      setLoading(true); setError('');
      await updateCategoriesSkills(data);
      await reloadProfile();
      showSuccess('Saved successfully.');
      if (isFirstTime) setActiveTab(3);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setLoading(false); }
  };

  const handleStep3 = async (data: any) => {
    try {
      setLoading(true); setError('');
      const { attributes, categoryIds, ...physical } = data || {};
      await updatePhysicalAttributes(physical);
      if (categoryIds && Array.isArray(attributes)) {
        await updateCategoriesSkills({ categoryIds, attributes });
      }
      await reloadProfile();
      showSuccess('Saved successfully.');
      if (isFirstTime) setActiveTab(4);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setLoading(false); }
  };

  const handleStep4 = async (data: any) => {
    try {
      setLoading(true); setError('');
      await updateBioDescription(data);
      await reloadProfile();
      showSuccess('Saved successfully.');
      if (isFirstTime) setActiveTab(5);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setLoading(false); }
  };

  const handleStep5 = async (file: File) => {
    try {
      setLoading(true); setError('');
      await uploadProfilePhoto(file);
      updateUser({ profileCompleted: true });
      showSuccess('Photo saved successfully.');
      const profileRes = await getMyProfile();
      setExistingProfile(profileRes.data.data);
      if (isFirstTime) navigate('/dashboard/talent');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload photo');
    } finally { setLoading(false); }
  };

  if (!options || !existingProfile) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading profile</span>
        </div>
      </div>
    );
  }

  const TABS = [
    { id: 1, label: 'Basic Info' },
    { id: 2, label: 'Category' },
    { id: 3, label: 'Details' },
    { id: 4, label: 'Bio and social' },
    { id: 5, label: 'Media' },
  ];

  const currentTab = TABS.find(t => t.id === activeTab);

  return (
    <div className="w-full min-h-screen overflow-x-clip bg-white font-jakarta text-[#0B1E6B]">
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="absolute -right-[50px] -top-[80px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[100px] sm:-top-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-9 px-4 pb-14 pt-12 text-white sm:px-8 lg:px-20">
          <div>
            <p className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">
              {isFirstTime ? 'Complete your profile' : 'Edit your profile'} · step {activeTab} of {TABS.length}
            </p>
            <div className="mt-1.5 flex items-baseline gap-4 sm:gap-[18px]">
              <span className="font-grotesque text-[72px] font-extrabold leading-[0.9] text-[#FF4FA3] sm:text-[96px] lg:text-[120px]">
                {String(activeTab).padStart(2, '0')}
              </span>
              <h1 className="font-grotesque text-[34px] font-extrabold tracking-[-1.5px] text-white sm:text-[44px] lg:text-[56px]">
                {currentTab?.label || 'Profile'}
              </h1>
            </div>
          </div>

          <div className="scrollbar-none flex w-full max-w-[640px] items-start overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
            {TABS.map((tab, idx) => {
              const isActive = activeTab === tab.id;
              const isCompleted = activeTab > tab.id;
              const isDisabled = isFirstTime && tab.id !== activeTab;

              return (
                <div key={tab.id} className={`flex items-start ${TABS.length <= 5 ? 'flex-1 last:flex-none' : ''}`}>
                  <div className="flex flex-none flex-col items-center gap-2">
                    <button
                      type="button"
                      disabled={isDisabled}
                      onClick={() => !isFirstTime && setActiveTab(tab.id)}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-extrabold transition-colors ${
                        isActive
                          ? 'border-[#FF4FA3] bg-[#FF4FA3] text-[#0B1E6B]'
                          : isCompleted
                            ? 'border-[#FF4FA3] bg-[#FF4FA3] text-[#0B1E6B]'
                            : 'border-white/50 bg-transparent text-white'
                      } ${isDisabled ? 'cursor-default' : 'hover:border-[#FF4FA3]'}`}
                    >
                      {isCompleted ? '✓' : tab.id}
                    </button>
                    <span className="whitespace-nowrap text-[13px] font-bold text-white">{tab.label}</span>
                  </div>
                  {idx < TABS.length - 1 && <span className={`mx-2 mt-[21px] h-[3px] min-w-4 flex-1 ${tab.id < activeTab ? 'bg-[#FF4FA3]' : 'bg-white/35'}`} />}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-12 sm:px-8 lg:px-20">
          {(error || successMsg) && (
            <div className="mb-6 space-y-2">
              {error && (
                <div className="rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">
                  {error}
                </div>
              )}
              {successMsg && (
                <div className="rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">
                  {successMsg}
                </div>
              )}
            </div>
          )}

          <div>
            {activeTab === 1 && (
              <Step1BasicInfo
                options={options}
                onSubmit={handleStep1}
                loading={loading}
                existingProfile={existingProfile}
                isFirstTime={isFirstTime}
              />
            )}
            {activeTab === 2 && (
              <Step3Categories
                options={options}
                onSubmit={handleStep2}
                onBack={() => setActiveTab(1)}
                loading={loading}
                existingProfile={existingProfile}
                isFirstTime={isFirstTime}
              />
            )}
            {activeTab === 3 && (
              <Step2Physical
                options={options}
                onSubmit={handleStep3}
                onBack={() => setActiveTab(2)}
                loading={loading}
                existingProfile={existingProfile}
                isFirstTime={isFirstTime}
              />
            )}
            {activeTab === 4 && (
              <Step4Bio
                onSubmit={handleStep4}
                onBack={() => setActiveTab(3)}
                loading={loading}
                existingProfile={existingProfile}
                isFirstTime={isFirstTime}
              />
            )}
            {activeTab === 5 && (
              <Step5Photo
                onSubmit={handleStep5}
                onBack={() => setActiveTab(4)}
                loading={loading}
                existingProfile={existingProfile}
                isFirstTime={isFirstTime}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProfileSetup;