import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import RecruiterGuard from '../../../auth/RecruiterGuard';
import { getJobOptions, createJob, addRole } from '../../../api/job.api';
import { ArrowLeft } from 'lucide-react';
import JobInformationStep from './JobInformationStep';
import RolesStep from './RolesStep';

export default function PostJob() {
 const navigate = useNavigate();
 const [step, setStep] = useState(1);
 const [options, setOptions] = useState<any>(null);
 const [loading, setLoading] = useState(true);
 const [submitting, setSubmitting] = useState(false);
 const [error, setError] = useState('');

  const [jobData, setJobData] = useState({
   castingService: 'portal',
   title: '',
   subTitle: '',
   description: '',
   usage: '',
   categoryId: '',
   projectTypeId: '',
   paymentInfo: '',
   castingCityId: '',
   castingCountryId: '',
   castingDates: [] as string[],
   lastDateToApply: '',
   shootingCityId: '',
   shootingCountryId: '',
   shootingDates: [] as string[],
   image: '',
  });

 const [rolesData, setRolesData] = useState<any[]>([]);

 useEffect(() => {
  getJobOptions()
   .then((res) => {
    setOptions(res.data.data);
    setLoading(false);
   })
   .catch(() => {
    setError('Failed to load form options');
    setLoading(false);
   });
 }, []);

 const handleNext = () => {
  if (jobData.castingService === 'manual') return;
  if (!jobData.title || !jobData.categoryId || !jobData.paymentInfo) {
   setError('Please fill in all required job fields.');
   return;
  }
  setError('');
  setStep(2);
 };

 const handleBack = () => setStep(1);

 const handleSubmit = async () => {
  try {
   setSubmitting(true);
   setError('');

   const res = await createJob({
    ...jobData,
    castingDates: jobData.castingDates.length > 0 ? jobData.castingDates : null,
    shootingDates: jobData.shootingDates.length > 0 ? jobData.shootingDates : null,
   });
   const newJobId = res.data.data.id;

   for (const role of rolesData) {
    await addRole(newJobId, {
     ...role,
     languageIds: role.languageIds.length > 0 ? role.languageIds : null,
     dialectIds: role.dialectIds.length > 0 ? role.dialectIds : null,
     experience: role.experience.length > 0 ? role.experience : null,
    });
   }

   navigate('/dashboard/recruiter');
  } catch (err: any) {
   setError(err.response?.data?.message || 'Failed to post job');
   setSubmitting(false);
  }
 };

 if (loading) {
  return (
   <div className="flex min-h-screen items-center justify-center bg-white font-jakarta">
    <div className="flex flex-col items-center gap-5">
     <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
     <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading form</span>
    </div>
   </div>
  );
 }

 return (
  <RecruiterGuard>
   <div className="min-h-screen bg-white font-jakarta text-[#0B1E6B]">
    <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
     <div className="pointer-events-none absolute -right-[70px] -top-[110px] h-[240px] w-[240px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
     <div className="pointer-events-none absolute -bottom-[140px] -left-[100px] h-[220px] w-[220px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
     <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-start justify-between gap-8 px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
      <div className="min-w-0 flex-1 basis-[420px]">
       <Link to="/dashboard/recruiter/jobs" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white/80 transition-colors hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Manage Jobs
       </Link>
       <div className="mt-3 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Recruiter</div>
       <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
        Post <span className="text-[#FF4FA3]">New Job</span>
       </h1>
       <p className="mt-4 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">Create a casting call and start receiving applications.</p>
      </div>
     </div>
    </section>

    <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
     <div className="mb-6 flex flex-wrap gap-2.5">
      <button
       type="button"
       onClick={() => setStep(1)}
       className={`rounded-full px-5 py-[9px] text-sm font-extrabold transition-colors ${
        step === 1 ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
       }`}
      >
       1. Job info
      </button>
      <button
       type="button"
       disabled={step < 2}
       onClick={() => step >= 2 && setStep(2)}
       className={`rounded-full px-5 py-[9px] text-sm font-extrabold transition-colors disabled:cursor-not-allowed ${
        step === 2 ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] enabled:hover:bg-[#FFEAF4] disabled:opacity-40'
       }`}
      >
       2. Roles ({rolesData.length})
      </button>
     </div>

     {error && (
      <div className="mb-6 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">
       {error}
      </div>
     )}

     {step === 1 && (
      <JobInformationStep
       data={jobData}
       updateData={(updates: any) => setJobData({ ...jobData, ...updates })}
       options={options}
       onNext={handleNext}
      />
     )}
     {step === 2 && (
      <RolesStep
       roles={rolesData}
       setRoles={setRolesData}
       jobPaymentInfo={jobData.paymentInfo}
       options={options}
       onBack={handleBack}
       onSubmit={handleSubmit}
       submitting={submitting}
      />
     )}
    </div>
   </div>
  </RecruiterGuard>
 );
}